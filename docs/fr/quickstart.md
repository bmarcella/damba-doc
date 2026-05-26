---
title: Démarrage rapide
description: Lancer une app Damba fonctionnelle en cinq minutes.
---

# Démarrage rapide

Vous allez construire une app avec une entité et un service exposant
deux endpoints. Total : environ 100 lignes de code. SQLite pour ne pas
avoir besoin de Docker.

## 1. Utiliser le starter (le plus rapide)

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

C'est fait. Lisez la suite si vous voulez comprendre chaque morceau.

## 2. Construire depuis zéro

### Définir une entité

```ts [src/entities/User.ts]
import { Entity, PrimaryGeneratedColumn, Column } from "typeorm";

@Entity()
export class User {
  @PrimaryGeneratedColumn("uuid") id!: string;
  @Column() name!: string;
  @Column({ unique: true }) email!: string;
}
```

### Déclarer un service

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

### Construire votre AppConfig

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
      if (!DB) throw new Error("DataSource requis");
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

### Démarrer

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

### Lancer

```bash
npm run dev

curl -X POST http://localhost:3000/api/user/users \
  -H "Content-Type: application/json" \
  -d '{"name":"Alice","email":"alice@example.com"}'

curl http://localhost:3000/api/health
```

## Ce qui vient de se passer

- **Route `/users` avec `method: "POST"`** → montée sur `/api/user/users` (path.basic + mount du service + chemin de la route).
- **Validateur Zod** sur le corps → erreur 400 structurée si l'entrée est invalide ; le behavior ne voit jamais de données invalides.
- **`api.DSave(body)`** → passe par `DambaRepository` vers l'entité TypeORM. Pas de code driver côté utilisateur.
- **Pas de `dotenv` / `express` / `cors` / `body-parser` explicites** — le framework les possède.

## Prochaines étapes

- [Services](/fr/concepts/services) — la surface complète de `api` et les patterns de behavior.
- [Routes](/fr/concepts/routes) — syntaxe des clés de route, validateurs Zod, timeouts.
- [Recettes](/fr/recipes/pagination) — pagination, soft delete, multi-tenant, sockets, files.
