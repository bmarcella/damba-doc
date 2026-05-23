---
title: Files d'attente
description: Câblage BullMQ avec sharding par tenant et contexte ALS propagé.
---

# Tâches en arrière-plan (BullMQ)

Damba câble les files BullMQ dans vos services pour que produire et
consommer des jobs utilise le même contexte tenant + corrélation que vos
behaviors HTTP et vos événements socket.

## Câblage sur un service

```ts
import { Queue, QueueEvents } from "bullmq";
import IORedis from "ioredis";

createDambaService({
  service: {
    name: "billing",
    entity: Invoice,
    redis: new IORedis(process.env.REDIS_URL!, { maxRetriesPerRequest: null }),
    Queue,
    QueueEvents,
    redisConnectionFactory: () =>
      new IORedis(process.env.REDIS_URL!, { maxRetriesPerRequest: null }),
  },
  queues: {
    "charge.process": {
      defaultJobName: "charge",
      options: { attempts: 3, backoff: { type: "exponential", delay: 1000 } },
      events: {
        completed: (api, { jobId, returnvalue }) => { /* … */ },
        failed:    (api, { jobId, failedReason }) => { /* … */ },
      },
    },
  },
  behaviors: { /* … */ },
});
```

## Pièces requises

| Champ | Pourquoi |
|---|---|
| `service.redis` | Connexion `ioredis` partagée pour `Queue` |
| `service.Queue` | Constructeur `Queue` BullMQ |
| `service.QueueEvents` | Constructeur `QueueEvents` BullMQ |
| `service.redisConnectionFactory` | **Requis** — chaque `QueueEvents` a besoin de sa propre connexion |
| `queues[name].events` | Callbacks `completed` / `failed` / `progress` |

## Sharding par tenant

Damba pré-crée **N shards par file**. Réglez `QUEUE_SHARDS` de manière
cohérente entre producteur et worker. Les jobs sont shardés par tenant :

```
queueName = `${baseName}_${shardForTenant(tenantId, shardCount)}`
```

`shardForTenant` utilise `sha1(tenantId) % shardCount` — déterministe par
tenant. Isole les effets de voisin bruyant par tenant.

## Mise en file

```ts
const enqueueCharge: BehaviorOf = (api?: DambaApi) => async (e) => {
  const { id } = await api!.enqueue(
    "charge.process",
    { invoiceId: e.in.body.invoiceId },
    e.in.payload?.id,           // optionnel — alimente enqueueBy
    { delay: 30_000 },          // options BullMQ
    "charge",                   // jobName
  );
  return e.out.json({ jobId: id });
};
```

Le framework tamponne le payload avec :

```ts
{
  ...originalData,
  keyPrefix:    "<tenantId>",
  correlationId,
  enqueuedAt:   "<iso8601>",
  shardName:    "charge.process_3",
  enqueueBy:    "<userId>",
  from:         "<service.name>",
}
```

## Contexte ALS

```ts
import {
  runWithQueueContext,
  getQueueContext,
  getKeyPrefix,
  getKeyPrefixStrict,
} from "damba-v2/service/QueuesBull";

getQueueContext();           // { keyPrefix, correlationId } | undefined
getKeyPrefix("fallback");    // safe — renvoie le fallback si hors ALS
getKeyPrefixStrict();        // lance si hors ALS — pour code tenant-scopé
```

Utilisez `getKeyPrefixStrict()` dans le code qui **doit** être isolé par
tenant.

## Callbacks du worker

```ts
type QueueEventsHandlers = {
  completed?: (api, { jobId, returnvalue }) => any;
  failed?:    (api, { jobId, failedReason }) => any;
  progress?:  (api, { jobId, data }) => any;
};
```

Le framework reconstruit le contexte tenant à partir du payload de
l'événement (returnvalue / failedReason / progress data) — retournez
`keyPrefix` depuis votre worker pour que les listeners puissent restaurer
le contexte.

## Accès direct à la file

```ts
const q = api.queue<Queue>("charge.process_0"); // passez le nom shardé complet
const job = await q.getJob(jobId);
await q.pause();
```

## Voir aussi

- [Recettes — Worker BullMQ](/fr/recipes/bullmq-worker) — consommateur en processus séparé
- [Recettes — Requêtes multi-tenant](/fr/recipes/multi-tenant) — même pont ALS
- Source complète : [`service/QUEUES.md`](https://github.com/bmarcella/Damba/blob/main/service/QUEUES.md)
