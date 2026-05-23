---
title: Queues
description: BullMQ wiring with tenant sharding and ALS-propagated context.
---

# Background jobs (BullMQ)

Damba wires BullMQ queues into your services so producing and consuming
jobs uses the same tenant + correlation context as your HTTP behaviors
and socket events.

## Wiring on a service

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

## Required pieces

| Field | Why |
|---|---|
| `service.redis` | Shared `ioredis` connection for `Queue` |
| `service.Queue` | BullMQ `Queue` constructor |
| `service.QueueEvents` | BullMQ `QueueEvents` constructor |
| `service.redisConnectionFactory` | **Required** — each `QueueEvents` needs its own connection |
| `queues[name].events` | `completed` / `failed` / `progress` callbacks |

## Tenant sharding

Damba pre-creates **N shards per queue**. Set `QUEUE_SHARDS` env var
consistently across producer + worker. Jobs are sharded by tenant:

```
queueName = `${baseName}_${shardForTenant(tenantId, shardCount)}`
```

`shardForTenant` uses `sha1(tenantId) % shardCount` — deterministic per
tenant. Isolates per-tenant noisy-neighbor effects.

## Enqueuing

```ts
const enqueueCharge: BehaviorOf = (api?: DambaApi) => async (e) => {
  const { id } = await api!.enqueue(
    "charge.process",
    { invoiceId: e.in.body.invoiceId },
    e.in.payload?.id,           // optional — populates enqueueBy
    { delay: 30_000 },          // BullMQ options
    "charge",                   // jobName
  );
  return e.out.json({ jobId: id });
};
```

The framework stamps the payload with:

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

## ALS context

```ts
import {
  runWithQueueContext,
  getQueueContext,
  getKeyPrefix,
  getKeyPrefixStrict,
} from "damba-v2/service/QueuesBull";

getQueueContext();           // { keyPrefix, correlationId } | undefined
getKeyPrefix("fallback");    // safe — returns fallback if outside ALS
getKeyPrefixStrict();        // throws if outside ALS — use in tenant-scoped paths
```

Use `getKeyPrefixStrict()` in code that **must** be tenant-isolated.

## Worker callbacks

```ts
type QueueEventsHandlers = {
  completed?: (api, { jobId, returnvalue }) => any;
  failed?:    (api, { jobId, failedReason }) => any;
  progress?:  (api, { jobId, data }) => any;
};
```

The framework rebuilds tenant context from the event payload (returnvalue
/ failedReason / progress data) — return `keyPrefix` from your worker so
listeners can restore context.

## Direct queue access

```ts
const q = api.queue<Queue>("charge.process_0"); // pass the full sharded name
const job = await q.getJob(jobId);
await q.pause();
```

## See also

- [Recipes — BullMQ worker](/recipes/bullmq-worker) — separate-process consumer
- [Recipes — Multi-tenant queries](/recipes/multi-tenant) — same ALS bridge
- Full source: [`service/QUEUES.md`](https://github.com/bmarcella/Damba/blob/main/service/QUEUES.md)
