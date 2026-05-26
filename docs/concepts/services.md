---
title: Services
description: The core building block of a Damba app — entity + behaviors + extras.
---

# Services

A **service** is a typed group of HTTP routes and (optionally) Socket.io
events around a single entity, plus the helpers, extras, and middleware
that wrap them.

```
Module (in your SPS index)
  └─ Service                       createDambaService({ service, behaviors, extras, events, queues })
      ├─ name + entity             "user", User
      ├─ middleware[]              service-level middleware chain
      ├─ ServiceConfig             id_name, crud_path, crud auto-gen flags
      ├─ behaviors                 "/users/:id" + method → factory returning DEventHandler
      ├─ extras                    callable helpers exposed on req.extras
      ├─ events                    socket events bound to this service
      └─ queues                    BullMQ queues / event handlers
```

## `createDambaService(params)`

```ts
createDambaService<T, REQ, RES, NEXT, SK>(
  params: ServiceBuilderParams<T, REQ, RES, NEXT>,
): IServiceProvider<REQ, RES, NEXT>
```

`params.service` (required):

| Field | Type | Purpose |
|---|---|---|
| `name` | `string` | Service key |
| `entity?` | entity class | TypeORM entity for CRUD auto-gen + `api.D*` helpers |
| `config?` | `ServiceConfig` | CRUD flags + `id_name` + `crud_path` |
| `middlewares?` | `DEventHandler[]` | Service-level middleware |
| `redis?` | `Redis` | Shared connection (required if using queues) |
| `Queue?` / `QueueEvents?` | BullMQ ctors | Required if `queues` block is provided |
| `redisConnectionFactory?` | `() => Redis` | Dedicated connection factory for `QueueEvents` |

`params.behaviors` — route key → `{ method, behavior, extras?, middlewares?, config? }`.

## Behaviors

A behavior is a **factory**: `(api?: DambaApi) => DEventHandler`.

```ts
import type { BehaviorOf, DambaApi } from "damba-v2";

export const createUser: BehaviorOf = (api?: DambaApi) => async (e) => {
  const body = e.in.body;
  const saved = await api!.DSave(body);
  return e.out.status(201).json(saved);
};
```

### `DEvent`

```ts
type DEvent<TReq = Request, TRes = Response, TNext = NextFunction> = {
  in: TReq;     // augmented Express.Request
  out: TRes;    // Express.Response
  go: TNext;    // NextFunction
};
```

### Throwing vs. returning

- **Throw** any `DambaError` subclass → framework's central handler turns it into typed JSON.
- **Return** an Express response (`e.out.json(...)`).
- **Return undefined** — fine, but make sure you sent a response first or the request hangs.

```ts
import { NotFoundError, ForbiddenError } from "damba-v2/errors";

const getOne: BehaviorOf = (api?: DambaApi) => async (e) => {
  const item = await api!.DFindOneById();
  if (!item) throw new NotFoundError("Item not found");
  if (!item.isPublic) throw new ForbiddenError("Access denied");
  return e.out.json(item);
};
```

## The `api` object

| Method | Use |
|---|---|
| `api.body()` / `params()` / `query()` | Request data |
| `api.data()` / `setData(obj)` | Mutable per-request scratch |
| `api.DSave(obj)` | `DRepository.DSave(Entity, obj)` |
| `api.DFindOne(where)` / `DFindAll(where)` | TypeORM find with the bound entity |
| `api.DFindOneById()` | Lookup by `config.id_name` from params/body |
| `api.QueryBuilder(named?)` | Raw TypeORM `SelectQueryBuilder` |
| `api.DRepository()` | Full `DambaRepository` |
| `api.env: DambaEnv` | Typed env-var accessor |
| `api.queue(name)` / `enqueue(...)` | BullMQ producer |
| `api.on(name, handler, mw?)` | Socket event registration |

## Environment access

`api.env` is a typed reader that loads `.env` automatically:

```ts
const sendEmail: BehaviorOf = (api?: DambaApi) => async (e) => {
  const smtpUser = api!.env.must("SMTP_USER");
  const smtpPort = api!.env.int("SMTP_PORT", 587);
  const debug    = api!.env.bool("DEBUG");
  const region   = api!.env.getOr("AWS_REGION", "us-east-1");
};
```

## Extras

Extras are **callable helpers** attached to `req.extras.<service>.<fn>`.

```ts
import type { Extras, DambaApi } from "damba-v2";

export const userExtras: Extras = (api?: DambaApi) => ({
  findByEmail: (email: string) => api!.DFindOne({ where: { email } }),
  toPublicDto: (user: User) => ({ id: user.id, name: user.name }),
});
```

Other behaviors call them via `e.in.extras.user.findByEmail(...)`. This
is how cross-service helpers compose without circular imports — extras
factories evaluate after all services register.

## Common pitfalls

- **Calling `api.D*` outside an active request** → throws "DambaContext not available". The helpers depend on AsyncLocalStorage.
- **Forgetting `entity`** when you use `api.DSave` / `DFind*` → "Entity class not provided to createBehaviors".
- **Mutating `e.in.body`** — don't. Pass a derived object instead.

## See also

- [Routes](/concepts/routes) — route key syntax + Zod validators
- [Policies](/concepts/policies) — authorization layer
- [Database](/concepts/database) — `DambaRepository` reference
- Full source: [`service/README.md`](https://github.com/bmarcella/Damba/blob/main/service/README.md)
