---
title: Pagination
description: DGetPage et QBGetPage avec des limites bornées.
---

# Pagination

Utilisez `DambaRepository.DGetPage` pour une pagination déclarative
(entité + options en entrée, `{ items, total, page, totalPages }` en
sortie). Pour des requêtes dynamiques (joins, colonnes calculées),
utilisez `QBGetPage` contre un `SelectQueryBuilder`.

## `DGetPage` — la valeur par défaut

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

Câblez :

```ts
"GET@/posts": {
  method: "GET",
  behavior: listPosts,
  config: { validators: { query: PageQuery } },
},
```

## `QBGetPage` — pour les joins

```ts
const result = await api!.DRepository().QBGetPage(Post, "p", {
  select: ["p.id", "p.title", "a.name"],
  where:  { value: "p.publishedAt IS NOT NULL", data: {} },
  order:  { column: "p.publishedAt", direction: "DESC" },
  page,
  limit,
});
```

Les deux helpers retournent la même forme.

## Pièges courants

- **`page` commence à 1.** La page 0 est vide — coercez explicitement.
- **Ne paginez pas `findAll` puis filtrez en mémoire.** Poussez `skip/take` dans le SQL via `DGetPage`.
- **Bornez la `limit`.** Plafonnez à `max(100)` par exemple pour empêcher les `?limit=99999`.

## Voir aussi

- [Base de données](/fr/concepts/database) — référence complète de `DGetPage` / `QBGetPage`
- [Requêtes multi-tenant](/fr/recipes/multi-tenant) — scoping tenant sur les reads paginés
