---
title: Routes
description: Route key syntax, Zod validators, timeouts, and how routes mount.
---

# Routes

Damba routes are declared as a flat map of **route keys → behavior config**.

```ts
behaviors: {
  "GET@/users/:id":    { method: "GET",    behavior: getUser },
  "POST@/users":       { method: "POST",   behavior: createUser, config: { /* … */ } },
  "DELETE@/users/:id": { method: "DELETE", behavior: deleteUser },
}
```

## Route key syntax

```
<HTTP_VERB>@<path>
```

- **Verb** — `GET`, `POST`, `PUT`, `PATCH`, `DELETE`.
- **Path** — Express path string; leading slash optional.

**Why a string key?** Greppable. No DSL magic. Diff-friendly.

## Mount path composition

```
<AppConfig.path.basic> + <service mount> + <route path>
```

A service mounted at `/users` with `"GET@/:id"` and `path.basic = "/api"`
serves `GET /api/users/:id`.

## The behavior config block

```ts
{
  method: Http;
  behavior: ServiceFn | ServiceFn[];
  extras?: Record<string, AnyFn>;
  middlewares?: DEventHandler[];
  config?: IDActionConfig;
}
```

## Zod validators

```ts
import { z } from "zod";

const CreateUserBody = z.object({
  email: z.string().email(),
  name:  z.string().min(1).max(120),
});

"POST@/users": {
  method: "POST",
  behavior: createUser,
  config: { validators: { body: CreateUserBody } },
},
```

On failure → HTTP 400 with:

```json
{
  "error": "VALIDATION_ERROR",
  "where": "body",
  "details": { /* result.error.flatten() */ }
}
```

On success → the parsed value **replaces** `req[which]`, so downstream
behaviors receive trusted, cleaned data.

## Timeouts

```ts
config: { timeout: { in: 30000, out: 30000 } }
```

Forwarded directly to Node's `req.setTimeout` / `res.setTimeout`.

## Multiple handlers per route

Behaviors can be an array — they run in order, sharing the same `DEvent`:

```ts
"POST@/users": {
  method: "POST",
  behavior: (api?: DambaApi) => [auditMiddleware, createUser(api)],
}
```

## CRUD auto-mount

When `entity` is set and `ServiceConfig.crud.<action>.active` is `true`,
the framework appends routes under `crud_path`:

```
GET    <crud_path>/all
GET    <crud_path>/get/:id
GET    <crud_path>/get/:id/:relation
POST   <crud_path>/post
PATCH  <crud_path>/patch/:id
PUT    <crud_path>/put/:id
DELETE <crud_path>/delete/:id
```

Each uses the same `behavior config` shape. `before` / `after` hooks
live in `ServiceConfig.crud.<action>`.

## `logRoute` flag

`AppConfig.logRoute: true` emits one line per mount at boot:

```
Mount service: /users
GET    : /api/users/:id
POST   : /api/users
```

## Common pitfalls

- **Key typos** like `"Get@/users"` (lowercase g) silently fail — watch the `logRoute` output.
- **Mixing manual + CRUD on the same path** — collision. Disable the CRUD action.
- **Zod schema without `.safeParse`** — the validator silently no-ops. Pass the schema itself, not a wrapped config.

## See also

- [Services](/concepts/services) — how routes hang off `createDambaService`
- [Policies](/concepts/policies) — authorization in the middleware chain
- Full source: [`route/README.md`](https://github.com/bmarcella/Damba/blob/main/route/README.md)
