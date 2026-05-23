---
title: Émission dans une room socket
description: Diffuser à un sous-ensemble de sockets connectés sans en garder de référence.
---

# Émission dans une room socket

Utilisez les rooms intégrées de Socket.io pour le routage ; utilisez les
helpers `SocketRegistry` de Damba pour les lookups ad-hoc par utilisateur
ou requête.

## Rejoindre une room au subscribe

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

## Émettre depuis un autre handler socket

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

Pour exclure l'expéditeur : `socket.to(room).emit(...)` au lieu de
`io.to(...)`.

## Émettre depuis un behavior HTTP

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

## Émettre vers un utilisateur précis

`emitToUser` trouve chaque socket lié à cet ID utilisateur :

```ts
import { emitToUser } from "damba-v2/io/RegistrySocket";

emitToUser("user_abc", "notification:received", {
  kind: "invoice.paid",
  amount: 42,
});
```

## Émettre depuis un listener `completed` BullMQ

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

Assurez-vous que votre worker retourne `keyPrefix` et `userId` dans le
résultat du job.

## Pièges courants

- **Oublier `socket.join(room)`** — émettre vers une room vide est un no-op.
- **Utiliser `socket.id` pour le routage** — change à chaque reconnexion. Liez aux user IDs via `SocketRegistry.bind*`.
- **Fuites entre tenants** — `io.emit(event, …)` (sans room) diffuse à tous les sockets. Par défaut, restez room-scopé.

## Voir aussi

- [Sockets](/fr/concepts/sockets) — le registre, la poignée de main
- [Requêtes multi-tenant](/fr/recipes/multi-tenant) — `getKeyPrefix*`
- [Worker BullMQ](/fr/recipes/bullmq-worker) — émettre depuis un worker
