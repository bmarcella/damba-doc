---
title: Installation
description: Install damba-v2 in a new or existing Node project.
---

# Installation

## Requirements

- **Node.js** ≥ 18
- **TypeScript** ≥ 5.4 (Damba uses `customConditions` exports for monorepo-friendly resolution)
- A database supported by TypeORM (Postgres, MySQL, SQLite, …)

## Install the package

```bash
npm install damba-v2
```

Damba's peer dependencies — consumers control versions:

```bash
npm install typeorm bullmq socket.io ioredis reflect-metadata
```

If you're using Postgres, add the driver too:

```bash
npm install pg
```

For other databases, install the matching driver (e.g. `mysql2`, `sqlite3`).

## TypeScript configuration

Add `customConditions` so your monorepo (if any) resolves to source:

```json [tsconfig.json]
{
  "compilerOptions": {
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "customConditions": ["source"],
    "strict": true,
    "experimentalDecorators": true,
    "emitDecoratorMetadata": true
  }
}
```

`experimentalDecorators` + `emitDecoratorMetadata` are required for
TypeORM entities.

## Reflect-metadata import

TypeORM needs `reflect-metadata` imported once at startup. Put this as
the very first import in your entry file:

```ts [src/index.ts]
import "reflect-metadata";
// ... everything else
```

## Verify

A minimal boot:

```ts [src/index.ts]
import "reflect-metadata";
import Damba from "damba-v2";
import { AppConfig } from "./config/app.config";

await Damba.start({
  modules: [],
  AppConfig,
  db: undefined,             // wire your DataSource later
  googleAuth: undefined,
});
```

Run it — you should see Damba's boot log.

## Next

- [Quickstart](/quickstart) — end-to-end example with a real entity.
- The [starter template](https://github.com/bmarcella/damba-starter) is
  the fastest way to get a working app: clone, install, run.
