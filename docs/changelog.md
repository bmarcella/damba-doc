---
title: Changelog
description: Release notes for damba-v2.
---

# Changelog

## 2.0.0

The 9/10 push: type safety, de-static, config decomposition,
batteries-included boot, full documentation set, lowercase folder
hygiene.

### Breaking

- **`IDambaParams` slimmed.** `express`, `cors`, `bodyParser`, and `session`
  are no longer threaded through `Damba.start(...)` — the framework imports
  them itself.
  ```ts
  // before
  await Damba.start({ modules, AppConfig, express, cors, bodyParser, session, db, googleAuth });
  // after
  await Damba.start({ modules, AppConfig, db, googleAuth });
  ```
- **Generic defaults flipped from `any` to Express types.** `DEvent`, `DEventHandler`,
  `Behavior`, `BehaviorsChain`, `DambaApi`, `DambaApiType`, `ServiceConfig`, `CrudHandler`,
  `DambaService`, `ServiceBuilderParams`, and `Damba.start` all default `REQ`/`RES`/`NEXT`
  to `Request`/`Response`/`NextFunction`. Bare consumer usage now gets proper inference
  instead of `any`.
- **`DambaRepository.init(ds)` returns a fresh instance per call.** Use
  `DambaRepository.getOrInit(ds)` for the WeakMap-cached behavior.
- **Folder casing normalized to lowercase.** Update imports:
  - `damba-v2/IO/...` → `damba-v2/io/...`
  - `damba-v2/Ui` → `damba-v2/ui`
  - `damba-v2/Extras` → `damba-v2/extras`
  - `damba-v2/Entity/...` → `damba-v2/entity/...`
  - `damba-v2/Registry/...` → `damba-v2/registry/...`
- **Removed empty `Redis/` and `security/` folders.**

### Added

- **`defineAppConfig<DS>({ ... })`** helper.
- **`IAppConfig` decomposed** into `CorsConfig` / `SessionConfig` / `SocketConfig` /
  `DocsConfig` / `LifecycleConfig` / `HelperConfig`.
- **`api.env: DambaEnv`** typed env accessor (`get`, `getOr`, `must`, `bool`, `int`, `all`).
- **Framework auto-loads `.env`** — no consumer `dotenv` boilerplate.
- **Per-app handles:** `app.registry`, `app.sockets`, `app.repository`, `app.database`,
  `app.appConfig`.
- **`DambaApp.shutdown(opts)`** + **`Damba.shutdown(opts)`** + **`DambaIOApp.shutdown()`** —
  coordinated graceful shutdown.
- **Strict type aliases** alongside back-compat originals: `DEventOf`, `DEventHandlerOf`,
  `BehaviorOf`, `BehaviorsChainOf`, `DExtrasHandlerOf`, `DExtras<TShape>`.
- **`ServiceRegistry.reset()` and `SocketRegistry.reset()`** for test teardown.
- **Documentation set:** subsystem READMEs (service / route / policies / io / queues),
  five recipes, rewritten top-level README, CHANGELOG.
- **43 vitest tests** locking in the de-static invariants and env helpers.

### Changed

- **`ServiceRegistry`** is a proper instantiable class with typed `<TReq, TRes, TNext>`
  generics. Static `_init()` retained because services register at module-load time.
- **`SocketRegistry`** converted from object-literal to class. Static methods forward to
  a default instance.
- **Source/dist type-duality bug fixed** via `customConditions: ["source"]` so monorepo
  consumers resolve to source while published consumers see `dist/`.

### Migration

For most consumers:

1. Drop `express`, `cors`, `bodyParser`, `session` from your `Damba.start(...)` call.
2. Update any `damba-v2/{IO,Ui,Extras,Entity,Registry}/...` imports to their lowercase forms.
3. Optionally remove your `import "dotenv/config"` — the framework loads it.
4. If you typed `appConfig` explicitly, switch to `defineAppConfig<DataSource>({ ... })`.

---

[Full release on GitHub](https://github.com/bmarcella/Damba/releases/tag/v2.0.0)
