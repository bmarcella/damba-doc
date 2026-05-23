---
title: Sockets
description: Socket.io enveloppé dans le même contexte tenant + corrélation que vos routes HTTP.
---

# Sockets

Le wrapper Socket.io de Damba gère la poignée de main de connexion,
attache les métadonnées tenant + utilisateur + corrélation à chaque
socket, dispatche les messages via le même `DambaApi` que vos behaviors
HTTP, et suit chaque socket actif dans un registre.

## Authentification de la poignée de main

Les clients se connectent avec des métadonnées d'auth :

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

Damba lit `socket.handshake.auth` une seule fois à la connexion et copie
les valeurs sur `socket.data` :

| Champ | Source | Défaut |
|---|---|---|
| `tenantId` | `handshake.auth.tenantId` | `"default"` |
| `userId` | `handshake.auth.userId` | `undefined` |
| `correlationId` | `handshake.auth.correlationId` | `undefined` |
| `token` | `handshake.auth.token` | `undefined` |
| `requestId` | généré par message | `correlationId\|uuid` |

## Définir des événements à côté des services

```ts
import { createDambaService } from "damba-v2";

export default createDambaService({
  service: { name: "chat", entity: Message },
  events: {
    "chat:send": {
      handler: async (socket, payload, callback, io) => {
        // ... faire le travail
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
  behaviors: { /* routes HTTP */ },
});
```

## Signature du handler

```ts
type EventHandler<TPayload, S, IO> = (
  socket: S,
  payload?: TPayload,
  callback?: (response: any) => void,
  io?: IO,
) => any | Promise<any>;
```

Retournez une valeur et le framework l'encapsule dans un callback
standardisé :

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

## Contexte ALS par message

Chaque invocation d'événement s'exécute à l'intérieur de
`runWithQueueContext({ keyPrefix: tenantId, correlationId }, …)`, donc
un handler de socket qui appelle `api.enqueue(...)` ou `api.DSave(...)`
voit le même contexte tenant qu'un behavior HTTP.

## SocketRegistry

Traqueur process-wide des sockets actifs :

```ts
import { SocketRegistry, emitToUser, emitToRequest, emitAll } from "damba-v2/io/RegistrySocket";

SocketRegistry.io;                          // le serveur Socket.io
SocketRegistry.stats();                     // { sockets, requestKeys, userKeys }

SocketRegistry.bindUser(socket, "user_abc");
SocketRegistry.socketsForUser("user_abc");  // Set<Socket>

// Pousser des événements de n'importe où — pas besoin de ref de socket
emitAll("app:announcement", { message: "déploiement dans 5 min" });
emitToUser("user_abc", "notification:received", payload);
emitToRequest("req_42", "task:progress", { percent: 60 });
```

Ou par app : `app.sockets`.

## Hooks du cycle de vie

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

## Arrêt

```ts
await app.shutdown({ timeoutMs: 10_000 });  // cascade vers dambaIo.shutdown()
// ou
await app.dambaIo?.shutdown();              // sockets seulement
```

Déconnecte chaque socket suivi, ferme le serveur io, idempotent.

## Pièges courants

- **Oublier `redisConnectionFactory`** quand on utilise aussi les files — les sockets eux-mêmes n'en ont pas besoin, mais si le même service déclare `queues`, `QueueEvents` en a besoin.
- **Compter sur `socket.id` pour le routage** — il change à chaque reconnexion. Liez via user IDs ou correlation IDs avec `SocketRegistry.bind*`.
- **Fuites entre tenants** — `io.emit(event, …)` (sans room) diffuse à *tous* les sockets. Par défaut, faites des emits scopés par room.

## Voir aussi

- [Files](/fr/concepts/queues) — partage le même pont ALS
- [Recettes — Émission dans une room socket](/fr/recipes/socket-room-emit)
- Source complète : [`io/README.md`](https://github.com/bmarcella/Damba/blob/main/io/README.md)
