---
title: Base de données
description: DambaRepository — le wrapper TypeORM typé utilisé dans tout le framework.
---

# Base de données

`DambaRepository` est le wrapper TypeORM de Damba. Les behaviors
l'appellent via `api.DSave / api.DFindOne / api.DFindAll`, mais toute la
surface est disponible via `api.DRepository()` pour les requêtes avancées.

## Initialisation

Par app, exposée comme `app.repository` :

```ts
const app = await Damba.start({ ..., db: { orm, dataSource } });
app.repository; // DambaRepository<DataSource>
```

Chaque appel à `DambaRepository.init(ds)` renvoie une nouvelle instance.
`getOrInit(ds)` met en cache par identité de DataSource via WeakMap.

## Sauvegarder

```ts
await api.DSave(user);                              // une entité
await dao.DSaveMany(User, [user1, user2]);          // en masse
await dao.DUpsert(User, { email, name }, ["email"]); // conflit-aware
```

## Récupérer

```ts
await api.DFindOne({ where: { id } });        // un ou null
await api.DFindAll({ where: { active: true } });

await dao.DGet1(User, { where: { id } });      // typé, un seul
await dao.DGetAll(User, { where: { active: true } }); // typé, tous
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

Pour les joins / colonnes calculées, utilisez `QBGetPage` :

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

## Mise à jour / suppression

```ts
await dao.DUpdate(User, { id }, { name: "Alice" });
await dao.DDelete(User, { id });
```

## Soft delete

Requiert `@DeleteDateColumn` sur l'entité :

```ts
@Entity()
export class Post {
  @PrimaryGeneratedColumn("uuid") id!: string;
  @DeleteDateColumn() deletedAt?: Date;
}
```

Puis :

```ts
await dao.DSoftDelete(Post, { id });
await dao.DRestore(Post, { id });
```

## Accès au QueryBuilder

```ts
const qb = api.QueryBuilder("u")                 // SelectQueryBuilder
  .leftJoinAndSelect("u.posts", "p")
  .where("u.active = :a", { a: true });
```

`QBGetOne(T, name?, build?)`, `QBCount(T, name?, where?)` et
`QBGetPage(T, name?, options?)` sont les variantes helper.

## SQL brut

```ts
const rows = await dao.DQuery<{ count: number }>(
  "SELECT count(*) FROM users WHERE created_at > $1",
  [since],
);
```

## Voir aussi

- [Recettes — Pagination](/fr/recipes/pagination)
- [Recettes — Soft delete](/fr/recipes/soft-delete)
- [Recettes — Requêtes multi-tenant](/fr/recipes/multi-tenant)
- Référence complète : [`dao/README.md`](https://github.com/bmarcella/Damba/blob/main/dao/README.md)
