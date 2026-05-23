---
title: Changelog
description: Notes de version pour damba-v2.
---

# Changelog

## 2.0.0

Le push vers 9/10 : sûreté des types, dé-statification, décomposition
de la config, démarrage batteries-included, jeu de documentation
complet, hygiène des dossiers en minuscules.

### Breaking

- **`IDambaParams` allégé.** `express`, `cors`, `bodyParser` et `session`
  ne sont plus passés à `Damba.start(...)` — le framework les importe
  lui-même.
  ```ts
  // avant
  await Damba.start({ modules, AppConfig, express, cors, bodyParser, session, db, googleAuth });
  // après
  await Damba.start({ modules, AppConfig, db, googleAuth });
  ```
- **Defaults génériques passés de `any` aux types Express.** `DEvent`, `DEventHandler`,
  `Behavior`, `BehaviorsChain`, `DambaApi`, `DambaApiType`, `ServiceConfig`, `CrudHandler`,
  `DambaService`, `ServiceBuilderParams` et `Damba.start` ont tous `REQ`/`RES`/`NEXT` par
  défaut à `Request`/`Response`/`NextFunction`. L'usage nu côté consommateur obtient
  désormais l'inférence correcte au lieu de `any`.
- **`DambaRepository.init(ds)` retourne une nouvelle instance à chaque appel.** Utilisez
  `DambaRepository.getOrInit(ds)` pour le comportement avec cache WeakMap.
- **Casse des dossiers normalisée en minuscules.** Mettez à jour les imports :
  - `damba-v2/IO/...` → `damba-v2/io/...`
  - `damba-v2/Ui` → `damba-v2/ui`
  - `damba-v2/Extras` → `damba-v2/extras`
  - `damba-v2/Entity/...` → `damba-v2/entity/...`
  - `damba-v2/Registry/...` → `damba-v2/registry/...`
- **Suppression des dossiers vides `Redis/` et `security/`.**

### Ajouts

- **`defineAppConfig<DS>({ ... })`** helper.
- **`IAppConfig` décomposé** en `CorsConfig` / `SessionConfig` / `SocketConfig` /
  `DocsConfig` / `LifecycleConfig` / `HelperConfig`.
- **`api.env: DambaEnv`** accesseur typé pour les variables d'environnement
  (`get`, `getOr`, `must`, `bool`, `int`, `all`).
- **Le framework charge `.env` automatiquement** — plus de boilerplate `dotenv` côté consommateur.
- **Handles par app :** `app.registry`, `app.sockets`, `app.repository`, `app.database`,
  `app.appConfig`.
- **`DambaApp.shutdown(opts)`** + **`Damba.shutdown(opts)`** + **`DambaIOApp.shutdown()`** —
  arrêt gracieux coordonné.
- **Alias de types stricts** à côté des originaux back-compat : `DEventOf`, `DEventHandlerOf`,
  `BehaviorOf`, `BehaviorsChainOf`, `DExtrasHandlerOf`, `DExtras<TShape>`.
- **`ServiceRegistry.reset()` et `SocketRegistry.reset()`** pour le nettoyage des tests.
- **Jeu de documentation :** READMEs par sous-système (service / route / policies / io / queues),
  cinq recettes, README de premier niveau réécrit, CHANGELOG.
- **43 tests vitest** verrouillant les invariants de dé-statification et les helpers env.

### Modifications

- **`ServiceRegistry`** est une vraie classe instanciable avec génériques typés
  `<TReq, TRes, TNext>`. Le `_init()` statique est conservé car les services
  s'enregistrent au chargement du module.
- **`SocketRegistry`** converti d'un objet littéral en classe. Les méthodes statiques
  redirigent vers une instance par défaut.
- **Bug de dualité source/dist corrigé** via `customConditions: ["source"]` pour que les
  consommateurs monorepo résolvent vers les sources et les consommateurs publiés voient `dist/`.

### Migration

Pour la plupart des consommateurs :

1. Enlevez `express`, `cors`, `bodyParser`, `session` de votre appel à `Damba.start(...)`.
2. Mettez à jour les imports `damba-v2/{IO,Ui,Extras,Entity,Registry}/...` vers leurs formes minuscules.
3. Optionnellement, enlevez votre `import "dotenv/config"` — le framework le charge.
4. Si vous typiez `appConfig` explicitement, passez à `defineAppConfig<DataSource>({ ... })`.

---

[Release complète sur GitHub](https://github.com/bmarcella/Damba/releases/tag/v2.0.0)
