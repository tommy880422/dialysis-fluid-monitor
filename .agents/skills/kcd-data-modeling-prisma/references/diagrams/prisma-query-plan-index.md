# EXPLAIN QUERY PLAN of the user search: before and after one composite index

<!-- generated for kcd-data-modeling-prisma from the diagram sources; do not edit by hand -->

Diagram `prisma-query-plan-index` (comparison, excalidraw), topic `prisma-mutations-raw-sql-and-query-optimization`, section "Rules of thumb". Topic note: `kcd-course-notes/topics/prisma-mutations-raw-sql-and-query-optimization.md`. Below: the caption with lesson citations and the text source (render it with diagram-axi if you want the picture).

Each tree is one `EXPLAIN QUERY PLAN` output (run in the `sqlite3 prisma/data.db` shell) for the raw user-search query of `app/routes/users+/index.tsx`, drawn with the plan's indentation: the children of a node are the lines nested under it, in the order SQLite prints them. Notice what changes and what does not: the correlated subquery runs once per user row, so the before plan builds and tears down a temp B-tree for every user; the single `@@index([ownerId, updatedAt])` line on the `Note` model in `prisma/schema.prisma` (filter column first, sort column second, Kent's "bigger buckets" rule) turns it into `SEARCH Note USING COVERING INDEX Note_ownerId_updatedAt_idx` and the per-user B-tree disappears, while `SCAN user` stays because a leading-wildcard `LIKE` cannot use an index and the outer `ORDER BY` B-tree happens once for the whole query. The timings are Kent's seeded database in the video (about 900 ms to 47 ms) (dotted: the timing is the consequence, not a plan line) and the instructions' 15,000-user run (8 s to about 30 ms); the "Before" plan already includes the `Note_ownerId_idx` foreign-key index from the previous step, and the index was applied with `npx prisma db push` for the experiment and then recorded with `npx prisma migrate dev`. [src: data-modeling-deep-dive/optimizing-user-search-query-performance-with-indexing#identify-the-problem-query, data-modeling-deep-dive/optimizing-user-search-query-performance-with-indexing#analyze-the-problem-query, data-modeling-deep-dive/optimizing-user-search-query-performance-with-indexing#identify-the-index, data-modeling-deep-dive/optimizing-user-search-query-performance-with-indexing@0:00, data-modeling-deep-dive/optimizing-user-search-query-performance-with-indexing/solution@0:00, data-modeling-deep-dive/optimizing-user-search-query-performance-with-indexing/solution@5:08, data-modeling-deep-dive/optimizing-user-search-query-performance-with-indexing/solution@6:41, data-modeling-deep-dive/optimizing-user-search-query-performance-with-indexing/solution@7:19, data-modeling-deep-dive/optimizing-user-search-query-performance-with-indexing/solution@7:57, data-modeling-deep-dive/optimizing-user-search-query-performance-with-indexing/solution@8:34, data-modeling-deep-dive/optimizing-user-search-query-performance-with-indexing/solution@9:36, data-modeling-deep-dive/optimizing-user-search-query-performance-with-indexing/solution@10:32, data-modeling-deep-dive/optimizing-user-search-query-performance-with-indexing/solution@11:08, data-modeling-deep-dive/optimizing-user-search-query-performance-with-indexing/solution@13:18, data-modeling-deep-dive/optimizing-query-performance-with-indexes-in-prisma#instructions, data-modeling-deep-dive/optimizing-query-performance-with-indexes-in-prisma/solution@0:55, data-modeling-deep-dive/optimizing-query-performance-with-indexes-in-prisma/solution@3:29, data-modeling-deep-dive/intro-to-query-optimization#identifying-index-opportunities, data-modeling-deep-dive/intro-to-query-optimization@8:06, data-modeling-deep-dive/sorting-users-by-recent-entry-with-raw-sql#instructions, data-modeling-deep-dive/sorting-users-by-recent-entry-with-raw-sql@0:37]

```text
title "EXPLAIN QUERY PLAN of the user search: before and after one composite index"
dir DOWN
# green = index in use, red = the per-user cost, yellow = the one-line schema change
group before "Before: Note has only the foreign-key index" {
  q1[User search query:\nLIKE on username and name,\nORDER BY newest note, LIMIT 50]
  b1[SCAN user\n(a leading-wildcard LIKE\ncannot use an index)]
  b2[SEARCH image USING INDEX\nUserImage_userId_key LEFT-JOIN] :green
  b3[CORRELATED SCALAR SUBQUERY 1\nruns once per user row]
  b4[SEARCH Note USING INDEX\nNote_ownerId_idx] :green
  b5[USE TEMP B-TREE FOR ORDER BY\nsorts that user's notes by\nupdatedAt, built and torn down per user] :red
  b6[USE TEMP B-TREE FOR ORDER BY\n(outer, once for the query)]
  bt[About 900 ms per query\n(8 s with 15,000 users)] :red
}
group after "After: npx prisma db push, then migrate dev" {
  idx[schema.prisma, model Note:\n@@index on ownerId, updatedAt\nfilter column first, sort column second] :yellow,bold
  q2[Same user search query]
  a1[SCAN user\n(unchanged: the LIKE still scans)]
  a2[SEARCH image USING INDEX\nUserImage_userId_key LEFT-JOIN] :green
  a3[CORRELATED SCALAR SUBQUERY 1\nruns once per user row]
  a4[SEARCH Note USING COVERING INDEX\nNote_ownerId_updatedAt_idx\nno TEMP B-TREE on Note] :green,bold
  a6[USE TEMP B-TREE FOR ORDER BY\n(outer, once for the query)]
  at[About 47 ms per query\n(30 ms in the instructions)] :green,bold
}
q1 -> b6, b3, b2, b1
b3 -> b5, b4
b5 -.-> bt
idx -> q2 : db push
q2 -> a6, a3, a2, a1
a3 -> a4
a4 -> at
```
