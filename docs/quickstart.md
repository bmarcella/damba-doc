---
title: Quickstart
description: Bring up a runnable Damba app in five minutes.
---

# Quickstart

You'll build a one-entity, one-service app with two endpoints. Total
LOC: about 100. SQLite so you don't need Docker.

## 1. Use the starter (fastest)

```bash
git clone https://github.com/bmarcella/damba-starter.git my-app
cd my-app
npm install
cp .env.example .env
npm run dev
```

```bash
curl http://localhost:3000/api/health
curl http://localhost:3000/api/widget/widgets
```

Done. Read the rest of this page if you want to understand each piece.

## 2. Build it from scratch

### Define an entity

```ts [src/entities/User.ts]
import { Entity, PrimaryGeneratedColumn, Column } from "typeorm";

@Entity()
export class User {
  @PrimaryGeneratedColumn("uuid") id!: string;
  @Column() name!: string;
  @Column({ unique: true }) email!: string;
}
```

### Declare a service

```ts [src/services/user/index.ts]
import { createDambaService, type BehaviorOf, type DambaApi } from "damba-v2";
import { z } from "zod";
import { User } from "../../entities/User";

const CreateUserBody = z.object({
  name:  z.string().min(1),
  email: z.string().email(),
});

const createUser: BehaviorOf = (api?: DambaApi) => async (e) => {
  const body = e.in.body;
  const saved = await api!.DSave(body);
  return e.out.status(201).json(saved);
};

export default createDambaService({
  service: { name: "user", entity: User },
  behaviors: {
    "/users": {
      method: "POST",
      behavior: createUser,
      config: { validators: { body: CreateUserBody } },
    },
  },
});
```

### Build your AppConfig

```ts [src/config/app.config.ts]
import { defineAppConfig } from "damba-v2/config/defineAppConfig";
import { DambaRepository } from "damba-v2/dao";
import type { DataSource } from "typeorm";
import type { NextFunction, Request, Response } from "express";

export const AppConfig = defineAppConfig<DataSource>({
  appName: "my-app",
  port: process.env.PORT ?? "3000",
  logRoute: true,
  version: 1,
  path: { basic: "/api", docs: {}, cicd: { health: "/api/health" } },
  json: { limit: "1mb", type: "application/json" },
  urlencoded: { limit: "1mb", extended: true },
  session: {
    name: "sid",
    secret: process.env.SESSION_SECRET ?? "dev-secret",
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, sameSite: "lax", secure: false, maxAge: 60_000 },
  },
  call: {
    helper: (extras, DB?: DataSource) => {
      if (!DB) throw new Error("DataSource required");
      const DRepo = DambaRepository.init(DB);
      return (req: Request, _res: Response, next: NextFunction) => {
        req.extras = extras;
        req.DRepository = DRepo;
        next();
      };
    },
    health: () => (_req, res) => res.json({ ok: true }),
    shutdown: async () => {},
  },
});
```

### Boot

```ts [src/index.ts]
import "reflect-metadata";
import Damba from "damba-v2";
import { DataSource } from "typeorm";
import { DambaTypeOrm } from "damba-v2/dao/DambaDb";
import { AppConfig } from "./config/app.config";
import userModule from "./services/user";
import { User } from "./entities/User";

async function main() {
  const orm = DambaTypeOrm.get(
    DataSource,
    { type: "sqlite", database: "./data.sqlite", synchronize: true } as any,
    [User],
  );
  const dataSource = await orm.init();

  await Damba.start({
    modules: [
      { name: "index", services: { ...userModule }, middleware: [] },
    ],
    AppConfig,
    db: { orm, dataSource },
    googleAuth: undefined,
  });
}

main().catch(console.error);
```

### Run

```bash
npm run dev

curl -X POST http://localhost:3000/api/user/users \
  -H "Content-Type: application/json" \
  -d '{"name":"Alice","email":"alice@example.com"}'

curl http://localhost:3000/api/health
```

## What just happened

- **Route `/users` with `method: "POST"`** → mounted at `/api/user/users` (path.basic + service mount + route path).
- **Zod validator** on the body → 400 with structured errors if the input is bad; the behavior never sees invalid data.
- **`api.DSave(body)`** → routes through `DambaRepository` to the TypeORM entity. No driver code in user-land.
- **No explicit `dotenv` / `express` / `cors` / `body-parser`** — the framework owns those.

## Next steps

- [Services](/concepts/services) — the full `api` surface and behavior patterns.
- [Routes](/concepts/routes) — route key syntax, Zod validators, timeouts.
- [Recipes](/recipes/pagination) — pagination, soft delete, multi-tenant, sockets, queues.
