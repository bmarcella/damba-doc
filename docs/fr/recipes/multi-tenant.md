---
title: Requêtes multi-tenant
description: Scoping tenant via le contexte ALS — HTTP, sockets et workers de files partagent la même source de vérité.
---

# Requêtes multi-tenant

Damba propage l'identifiant tenant courant à travers un contexte
AsyncLocalStorage auquel participent middlewares HTTP, handlers de
sockets et workers de files. Chaque requête qui touche des données
tenant-scopées doit lire ce contexte — jamais directement
`req.headers` ou `process.env`.

## 1. Câbler le header tenant au démarrage

```ts
await Damba.start({
  ...,
  queue: { tenant: "x-tenant", correlation: "x-correlation-id" },
});
```

Le middleware du framework lit `req.header("x-tenant")`, fallback à
`"default"` si absent, et appelle
`runWithQueueContext({ keyPrefix: tenantId, correlationId }, …)`.

## 2. Lire dans un behavior

```ts
import { getKeyPrefixStrict } from "damba-v2/service/QueuesBull";

const listInvoices: BehaviorOf = (api?: DambaApi) => async (e) => {
  const tenantId = getKeyPrefixStrict(); // lance si pas de contexte — échec bruyant
  const items = await api!.DFindAll({ where: { tenantId } });
  return e.out.json(items);
};
```

**Strict vs. soft :**

- `getKeyPrefix("default")` — lecture douce avec fallback. Pour le démarrage du framework, les health checks.
- `getKeyPrefixStrict()` — lance si pas de contexte. Pour le code tenant-scopé.

## 3. Helper pour scoping explicite

```ts
// helpers/tenant.ts
import { getKeyPrefixStrict } from "damba-v2/service/QueuesBull";

export const tenantWhere = <T extends object>(extra?: Partial<T>) => ({
  ...(extra ?? {}),
  tenantId: getKeyPrefixStrict(),
});
```

```ts
const items = await api!.DFindAll({
  where: tenantWhere<Invoice>({ status: "open" }),
});
```

## 4. Dans les handlers de socket — même histoire

```ts
events: {
  "invoice:subscribe": {
    handler: async (socket, payload) => {
      const tenantId = getKeyPrefixStrict();
      socket.join(`tenant:${tenantId}`);
    },
  },
},
```

## 5. Dans les workers BullMQ

```ts
new Worker("invoice.run_0", async (job) => {
  const { keyPrefix, correlationId, ...data } = job.data;

  return await runWithQueueContext({ keyPrefix, correlationId }, async () => {
    const tenantId = getKeyPrefixStrict();
    // ... travail tenant-scopé
    return { ok: true, keyPrefix, correlationId };
  });
});
```

Retournez `keyPrefix` depuis le worker pour que le listener de
complétion puisse reconstruire le contexte.

## Pièges courants

- **Lire le tenant directement depuis `req.headers`** — saute ALS, casse dans files/sockets.
- **Oublier le filtre tenant dans un `find`** — TypeORM ignore les tenants. Utilisez `tenantWhere`.
- **Utiliser `getKeyPrefix("default")` dans un chemin sensible au tenant** — masque les bugs.

## Voir aussi

- [Files](/fr/concepts/queues) — `runWithQueueContext`, sharding
- [Sockets](/fr/concepts/sockets) — le tenant vient de la poignée de main
- [Recette Worker BullMQ](/fr/recipes/bullmq-worker)
