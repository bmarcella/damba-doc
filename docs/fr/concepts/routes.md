---
title: Routes
description: Syntaxe des clés de route, validateurs Zod, timeouts et montage.
---

# Routes

Les routes Damba sont déclarées comme une carte plate **clé de route → config de behavior**.

```ts
behaviors: {
  "GET@/users/:id":    { method: "GET",    behavior: getUser },
  "POST@/users":       { method: "POST",   behavior: createUser, config: { /* … */ } },
  "DELETE@/users/:id": { method: "DELETE", behavior: deleteUser },
}
```

## Syntaxe de la clé de route

```
<VERBE_HTTP>@<chemin>
```

- **Verbe** — `GET`, `POST`, `PUT`, `PATCH`, `DELETE`.
- **Chemin** — chaîne de chemin Express ; le slash de tête est optionnel.

**Pourquoi une clé string ?** Greppable. Pas de magie DSL. Diff-friendly.

## Composition du chemin de montage

```
<AppConfig.path.basic> + <mount du service> + <chemin de la route>
```

Un service monté sur `/users` avec `"GET@/:id"` et `path.basic = "/api"`
sert `GET /api/users/:id`.

## Le bloc de config behavior

```ts
{
  method: Http;
  behavior: ServiceFn | ServiceFn[];
  extras?: Record<string, AnyFn>;
  middlewares?: DEventHandler[];
  config?: IDActionConfig;
}
```

## Validateurs Zod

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

En cas d'échec → HTTP 400 avec :

```json
{
  "error": "VALIDATION_ERROR",
  "where": "body",
  "details": { /* result.error.flatten() */ }
}
```

En cas de succès → la valeur parsée **remplace** `req[which]`, les
behaviors en aval reçoivent donc des données validées et nettoyées.

## Timeouts

```ts
config: { timeout: { in: 30000, out: 30000 } }
```

Transmis directement à `req.setTimeout` / `res.setTimeout` de Node.

## Plusieurs handlers par route

Les behaviors peuvent être un tableau — ils s'exécutent en ordre,
partageant le même `DEvent` :

```ts
"POST@/users": {
  method: "POST",
  behavior: (api?: DambaApi) => [auditMiddleware, createUser(api)],
}
```

## Auto-montage CRUD

Quand `entity` est défini et que `ServiceConfig.crud.<action>.active` est
`true`, le framework ajoute des routes sous `crud_path` :

```
GET    <crud_path>/all
GET    <crud_path>/get/:id
GET    <crud_path>/get/:id/:relation
POST   <crud_path>/post
PATCH  <crud_path>/patch/:id
PUT    <crud_path>/put/:id
DELETE <crud_path>/delete/:id
```

Chacune utilise la même forme de `config de behavior`. Les hooks
`before` / `after` vivent dans `ServiceConfig.crud.<action>`.

## Flag `logRoute`

`AppConfig.logRoute: true` émet une ligne par montage au démarrage :

```
Mount service: /users
GET    : /api/users/:id
POST   : /api/users
```

## Pièges courants

- **Fautes de frappe** comme `"Get@/users"` (g minuscule) échouent silencieusement — surveillez la sortie `logRoute`.
- **Mélanger routes manuelles + CRUD sur le même chemin** — collision. Désactivez l'action CRUD.
- **Schéma Zod sans `.safeParse`** — le validateur ne fait rien silencieusement. Passez le schéma lui-même, pas une config wrappée.

## Voir aussi

- [Services](/fr/concepts/services) — comment les routes s'accrochent à `createDambaService`
- [Politiques](/fr/concepts/policies) — autorisation dans la chaîne de middlewares
- Source complète : [`route/README.md`](https://github.com/bmarcella/Damba/blob/main/route/README.md)
