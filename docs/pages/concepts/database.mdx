---
title: Database
description: DambaRepository — the typed TypeORM wrapper used throughout the framework.
---

# Database

`DambaRepository` is Damba's TypeORM wrapper. Behaviors call it via
`api.DSave / api.DFindOne / api.DFindAll`, but the full surface is
available through `api.DRepository()` for advanced queries.

## Initialization

Per-app, exposed as `app.repository`:

```ts
const app = await Damba.start({ ..., db: { orm, dataSource } });
app.repository; // DambaRepository<DataSource>
```

Each `DambaRepository.init(ds)` call returns a fresh instance.
`getOrInit(ds)` caches by DataSource identity via WeakMap.

## Save

```ts
await api.DSave(user);                              // single
await dao.DSaveMany(User, [user1, user2]);          // bulk
await dao.DUpsert(User, { email, name }, ["email"]); // conflict-aware
```

## Fetch

```ts
await api.DFindOne({ where: { id } });        // one or null
await api.DFindAll({ where: { active: true } });

await dao.DGet1(User, { where: { id } });      // typed one
await dao.DGetAll(User, { where: { active: true } }); // typed all
await dao.DFindByIds(User, [id1, id2, id3]);

await dao.DGetWithRelations(User, { id }, ["posts", "team"]);
```

## Pagination

```ts
const result = await dao.DGetPage(Post, {
  where: { authorId },
  order: { createdAt: "DESC" },
  relations: ["author"],
  page: 1,
  limit: 20,
});
// { items, total, page, totalPages }
```

For joins / computed columns use `QBGetPage`:

```ts
const result = await dao.QBGetPage(Post, "p", {
  select: ["p.id", "p.title", "a.name"],
  where: { value: "p.publishedAt IS NOT NULL", data: {} },
  order: { column: "p.publishedAt", direction: "DESC" },
  page, limit,
});
```

## Existence

```ts
const owns = await dao.DExists(Resource, { id, ownerId: userId });
```

## Update / delete

```ts
await dao.DUpdate(User, { id }, { name: "Alice" });
await dao.DDelete(User, { id });
```

## Soft delete

Requires `@DeleteDateColumn` on the entity:

```ts
@Entity()
export class Post {
  @PrimaryGeneratedColumn("uuid") id!: string;
  @DeleteDateColumn() deletedAt?: Date;
}
```

Then:

```ts
await dao.DSoftDelete(Post, { id });
await dao.DRestore(Post, { id });
```

## QueryBuilder access

```ts
const qb = api.QueryBuilder("u")                 // SelectQueryBuilder
  .leftJoinAndSelect("u.posts", "p")
  .where("u.active = :a", { a: true });
```

`QBGetOne(T, name?, build?)`, `QBCount(T, name?, where?)`, and
`QBGetPage(T, name?, options?)` are the helper variants.

## Raw SQL

```ts
const rows = await dao.DQuery<{ count: number }>(
  "SELECT count(*) FROM users WHERE created_at > $1",
  [since],
);
```

## See also

- [Recipes — Pagination](/recipes/pagination)
- [Recipes — Soft delete](/recipes/soft-delete)
- [Recipes — Multi-tenant queries](/recipes/multi-tenant)
- Full reference: [`dao/README.md`](https://github.com/bmarcella/Damba/blob/main/dao/README.md)
