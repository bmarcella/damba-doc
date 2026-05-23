---
title: BullMQ worker
description: A separate-process worker that consumes jobs and restores tenant context.
---

# BullMQ worker (separate process)

`api.enqueue(...)` produces jobs from inside your Damba app. The worker
that consumes them runs in a **separate Node.js process** so heavy work
doesn't block the HTTP/socket event loop.

## Producer recap

```ts
const { id } = await api!.enqueue(
  "report.generate",
  { projectId: e.in.body.projectId },
  e.in.payload?.id,
);
return e.out.json({ jobId: id });
```

Framework stamps the payload:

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

## Worker process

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
          if (!project) throw new Error(`project ${projectId} not found`);

          const url = await generateReport(project);

          // include keyPrefix so the completed listener can restore context
          return { ok: true, keyPrefix, correlationId, url };
        });
      },
      {
        connection: new IORedis(REDIS_URL, { maxRetriesPerRequest: null }),
        concurrency: 4,
      },
    );

    console.log(`[worker] listening on ${shardName}`);
  }
}

main().catch((err) => {
  console.error("worker boot failed", err);
  process.exit(1);
});
```

## Why a separate process?

- No HTTP server — workers just connect to Redis.
- Scale workers independently from API capacity.
- Crash isolation: a buggy worker can OOM without taking down the API.
- Independent deploy cadence.

## Completed listener on the producer

```ts
queues: {
  "report.generate": {
    events: {
      completed: (api, { jobId, returnvalue }) => {
        // returnvalue.keyPrefix already restored the tenant context
        emitToUser(returnvalue.userId, "report:ready", { jobId, url: returnvalue.url });
      },
      failed: (api, { jobId, failedReason }) => {
        console.error(`report.generate ${jobId} failed:`, failedReason);
      },
    },
  },
},
```

## Shard count must match

Producer + worker must agree on `QUEUE_SHARDS`. Otherwise jobs land on
shards no worker is subscribed to.

```ts
const SHARDS = Number(process.env.QUEUE_SHARDS ?? 3);
```

## Graceful shutdown

```ts
process.on("SIGTERM", async () => {
  for (const w of workers) await w.close();
  await db.orm.shutdown("SIGTERM");
  process.exit(0);
});
```

`worker.close()` lets in-flight jobs finish before exiting.

## Common pitfalls

- **Returning data without `keyPrefix`** — producer-side listeners lose tenant context.
- **Sharing one ioredis connection between Worker and QueueEvents** — causes `ECONNABORTED`.
- **Calling `runWithQueueContext` inside but doing async work outside** — ALS context only covers the awaited chain.

## See also

- [Queues](/concepts/queues) — full wiring on the producer side
- [Multi-tenant queries](/recipes/multi-tenant) — ALS context restoration
