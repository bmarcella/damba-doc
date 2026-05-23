---
title: Multi-tenant queries
description: Tenant scoping via the ALS context — HTTP, sockets, and queue workers share the same source of truth.
---

# Multi-tenant queries

Damba pushes the current tenant ID through an AsyncLocalStorage context
that HTTP middleware, socket handlers, and queue workers all participate
in. Every query that touches tenant-scoped data should read from that
context — never from `req.headers` or `process.env` directly.

## 1. Wire the tenant header at boot

```ts
await Damba.start({
  ...,
  queue: { tenant: "x-tenant", correlation: "x-correlation-id" },
});
```

The framework's middleware reads `req.header("x-tenant")`, defaults to
`"default"` if missing, and calls
`runWithQueueContext({ keyPrefix: tenantId, correlationId }, …)`.

## 2. Read inside a behavior

```ts
import { getKeyPrefixStrict } from "damba-v2/service/QueuesBull";

const listInvoices: BehaviorOf = (api?: DambaApi) => async (e) => {
  const tenantId = getKeyPrefixStrict(); // throws if context missing — fail loud
  const items = await api!.DFindAll({ where: { tenantId } });
  return e.out.json(items);
};
```

**Strict vs. soft:**

- `getKeyPrefix("default")` — soft read with fallback. For framework boot, health checks.
- `getKeyPrefixStrict()` — throws if no context. For tenant-scoped code.

## 3. Helper for explicit scoping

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

## 4. Inside socket handlers — same story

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

## 5. Inside BullMQ workers

```ts
new Worker("invoice.run_0", async (job) => {
  const { keyPrefix, correlationId, ...data } = job.data;

  return await runWithQueueContext({ keyPrefix, correlationId }, async () => {
    const tenantId = getKeyPrefixStrict();
    // ... tenant-scoped work
    return { ok: true, keyPrefix, correlationId };
  });
});
```

Return `keyPrefix` from the worker so the completed-listener can
reconstruct context.

## Common pitfalls

- **Reading the tenant from `req.headers` directly** — skips ALS, breaks in queues/sockets.
- **Forgetting the tenant filter on a `find`** — TypeORM has no idea about tenants. Use `tenantWhere`.
- **Using `getKeyPrefix("default")` in a tenant-sensitive path** — hides bugs.

## See also

- [Queues](/concepts/queues) — `runWithQueueContext`, sharding
- [Sockets](/concepts/sockets) — tenant flows from the handshake
- [BullMQ worker recipe](/recipes/bullmq-worker)
