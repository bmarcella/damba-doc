---
title: Policies
description: Composable authorization steps with stable JSON error shapes.
---

# Policies

A **policy** is a small, composable authorization or validation step that
reads the current `DEvent` and either passes or short-circuits with an
error response. Policies aren't Express middleware — they're typed units
you can call inside a behavior, chain into a middleware, or compose.

## Policies vs middleware

| Concern | Policy | Middleware |
|---|---|---|
| Signature | `(e: DEvent) => void \| PolicyResult` | `(req, res, next)` or `(e: DEvent) => any` |
| Return value | Implicit pass / explicit `{ ok: false, … }` | Implicit pass / `next(err)` |
| Composition | `allPolicies(...)`, `anyPolicy(...)` | Order in array |
| Error shape | Standardized JSON | Whatever you write |
| Best for | "Is this caller allowed?" | "How do I prepare the request?" |

## `PolicyResult`

```ts
type PolicyResult =
  | { ok: true }
  | { ok: false; status?: number; message?: string; code?: string };
```

Failure response shape:

```json
{ "ok": false, "code": "POLICY_VIOLATION", "message": "Policy check failed" }
```

## Writing a policy

```ts
import type { Policy } from "damba-v2/policies";

export const mustBeAdmin: Policy = (e) => {
  const roles: string[] = e.in.payload?.roles ?? [];
  if (!roles.includes("admin")) {
    return {
      ok: false,
      status: 403,
      code: "ADMIN_REQUIRED",
      message: "Admin role required",
    };
  }
};
```

## `applyPolicies` — inside a behavior

```ts
import { applyPolicies } from "damba-v2/policies";

export const updateBilling: BehaviorOf = (api?: DambaApi) => async (e) => {
  await applyPolicies(e, mustBeAdmin, mustOwnResource);
  if (e.out.headersSent) return;

  const updated = await api!.DSave(e.in.body);
  return e.out.json(updated);
};
```

## `policyMiddleware` — at the route/service level

```ts
import { policyMiddleware } from "damba-v2/policies";

createDambaService({
  service: {
    name: "billing",
    entity: Invoice,
    middlewares: [policyMiddleware(mustBeAdmin)],
  },
  behaviors: {
    "POST@/charge": {
      method: "POST",
      behavior: chargeCard,
      middlewares: [policyMiddleware(mustOwnResource)],
    },
  },
});
```

## `allPolicies` and `anyPolicy`

```ts
// All must pass (alias for policyMiddleware)
middlewares: [allPolicies(authenticated, mustBeAdmin, mustOwnResource)]

// At least one must pass
middlewares: [anyPolicy(mustHaveRole("editor"), mustOwnResource)]
```

## Stable error codes

Use screaming-snake-case codes — clients switch on them:

```ts
return {
  ok: false,
  status: 403,
  code: "NOT_RESOURCE_OWNER",
  message: "You do not own this resource",
};
```

```ts
if (!r.ok && r.code === "NOT_RESOURCE_OWNER") {
  showOwnershipModal();
}
```

## Common pitfalls

- **Throwing from a policy** — policies should *return* `PolicyResult`, not throw. Throws land in the framework's error handler as 500.
- **Returning `false`** instead of `{ ok: false, … }` — the framework checks the explicit shape; bare `false` is treated as a pass.
- **Forgetting `await`** inside `applyPolicies` — behavior runs before policies finish.

## See also

- [Services — middleware chain](/concepts/services)
- Full source: [`policies/README.md`](https://github.com/bmarcella/Damba/blob/main/policies/README.md)
