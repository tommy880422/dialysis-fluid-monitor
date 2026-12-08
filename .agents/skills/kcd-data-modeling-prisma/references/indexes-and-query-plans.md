# Indexes and query plans (kcd-data-modeling-prisma)

Rules data-39 to data-41. Sources: workshop `data-modeling-deep-dive` (harvest-project KB, not bundled) section 9 (Query
Optimization); Prisma 5 `@@index`, SQLite `EXPLAIN QUERY PLAN`. Note:
`kcd-course-notes/topics/prisma-mutations-raw-sql-and-query-optimization.md`.

## Mental model

- An index is extra data the database keeps so it can find rows without reading them all; it costs
  space and write time and usually pays off in read-heavy web apps. Prisma indexes `@id` and
  `@unique` automatically, not plain foreign keys. [src: data-modeling-deep-dive/intro-to-query-optimization#instructions, data-modeling-deep-dive/intro-to-query-optimization@6:32]
- `EXPLAIN QUERY PLAN`: `SCAN` without an index reads every row, `SEARCH ... USING INDEX` does not,
  `USE TEMP B-TREE FOR ORDER BY` is an in-memory sort, built per outer row inside a correlated
  subquery. A covering index holds every column the query needs. [src: data-modeling-deep-dive/intro-to-query-optimization#instructions, data-modeling-deep-dive/optimizing-user-search-query-performance-with-indexing/solution@7:19, data-modeling-deep-dive/optimizing-user-search-query-performance-with-indexing/solution@11:26]

## Rules

- data-39 `@@index([ownerId])` on `Note`, `@@index([noteId])` on `NoteImage`; nothing on `UserImage.userId`
  because it is `@unique`. Not indexed by default in SQLite, Postgres or SQL Server; Kent: right
  about 99% of the time. [src: data-modeling-deep-dive/optimizing-query-performance-with-indexes-in-prisma/solution@0:55, data-modeling-deep-dive/optimizing-query-performance-with-indexes-in-prisma/solution@1:14, data-modeling-deep-dive/optimizing-query-performance-with-indexes-in-prisma/solution@4:44]
- data-40 `@@index([ownerId, updatedAt])` for `WHERE ownerId = ... ORDER BY updatedAt`; "bigger
  buckets first" (Kent's photo-folder metaphor). The instructions quote about 8 s to 30 ms at
  15,000 users with 200-300 notes each; the video shows about 900 ms to 47 ms on a smaller set.
  [src: data-modeling-deep-dive/optimizing-user-search-query-performance-with-indexing/solution@7:57, data-modeling-deep-dive/optimizing-user-search-query-performance-with-indexing/solution@8:17, data-modeling-deep-dive/optimizing-user-search-query-performance-with-indexing#instructions, data-modeling-deep-dive/optimizing-user-search-query-performance-with-indexing/solution@9:36]
- data-41 `EXPLAIN QUERY PLAN <query>` in the sqlite3 CLI or a throwaway script; add clauses one at
  a time; measure before and after; an index "kicks the caching can" far down the road. When the
  plan claims an index for `LIKE '%x%'`, believe the timing, not the plan. [src: data-modeling-deep-dive/intro-to-query-optimization@7:11, data-modeling-deep-dive/optimizing-user-search-query-performance-with-indexing/solution@12:40, data-modeling-deep-dive/optimizing-user-search-query-performance-with-indexing/solution@5:08]

```prisma
// data-39, data-40
model Note {
  // ...
  @@index([ownerId])
  @@index([ownerId, updatedAt])
}
```

```sh
# data-41
sqlite3 prisma/data.db
.indexes                      # or: select name from sqlite_master where type = 'index'
EXPLAIN QUERY PLAN SELECT ... ;
```

## Gotchas

- Search takes seconds with real data: scan plus a temp B-tree per user from the unindexed
  correlated subquery; add the composite index. [src: data-modeling-deep-dive/optimizing-user-search-query-performance-with-indexing/solution@7:19, data-modeling-deep-dive/optimizing-user-search-query-performance-with-indexing/solution@8:17]
- `EXPLAIN` still says `SCAN` after adding the index: `db push` or `migrate dev` not run, or the
  app needs a restart. [src: data-modeling-deep-dive/optimizing-query-performance-with-indexes-in-prisma/solution@3:07]
- `EXPLAIN` claims an index for a leading-wildcard `LIKE`: Kent does not believe it; that scan
  remains. [src: data-modeling-deep-dive/optimizing-user-search-query-performance-with-indexing/solution@5:08, data-modeling-deep-dive/optimizing-user-search-query-performance-with-indexing#instructions]
- Which indexes exist: `.indexes` or query `sqlite_master`. [src: data-modeling-deep-dive/optimizing-query-performance-with-indexes-in-prisma/solution@3:29]
- Index missing in production: it was `db push`ed, never migrated; `migrate dev` writes the file
  (and offers a reset on pushed dev data). [src: data-modeling-deep-dive/optimizing-user-search-query-performance-with-indexing/solution@13:18]
