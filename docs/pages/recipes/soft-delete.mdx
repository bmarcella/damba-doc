---
title: Soft delete
description: Keep deleted rows in the DB with a deletedAt timestamp.
---

# Soft delete

Soft delete keeps the row, sets `deletedAt`, and hides it from default queries.

## 1. Opt the entity in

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

`@DeleteDateColumn` is what enables soft delete — without it,
`DSoftDelete` throws at runtime.

## 2. Swap hard delete for soft delete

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

Disable the auto-CRUD hard delete so `/damba/delete/:id` can't bypass:

```ts
config: {
  id_name: "id",
  crud_path: "/v1",
  crud: { delete: { active: false, before: [], after: [] } },
},
```

## 3. Reads automatically skip deleted rows

`api.DFindOne` / `DFindAll` / `DGetPage` honor `@DeleteDateColumn` —
soft-deleted rows are invisible.

To include them (admin "Trash" view):

```ts
const repo = api!.DRepository().getRepository(Post);
const includingDeleted = await repo.find({ withDeleted: true });
const onlyDeleted = await repo
  .createQueryBuilder("p")
  .withDeleted()
  .where("p.deletedAt IS NOT NULL")
  .getMany();
```

## Common pitfalls

- **Forgetting `@DeleteDateColumn`** → `DSoftDelete` throws.
- **Leaving the auto-CRUD `delete` active** → calls `DDelete` (hard). Disable it.
- **Cascading soft delete** — TypeORM does not cascade soft-delete by default.
- **Uniqueness collisions on restore** — partial index `WHERE deletedAt IS NULL` avoids this.

## See also

- [Database](/concepts/database) — `DSoftDelete`, `DRestore`
- TypeORM docs — `@DeleteDateColumn`, `softDelete`, `restore`, `withDeleted()`
