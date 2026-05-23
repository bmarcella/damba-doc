---
title: Socket room emit
description: Broadcast to a subset of connected sockets without holding references.
---

# Socket room emit

Use Socket.io's built-in rooms for routing; use Damba's `SocketRegistry`
helpers for ad-hoc lookups by user or request.

## Join a room on subscribe

```ts
events: {
  "chat:subscribe": {
    handler: async (socket, payload) => {
      const { roomId } = payload as { roomId: string };
      socket.join(`room:${roomId}`);
      socket.join(`tenant:${socket.data.tenantId}`);
    },
  },
  "chat:unsubscribe": {
    handler: async (socket, payload) => {
      socket.leave(`room:${payload.roomId}`);
    },
  },
},
```

## Emit from another socket handler

```ts
events: {
  "chat:send": {
    handler: async (socket, payload, _cb, io) => {
      const { roomId, text } = payload;
      io.to(`room:${roomId}`).emit("chat:message", {
        from: socket.data.userId,
        text,
        sentAt: new Date().toISOString(),
      });
    },
  },
},
```

To exclude the sender: `socket.to(room).emit(...)` instead of `io.to(...)`.

## Emit from an HTTP behavior

```ts
import { SocketRegistry } from "damba-v2/io/RegistrySocket";

const announce: BehaviorOf = (api?: DambaApi) => async (e) => {
  const tenantId = api!.env.must("TENANT_ID");
  const io = SocketRegistry.io;
  io?.to(`tenant:${tenantId}`).emit("system:maintenance", {
    startsAt: e.in.body.startsAt,
  });
  return e.out.json({ ok: true });
};
```

## Emit to a specific user

`emitToUser` finds every socket bound to that user ID:

```ts
import { emitToUser } from "damba-v2/io/RegistrySocket";

emitToUser("user_abc", "notification:received", {
  kind: "invoice.paid",
  amount: 42,
});
```

## Emit from a BullMQ completed-listener

```ts
import { getKeyPrefixStrict } from "damba-v2/service/QueuesBull";
import { SocketRegistry, emitToUser } from "damba-v2/io/RegistrySocket";

queues: {
  "backup.run": {
    events: {
      completed: (api, { jobId, returnvalue }) => {
        const userId = returnvalue.userId;
        const tenantId = getKeyPrefixStrict();

        emitToUser(userId, "backup:done", { jobId });
        SocketRegistry.io?.to(`tenant:${tenantId}`).emit("audit:backup", { jobId });
      },
    },
  },
},
```

Make sure your worker returned `keyPrefix` and `userId` in the job result.

## Common pitfalls

- **Forgetting `socket.join(room)`** — emitting to an empty room is a no-op.
- **Using `socket.id` for routing** — changes across reconnects. Pin to user IDs via `SocketRegistry.bind*`.
- **Tenant cross-talk** — `io.emit(event, …)` (no room) broadcasts to every socket. Default to room-scoped.

## See also

- [Sockets](/concepts/sockets) — the registry, handshake
- [Multi-tenant queries](/recipes/multi-tenant) — `getKeyPrefix*`
- [BullMQ worker](/recipes/bullmq-worker) — emitting from a worker
