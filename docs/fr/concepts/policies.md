---
title: Politiques
description: Étapes d'autorisation composables avec des formes d'erreur JSON stables.
---

# Politiques

Une **politique** est une petite étape composable d'autorisation ou de
validation qui lit le `DEvent` courant et soit passe, soit court-circuite
avec une réponse d'erreur. Les politiques ne sont pas des middlewares
Express — ce sont des unités typées que vous pouvez appeler à
l'intérieur d'un behavior, chaîner dans un middleware, ou composer.

## Politiques vs middleware

| Aspect | Politique | Middleware |
|---|---|---|
| Signature | `(e: DEvent) => void \| PolicyResult` | `(req, res, next)` ou `(e: DEvent) => any` |
| Valeur de retour | Passe implicite / `{ ok: false, … }` explicite | Passe implicite / `next(err)` |
| Composition | `allPolicies(...)`, `anyPolicy(...)` | Ordre dans le tableau |
| Forme d'erreur | JSON standardisé | Ce que vous écrivez |
| Idéal pour | "Cet appelant est-il autorisé ?" | "Comment préparer la requête ?" |

## `PolicyResult`

```ts
type PolicyResult =
  | { ok: true }
  | { ok: false; status?: number; message?: string; code?: string };
```

Forme de la réponse d'échec :

```json
{ "ok": false, "code": "POLICY_VIOLATION", "message": "Policy check failed" }
```

## Écrire une politique

```ts
import type { Policy } from "damba-v2/policies";

export const mustBeAdmin: Policy = (e) => {
  const roles: string[] = e.in.payload?.roles ?? [];
  if (!roles.includes("admin")) {
    return {
      ok: false,
      status: 403,
      code: "ADMIN_REQUIRED",
      message: "Rôle admin requis",
    };
  }
};
```

## `applyPolicies` — à l'intérieur d'un behavior

```ts
import { applyPolicies } from "damba-v2/policies";

export const updateBilling: BehaviorOf = (api?: DambaApi) => async (e) => {
  await applyPolicies(e, mustBeAdmin, mustOwnResource);
  if (e.out.headersSent) return;

  const updated = await api!.DSave(e.in.body);
  return e.out.json(updated);
};
```

## `policyMiddleware` — au niveau route/service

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

## `allPolicies` et `anyPolicy`

```ts
// Toutes doivent passer (alias pour policyMiddleware)
middlewares: [allPolicies(authenticated, mustBeAdmin, mustOwnResource)]

// Au moins une doit passer
middlewares: [anyPolicy(mustHaveRole("editor"), mustOwnResource)]
```

## Codes d'erreur stables

Utilisez des codes en SCREAMING_SNAKE_CASE — les clients s'y branchent :

```ts
return {
  ok: false,
  status: 403,
  code: "NOT_RESOURCE_OWNER",
  message: "Vous ne possédez pas cette ressource",
};
```

```ts
if (!r.ok && r.code === "NOT_RESOURCE_OWNER") {
  showOwnershipModal();
}
```

## Pièges courants

- **Lancer depuis une politique** — les politiques doivent *retourner* `PolicyResult`, pas lancer d'exception. Un throw atterrit dans le gestionnaire d'erreurs du framework comme un 500.
- **Retourner `false`** au lieu de `{ ok: false, … }` — le framework vérifie la forme explicite ; un `false` nu est traité comme un succès.
- **Oublier `await`** dans `applyPolicies` — le behavior s'exécute avant la fin des politiques.

## Voir aussi

- [Services — chaîne de middlewares](/fr/concepts/services)
- Source complète : [`policies/README.md`](https://github.com/bmarcella/Damba/blob/main/policies/README.md)
