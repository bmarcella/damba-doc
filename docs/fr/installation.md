---
title: Installation
description: Installer damba-v2 dans un projet Node nouveau ou existant.
---

# Installation

## Prérequis

- **Node.js** ≥ 18
- **TypeScript** ≥ 5.4 (Damba utilise les exports `customConditions` pour une résolution monorepo-friendly)
- Une base de données supportée par TypeORM (Postgres, MySQL, SQLite, …)

## Installer le package

```bash
npm install damba-v2
```

Les peer dependencies de Damba — les consommateurs contrôlent les versions :

```bash
npm install typeorm bullmq socket.io ioredis reflect-metadata
```

Si vous utilisez Postgres, ajoutez aussi le driver :

```bash
npm install pg
```

Pour d'autres bases, installez le driver correspondant (par exemple
`mysql2`, `sqlite3`).

## Configuration TypeScript

Ajoutez `customConditions` pour que votre monorepo (le cas échéant)
résolve vers les sources :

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

`experimentalDecorators` + `emitDecoratorMetadata` sont requis pour les
entités TypeORM.

## Import `reflect-metadata`

TypeORM nécessite que `reflect-metadata` soit importé une fois au
démarrage. Mettez-le tout en haut de votre point d'entrée :

```ts [src/index.ts]
import "reflect-metadata";
// ... tout le reste
```

## Vérifier

Un démarrage minimal :

```ts [src/index.ts]
import "reflect-metadata";
import Damba from "damba-v2";
import { AppConfig } from "./config/app.config";

await Damba.start({
  modules: [],
  AppConfig,
  db: undefined,             // câblez votre DataSource plus tard
  googleAuth: undefined,
});
```

Lancez-le — vous devriez voir le log de démarrage de Damba.

## Suite

- [Démarrage rapide](/fr/quickstart) — exemple complet de bout en bout avec une vraie entité.
- Le [modèle starter](https://github.com/bmarcella/damba-starter) est le
  moyen le plus rapide d'avoir une app fonctionnelle : clonez, installez,
  lancez.
