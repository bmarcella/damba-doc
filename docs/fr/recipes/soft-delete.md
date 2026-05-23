---
title: Soft delete
description: Conserver les lignes supprimées en BDD avec un timestamp deletedAt.
---

# Soft delete

Le soft delete garde la ligne, positionne `deletedAt`, et la cache des
requêtes par défaut.

## 1. Activer sur l'entité

```ts
import { Entity, PrimaryGeneratedColumn, Column, DeleteDateColumn } from "typeorm";

@Entity()
export class Post {
  @PrimaryGeneratedColumn("uuid") id!: string;
  @Column() title!: string;
  @DeleteDateColumn({ type: "timestamptz" })
  deletedAt?: Date | null;
}
```

`@DeleteDateColumn` est ce qui active le soft delete — sans cela,
`DSoftDelete` lance une exception au runtime.

## 2. Remplacer la suppression dure par la soft delete

```ts
import type { BehaviorOf, DambaApi } from "damba-v2";
import { Post } from "@/entities/Post";

const deletePost: BehaviorOf = (api?: DambaApi) => async (e) => {
  const id = e.in.params.id;
  await api!.DRepository().DSoftDelete(Post, { id });
  return e.out.status(204).send();
};

const restorePost: BehaviorOf = (api?: DambaApi) => async (e) => {
  const id = e.in.params.id;
  await api!.DRepository().DRestore(Post, { id });
  return e.out.json({ ok: true });
};
```

Désactivez la suppression dure auto-CRUD pour que `/damba/delete/:id`
ne puisse pas contourner :

```ts
config: {
  id_name: "id",
  crud_path: "/v1",
  crud: { delete: { active: false, before: [], after: [] } },
},
```

## 3. Les lectures sautent automatiquement les lignes supprimées

`api.DFindOne` / `DFindAll` / `DGetPage` honorent `@DeleteDateColumn` —
les lignes soft-deleted sont invisibles.

Pour les inclure (vue admin "Corbeille") :

```ts
const repo = api!.DRepository().getRepository(Post);
const includingDeleted = await repo.find({ withDeleted: true });
const onlyDeleted = await repo
  .createQueryBuilder("p")
  .withDeleted()
  .where("p.deletedAt IS NOT NULL")
  .getMany();
```

## Pièges courants

- **Oublier `@DeleteDateColumn`** → `DSoftDelete` lance une exception.
- **Laisser le `delete` auto-CRUD actif** → appelle `DDelete` (dur). Désactivez-le.
- **Soft delete en cascade** — TypeORM ne cascade pas le soft-delete par défaut.
- **Collisions d'unicité au restore** — un index partiel `WHERE deletedAt IS NULL` les évite.

## Voir aussi

- [Base de données](/fr/concepts/database) — `DSoftDelete`, `DRestore`
- Docs TypeORM — `@DeleteDateColumn`, `softDelete`, `restore`, `withDeleted()`
