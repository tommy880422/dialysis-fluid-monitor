# Raw SQL (kcd-data-modeling-prisma)

Rules data-35 to data-38. Sources: workshop `data-modeling-deep-dive` (harvest-project KB, not bundled) section 8 (SQL);
Prisma 5 `$queryRaw`, SQLite, Zod. Note:
`kcd-course-notes/topics/prisma-mutations-raw-sql-and-query-optimization.md`.

## Mental model

- `$queryRaw` is a tagged template: interpolations become bound parameters, so there is no SQL
  injection; the result type is `unknown`. [src: data-modeling-deep-dive/intro-to-sql#instructions, data-modeling-deep-dive/intro-to-sql@3:04]
- Raw SQL is justified only when the client cannot express the query; the user search needed an
  `ORDER BY` with a nested subquery. [src: data-modeling-deep-dive/sorting-users-by-recent-entry-with-raw-sql@0:18, data-modeling-deep-dive/sorting-users-by-recent-entry-with-raw-sql#solution]
- `LEFT JOIN` returns every left-table row plus matching right-table columns, null when none.
  [src: data-modeling-deep-dive/working-with-joins-in-sql@1:45]

## Rules

- data-35 Tagged template only, never concatenation; `const like = \`%${searchTerm ?? ''}%\`` then
  `WHERE user.username LIKE ${like} OR user.name LIKE ${like}`; default the term to `''` when the
  search param is null. [src: data-modeling-deep-dive/intro-to-sql@3:04, data-modeling-deep-dive/sql-queries-for-user-search-in-prisma/solution@0:39, data-modeling-deep-dive/sql-queries-for-user-search-in-prisma/solution@1:34]
- data-36 Needed columns only, `LIMIT 50` (the product requirement), `LEFT JOIN UserImage AS image ON user.id = image.userId`,
  `image.id AS imageId`. [src: data-modeling-deep-dive/sql-queries-for-user-search-in-prisma/solution@2:32, data-modeling-deep-dive/working-with-joins-in-sql@0:19, data-modeling-deep-dive/working-with-joins-in-sql/solution@0:53]
- data-37 `ORDER BY (SELECT updatedAt FROM Note WHERE ownerId = user.id ORDER BY updatedAt DESC LIMIT 1) DESC`;
  design and test it alone first; AI-written SQL in small reviewable pieces (Kent corrects it
  often). [src: data-modeling-deep-dive/sorting-users-by-recent-entry-with-raw-sql#instructions, data-modeling-deep-dive/sorting-users-by-recent-entry-with-raw-sql/solution@1:35, data-modeling-deep-dive/sorting-users-by-recent-entry-with-raw-sql/solution@1:16, data-modeling-deep-dive/sorting-users-by-recent-entry-with-raw-sql/solution@2:58]
- data-38 `UserSearchResultSchema = z.array(z.object({ id: z.string(), username: z.string(), name: z.string().nullable(), imageId: z.string().nullable() }))`,
  `safeParse`, on failure `console.error` and `json({ status: 'error', error: 'Error parsing results' }, { status: 400 })`.
  If parsing thousands of rows is measured as a bottleneck, cast in production (`ENV.MODE === 'production'`),
  possibly through a helper. Prisma 5.19 `$queryRawTyped` types the rows and removes the Zod step.
  [src: data-modeling-deep-dive/handling-typescript-errors-and-runtime-type-checking-with-prisma-and-zod/solution@1:11, data-modeling-deep-dive/handling-typescript-errors-and-runtime-type-checking-with-prisma-and-zod/solution@3:42, data-modeling-deep-dive/handling-typescript-errors-and-runtime-type-checking-with-prisma-and-zod/solution@5:17, data-modeling-deep-dive/handling-typescript-errors-and-runtime-type-checking-with-prisma-and-zod#solution, data-modeling-deep-dive/sorting-users-by-recent-entry-with-raw-sql#solution]

```ts
// data-35 to data-38
const like = `%${searchTerm ?? ''}%`
const rawUsers = await prisma.$queryRaw`
  SELECT user.id, user.username, user.name, image.id AS imageId
  FROM User AS user LEFT JOIN UserImage AS image ON user.id = image.userId
  WHERE user.username LIKE ${like} OR user.name LIKE ${like}
  ORDER BY (SELECT updatedAt FROM Note WHERE ownerId = user.id ORDER BY updatedAt DESC LIMIT 1) DESC
  LIMIT 50`
const result = UserSearchResultsSchema.safeParse(rawUsers)
if (!result.success) return json({ status: 'error', error: result.error.message } as const, { status: 400 })
```

## Gotchas

- `data.users` is `unknown` after `$queryRaw`: parse with Zod (or use typed SQL on 5.19+).
  [src: data-modeling-deep-dive/handling-typescript-errors-and-runtime-type-checking-with-prisma-and-zod@0:00]
- "There was an error parsing the results": schema and query disagree (column renamed or added);
  the real message is in the server console. [src: data-modeling-deep-dive/handling-typescript-errors-and-runtime-type-checking-with-prisma-and-zod/solution@3:23]
- No users for an empty search: null term, fall back to `''`. [src: data-modeling-deep-dive/sql-queries-for-user-search-in-prisma/solution@1:34]
- "Ambiguous column name id" after a join: qualify and alias. [src: data-modeling-deep-dive/working-with-joins-in-sql/solution@0:53]
- Users without an image disappear: inner join instead of `LEFT JOIN`. [src: data-modeling-deep-dive/working-with-joins-in-sql/solution@0:35]
- AI gave numeric ids or a wrong clause: review against the requirement, test. [src: data-modeling-deep-dive/sorting-users-by-recent-entry-with-raw-sql/solution@2:58]
