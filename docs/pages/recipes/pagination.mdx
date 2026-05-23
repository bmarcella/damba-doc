---
title: Pagination
description: DGetPage and QBGetPage with bounded limits.
---

# Pagination

Use `DambaRepository.DGetPage` for declarative pagination (entity +
options in, `{ items, total, page, totalPages }` out). For dynamic queries
(joins, computed columns), use `QBGetPage` against a `SelectQueryBuilder`.

## `DGetPage` — the default

```ts
import { z } from "zod";
import { Post } from "@/entities/Post";
import type { BehaviorOf, DambaApi } from "damba-v2";

const PageQuery = z.object({
  page:    z.coerce.number().int().positive().default(1),
  limit:   z.coerce.number().int().min(1).max(100).default(20),
  authorId: z.string().uuid().optional(),
});

const listPosts: BehaviorOf = (api?: DambaApi) => async (e) => {
  const { page, limit, authorId } = e.in.query as z.infer<typeof PageQuery>;

  const result = await api!.DRepository().DGetPage(Post, {
    where: authorId ? { authorId } : undefined,
    order: { createdAt: "DESC" },
    relations: ["author"],
    page,
    limit,
  });

  return e.out.json(result);
  // { items: [...], total: 137, page: 1, totalPages: 7 }
};
```

Wire it:

```ts
"GET@/posts": {
  method: "GET",
  behavior: listPosts,
  config: { validators: { query: PageQuery } },
},
```

## `QBGetPage` — for joins

```ts
const result = await api!.DRepository().QBGetPage(Post, "p", {
  select: ["p.id", "p.title", "a.name"],
  where:  { value: "p.publishedAt IS NOT NULL", data: {} },
  order:  { column: "p.publishedAt", direction: "DESC" },
  page,
  limit,
});
```

Both helpers return the same shape.

## Common pitfalls

- **`page` is 1-based.** Page 0 is empty — coerce explicitly.
- **Don't paginate `findAll` then filter in memory.** Push the `skip/take` into SQL via `DGetPage`.
- **Bound the `limit`.** Cap at e.g. `max(100)` to prevent `?limit=99999` floods.

## See also

- [Database](/concepts/database) — full `DGetPage` / `QBGetPage` reference
- [Multi-tenant queries](/recipes/multi-tenant) — tenant scoping on paginated reads
