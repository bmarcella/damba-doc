---
title: Sockets
description: Socket.io wrapped in the same tenant + correlation context as your HTTP routes.
---

# Sockets

Damba's Socket.io wrapper handles the connection handshake, attaches
tenant + user + correlation metadata to every socket, dispatches messages
through the same `DambaApi` your HTTP behaviors use, and tracks every
live socket in a registry.

## Handshake authentication

Clients connect with auth metadata:

```ts
const socket = io("https://api.example.com", {
  auth: {
    tenantId: "acme",
    userId:   "user_abc",
    correlationId: "req_42",
    token: "<jwt>",
  },
});
```

Damba reads `socket.handshake.auth` once on connect and copies the values
onto `socket.data`:

| Field | Source | Default |
|---|---|---|
| `tenantId` | `handshake.auth.tenantId` | `"default"` |
| `userId` | `handshake.auth.userId` | `undefined` |
| `correlationId` | `handshake.auth.correlationId` | `undefined` |
| `token` | `handshake.auth.token` | `undefined` |
| `requestId` | generated per-message | `correlationId\|uuid` |

## Defining events alongside services

```ts
import { createDambaService } from "damba-v2";

export default createDambaService({
  service: { name: "chat", entity: Message },
  events: {
    "chat:send": {
      handler: async (socket, payload, callback, io) => {
        // ... do work
        return { ok: true };
      },
      middleware: [requireToken, requireRoom],
    },
    "chat:join": {
      handler: async (socket, payload) => {
        socket.join(payload.roomId);
      },
    },
  },
  behaviors: { /* HTTP routes */ },
});
```

## Handler signature

```ts
type EventHandler<TPayload, S, IO> = (
  socket: S,
  payload?: TPayload,
  callback?: (response: any) => void,
  io?: IO,
) => any | Promise<any>;
```

Return a value and the framework wraps it into a standardized callback:

```ts
{
  ok: true,
  tenant_id: "acme",
  correlationId: "req_42",
  requestId: "req_42|9c…",
  userId: "user_abc",
  payload,
  data,
  event,
}
```

## Per-message ALS context

Every event invocation runs inside
`runWithQueueContext({ keyPrefix: tenantId, correlationId }, …)`, so a
socket handler that calls `api.enqueue(...)` or `api.DSave(...)` sees the
same tenant context an HTTP behavior would.

## SocketRegistry

Process-wide tracker for live sockets:

```ts
import { SocketRegistry, emitToUser, emitToRequest, emitAll } from "damba-v2/io/RegistrySocket";

SocketRegistry.io;                          // the Socket.io Server
SocketRegistry.stats();                     // { sockets, requestKeys, userKeys }

SocketRegistry.bindUser(socket, "user_abc");
SocketRegistry.socketsForUser("user_abc");  // Set<Socket>

// Push events from anywhere — no socket ref needed
emitAll("app:announcement", { message: "deploy in 5m" });
emitToUser("user_abc", "notification:received", payload);
emitToRequest("req_42", "task:progress", { percent: 60 });
```

Or per-app: `app.sockets`.

## Lifecycle hooks

```ts
export const socketConfig: SocketConfig = {
  launch: (httpServer) => new Server(httpServer, { /* opts */ }),
  onConnect:       (socket) => {},
  onDisconnect:    (socket, reason) => {},
  onConnectError:  (err) => {},
  onError:         (socket, err) => {},
  onMessage:       (socket, data) => {},
};
```

## Shutdown

```ts
await app.shutdown({ timeoutMs: 10_000 });  // cascades to dambaIo.shutdown()
// or
await app.dambaIo?.shutdown();              // sockets only
```

Disconnects every tracked socket, closes the io server, idempotent.

## Common pitfalls

- **Forgetting `redisConnectionFactory`** when also using queues — sockets themselves don't need it, but if the same service declares `queues`, `QueueEvents` does.
- **Relying on `socket.id` for routing** — it changes across reconnects. Bind to user IDs or correlation IDs via `SocketRegistry.bind*`.
- **Tenant cross-talk** — `io.emit(event, …)` (no room) broadcasts to *every* socket. Default to room-scoped emits.

## See also

- [Queues](/concepts/queues) — shares the same ALS bridge
- [Recipes — Socket room emit](/recipes/socket-room-emit)
- Full source: [`io/README.md`](https://github.com/bmarcella/Damba/blob/main/io/README.md)
