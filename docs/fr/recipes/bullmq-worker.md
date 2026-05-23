---
title: Worker BullMQ
description: Un worker en processus séparé qui consomme des jobs et restaure le contexte tenant.
---

# Worker BullMQ (processus séparé)

`api.enqueue(...)` produit des jobs depuis votre app Damba. Le worker
qui les consomme tourne dans un **processus Node.js séparé** pour que
le gros travail ne bloque pas la boucle d'événements HTTP/socket.

## Rappel côté producteur

```ts
const { id } = await api!.enqueue(
  "report.generate",
  { projectId: e.in.body.projectId },
  e.in.payload?.id,
);
return e.out.json({ jobId: id });
```

Le framework tamponne le payload :

```ts
{
  ...originalData,
  keyPrefix: tenantId,
  correlationId,
  enqueuedAt:  "<iso8601>",
  shardName:   "report.generate_3",
  enqueueBy:   "<userId>",
  from:        "<service.name>",
}
```

## Processus worker

```ts [workers/report.generate.ts]
import "reflect-metadata";
import "dotenv/config";
import { Worker, type Job } from "bullmq";
import IORedis from "ioredis";
import { runWithQueueContext, getKeyPrefixStrict } from "damba-v2/service/QueuesBull";
import { DambaRepository } from "damba-v2/dao";
import { initOrm } from "../db";
import { Project } from "@/entities/Project";

const SHARDS = Number(process.env.QUEUE_SHARDS ?? 3);
const REDIS_URL = process.env.REDIS_URL!;

async function main() {
  const db = await initOrm();
  const repo = DambaRepository.init(db.dataSource);

  for (let i = 0; i < SHARDS; i++) {
    const shardName = `report.generate_${i}`;

    new Worker(
      shardName,
      async (job: Job) => {
        const { keyPrefix, correlationId, projectId } = job.data;

        return await runWithQueueContext({ keyPrefix, correlationId }, async () => {
          const tenantId = getKeyPrefixStrict();

          const project = await repo.DGet1(Project, {
            where: { id: projectId, tenantId },
          });
          if (!project) throw new Error(`projet ${projectId} introuvable`);

          const url = await generateReport(project);

          // inclure keyPrefix pour que le listener completed puisse restaurer le contexte
          return { ok: true, keyPrefix, correlationId, url };
        });
      },
      {
        connection: new IORedis(REDIS_URL, { maxRetriesPerRequest: null }),
        concurrency: 4,
      },
    );

    console.log(`[worker] à l'écoute sur ${shardName}`);
  }
}

main().catch((err) => {
  console.error("démarrage worker échoué", err);
  process.exit(1);
});
```

## Pourquoi un processus séparé ?

- Pas de serveur HTTP — les workers se connectent juste à Redis.
- Scaler les workers indépendamment de la capacité de l'API.
- Isolation des crashes : un worker buggé peut OOM sans tomber l'API.
- Cadence de déploiement indépendante.

## Listener completed côté producteur

```ts
queues: {
  "report.generate": {
    events: {
      completed: (api, { jobId, returnvalue }) => {
        // returnvalue.keyPrefix a déjà restauré le contexte tenant
        emitToUser(returnvalue.userId, "report:ready", { jobId, url: returnvalue.url });
      },
      failed: (api, { jobId, failedReason }) => {
        console.error(`report.generate ${jobId} échoué :`, failedReason);
      },
    },
  },
},
```

## Le nombre de shards doit correspondre

Producteur + worker doivent s'accorder sur `QUEUE_SHARDS`. Sinon les
jobs atterrissent sur des shards où aucun worker n'écoute.

```ts
const SHARDS = Number(process.env.QUEUE_SHARDS ?? 3);
```

## Arrêt gracieux

```ts
process.on("SIGTERM", async () => {
  for (const w of workers) await w.close();
  await db.orm.shutdown("SIGTERM");
  process.exit(0);
});
```

`worker.close()` laisse les jobs en cours se terminer avant de sortir.

## Pièges courants

- **Retourner des données sans `keyPrefix`** — les listeners côté producteur perdent le contexte tenant.
- **Partager une seule connexion ioredis entre Worker et QueueEvents** — provoque `ECONNABORTED`.
- **Appeler `runWithQueueContext` mais faire du travail async hors de la chaîne awaitée** — le contexte ALS ne couvre que la chaîne awaitée.

## Voir aussi

- [Files](/fr/concepts/queues) — câblage complet côté producteur
- [Requêtes multi-tenant](/fr/recipes/multi-tenant) — restauration du contexte ALS
