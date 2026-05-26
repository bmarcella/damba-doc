---
title: Services
description: Le bloc de construction principal d'une app Damba — entité + behaviors + extras.
---

# Services

Un **service** est un groupe typé de routes HTTP et (optionnellement)
d'événements Socket.io autour d'une seule entité, plus les helpers, les
extras et les middlewares qui les enveloppent.

```
Module (dans votre index SPS)
  └─ Service                       createDambaService({ service, behaviors, extras, events, queues })
      ├─ name + entity             "user", User
      ├─ middleware[]              chaîne de middlewares au niveau du service
      ├─ ServiceConfig             id_name, crud_path, flags d'auto-génération CRUD
      ├─ behaviors                 "/users/:id" + method → factory renvoyant un DEventHandler
      ├─ extras                    helpers callables exposés sur req.extras
      ├─ events                    événements socket liés à ce service
      └─ queues                    files BullMQ / handlers d'événements
```

## `createDambaService(params)`

```ts
createDambaService<T, REQ, RES, NEXT, SK>(
  params: ServiceBuilderParams<T, REQ, RES, NEXT>,
): IServiceProvider<REQ, RES, NEXT>
```

`params.service` (requis) :

| Champ | Type | Rôle |
|---|---|---|
| `name` | `string` | Clé du service |
| `entity?` | classe d'entité | Entité TypeORM pour l'auto-CRUD + les helpers `api.D*` |
| `config?` | `ServiceConfig` | Flags CRUD + `id_name` + `crud_path` |
| `middlewares?` | `DEventHandler[]` | Middleware au niveau du service |
| `redis?` | `Redis` | Connexion partagée (requise si on utilise les files) |
| `Queue?` / `QueueEvents?` | constructeurs BullMQ | Requis si le bloc `queues` est fourni |
| `redisConnectionFactory?` | `() => Redis` | Factory de connexion dédiée pour `QueueEvents` |

`params.behaviors` — clé de route → `{ method, behavior, extras?, middlewares?, config? }`.

## Behaviors

Un behavior est une **factory** : `(api?: DambaApi) => DEventHandler`.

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
  in: TReq;     // Express.Request augmenté
  out: TRes;    // Express.Response
  go: TNext;    // NextFunction
};
```

### Lancer vs. retourner

- **Lancer** n'importe quelle sous-classe de `DambaError` → le handler central du framework la transforme en JSON typé.
- **Retourner** une réponse Express (`e.out.json(...)`).
- **Retourner undefined** — possible, mais assurez-vous d'avoir envoyé une réponse en amont, sinon la requête reste suspendue.

```ts
import { NotFoundError, ForbiddenError } from "damba-v2/errors";

const getOne: BehaviorOf = (api?: DambaApi) => async (e) => {
  const item = await api!.DFindOneById();
  if (!item) throw new NotFoundError("Élément introuvable");
  if (!item.isPublic) throw new ForbiddenError("Accès refusé");
  return e.out.json(item);
};
```

## L'objet `api`

| Méthode | Usage |
|---|---|
| `api.body()` / `params()` / `query()` | Données de la requête |
| `api.data()` / `setData(obj)` | Bac à sable mutable par requête |
| `api.DSave(obj)` | `DRepository.DSave(Entity, obj)` |
| `api.DFindOne(where)` / `DFindAll(where)` | Recherche TypeORM avec l'entité liée |
| `api.DFindOneById()` | Recherche par `config.id_name` depuis params/body |
| `api.QueryBuilder(named?)` | `SelectQueryBuilder` TypeORM brut |
| `api.DRepository()` | `DambaRepository` complet |
| `api.env: DambaEnv` | Accesseur typé pour les variables d'environnement |
| `api.queue(name)` / `enqueue(...)` | Producteur BullMQ |
| `api.on(name, handler, mw?)` | Enregistrement d'événement socket |

## Accès à l'environnement

`api.env` est un lecteur typé qui charge `.env` automatiquement :

```ts
const sendEmail: BehaviorOf = (api?: DambaApi) => async (e) => {
  const smtpUser = api!.env.must("SMTP_USER");
  const smtpPort = api!.env.int("SMTP_PORT", 587);
  const debug    = api!.env.bool("DEBUG");
  const region   = api!.env.getOr("AWS_REGION", "us-east-1");
};
```

## Extras

Les extras sont des **helpers callables** attachés à
`req.extras.<service>.<fn>`.

```ts
import type { Extras, DambaApi } from "damba-v2";

export const userExtras: Extras = (api?: DambaApi) => ({
  findByEmail: (email: string) => api!.DFindOne({ where: { email } }),
  toPublicDto: (user: User) => ({ id: user.id, name: user.name }),
});
```

D'autres behaviors les appellent via `e.in.extras.user.findByEmail(...)`.
C'est ainsi que les helpers inter-services se composent sans imports
circulaires — les factories d'extras sont évaluées après l'enregistrement
de tous les services.

## Pièges courants

- **Appeler `api.D*` en dehors d'une requête active** → lance "DambaContext not available". Les helpers dépendent d'AsyncLocalStorage.
- **Oublier `entity`** quand vous utilisez `api.DSave` / `DFind*` → "Entity class not provided to createBehaviors".
- **Muter `e.in.body`** — à ne pas faire. Passez un objet dérivé.

## Voir aussi

- [Routes](/fr/concepts/routes) — syntaxe des clés de route + validateurs Zod
- [Politiques](/fr/concepts/policies) — couche d'autorisation
- [Base de données](/fr/concepts/database) — référence `DambaRepository`
- Source complète : [`service/README.md`](https://github.com/bmarcella/Damba/blob/main/service/README.md)
