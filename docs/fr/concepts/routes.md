---
title: Routes
description: Syntaxe des clés de route, validateurs Zod, timeouts et montage.
---

# Routes

Les routes Damba sont déclarées comme une carte plate **clé de route → config de behavior**.

```ts
behaviors: {
  "/users":     { method: "GET",  behavior: listUsers },
  "/users/:id": { method: "GET",  behavior: getUser },
  "/posts":     { method: "POST", behavior: createPost, config: { /* … */ } },
}
```

## Syntaxe de la clé de route

La clé de route est simplement le **chemin**. Le verbe HTTP est porté par
le champ `method` de la config du behavior — il n'y a aucun préfixe de
verbe sur la clé.

```ts
"/users/:id": { method: "GET", behavior: getUser }
```

- **Chemin** — chaîne de chemin Express ; le slash de tête est optionnel
  (`users/:id` et `/users/:id` sont équivalents).
- **`method`** — `"GET" | "POST" | "PUT" | "PATCH" | "DELETE"`.

Pour exposer plusieurs verbes sur le **même chemin**, faites correspondre
la clé à un tableau de configs — une par verbe :

```ts
"/users/:id": [
  { method: "GET",    behavior: getUser },
  { method: "DELETE", behavior: deleteUser },
]
```

**Pourquoi une carte plate clé → config ?** Greppable. Pas de magie DSL. Diff-friendly.

## Composition du chemin de montage

```
<AppConfig.path.basic> + <mount du service> + <chemin de la route>
```

Un service monté sur `/users` avec `"/:id"` (`method: "GET"`) et
`path.basic = "/api"` sert `GET /api/users/:id`.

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

"/users": {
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
"/users": {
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

- **Valeur `method` invalide** — toute valeur autre que `GET`/`POST`/`PUT`/`PATCH`/`DELETE` (ex. `"get"` en minuscule) lève `Unsupported HTTP method` au démarrage. Surveillez la sortie `logRoute`.
- **Mélanger routes manuelles + CRUD sur le même chemin** — collision. Désactivez l'action CRUD.
- **Schéma Zod sans `.safeParse`** — le validateur ne fait rien silencieusement. Passez le schéma lui-même, pas une config wrappée.

## Voir aussi

- [Services](/fr/concepts/services) — comment les routes s'accrochent à `createDambaService`
- [Politiques](/fr/concepts/policies) — autorisation dans la chaîne de middlewares
- Source complète : [`route/README.md`](https://github.com/bmarcella/Damba/blob/main/route/README.md)
