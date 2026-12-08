# Prisma client and queries (kcd-data-modeling-prisma)

Rules data-25 to data-29. Sources: workshop `data-modeling-deep-dive` (harvest-project KB, not bundled) section 6 (Querying
Data); Prisma 5, Remix v2 loaders, the Epic Stack `singleton` and `invariantResponse` helpers.
Note: `kcd-course-notes/topics/seeding-and-querying-data.md`. Loader mechanics: `kcd-remix-foundations`.

## Mental model

- The Prisma Client is "ORM-like": a declarative API that generates SQL and returns plain objects
  with no save methods; `$queryRaw` is the escape hatch for what it cannot express.
  [src: data-modeling-deep-dive/intro-to-querying-data#instructions]
- Dev servers re-evaluate modules on every edit; a module-level `new PrismaClient()` therefore opens
  a connection per save until the app crashes. The `singleton` helper caches the instance on
  `global`. [src: data-modeling-deep-dive/intro-to-querying-data@3:22, data-modeling-deep-dive/connecting-to-a-real-database-with-prisma-and-sqlite/solution@0:37]
- Prisma connects lazily on first use. [src: data-modeling-deep-dive/intro-to-querying-data@4:42]
- With `select` the return type is inferred from the selection, and Remix loader inference carries
  it to the UI, so removing a field lights up every consumer. [src: data-modeling-deep-dive/transitioning-to-real-database-with-prisma-api/solution@2:04, data-modeling-deep-dive/database-queries-and-migrating-to-prisma/solution@1:27]

## Rules

- data-25 `singleton('prisma', () => { const client = new PrismaClient(...); client.$connect(); return client })`;
  edits inside the callback need a server restart because the cached value is not re-evaluated.
  [src: data-modeling-deep-dive/connecting-to-a-real-database-with-prisma-and-sqlite/solution@0:55, data-modeling-deep-dive/connecting-to-a-real-database-with-prisma-and-sqlite/solution@2:51, data-modeling-deep-dive/connecting-to-a-real-database-with-prisma-and-sqlite/solution@4:04]
- data-26 `log: [{ level: 'query', emit: 'event' }, 'info', 'warn', 'error']` and `client.$on('query', e => ...)`
  printing `e.query` and `e.duration` above a `logThreshold` (Kent: 15 to 25 ms on his site, 0 in
  the workshop so every query shows). [src: data-modeling-deep-dive/connecting-to-a-real-database-with-prisma-and-sqlite/solution@3:08, data-modeling-deep-dive/connecting-to-a-real-database-with-prisma-and-sqlite/solution@5:02, data-modeling-deep-dive/connecting-to-a-real-database-with-prisma-and-sqlite/solution@4:24]
- data-27 `select` on every call, including `create` and `update` (`select: { id: true }` when the
  result is unused); never `include` (all fields of the relation) and "almost never" select-star.
  [src: data-modeling-deep-dive/transitioning-to-real-database-with-prisma-api#instructions, data-modeling-deep-dive/database-queries-and-migrating-to-prisma#instructions, data-modeling-deep-dive/intro-to-querying-data@0:56]
- data-28 `findUnique({ where: { username } , select })`, then `invariantResponse(owner, 'Owner not found', { status: 404 })`,
  then `json({ owner })`. [src: data-modeling-deep-dive/transitioning-to-real-database-with-prisma-api/solution@2:39, data-modeling-deep-dive/transitioning-to-real-database-with-prisma-api/solution@2:58]
- data-29 Nested `select` for `image` and `notes` in the owner query; then fix `meta` and components
  that still read `data.notes`. [src: data-modeling-deep-dive/database-queries-and-migrating-to-prisma#instructions, data-modeling-deep-dive/database-queries-and-migrating-to-prisma/solution@0:37, data-modeling-deep-dive/database-queries-and-migrating-to-prisma/solution@1:12]

```ts
// data-25, data-26
export const prisma = singleton('prisma', () => {
  const client = new PrismaClient({ log: [{ level: 'query', emit: 'event' }, 'info', 'warn', 'error'] })
  client.$on('query', e => { if (e.duration > logThreshold) console.info(e.query, `${e.duration}ms`) })
  client.$connect()
  return client
})
```

```ts
// data-27, data-28, data-29: one query, typed through the loader
const owner = await prisma.user.findUnique({
  where: { username: params.username },
  select: { name: true, username: true, image: { select: { id: true } },
    notes: { select: { id: true, title: true } } },
})
invariantResponse(owner, 'Owner not found', { status: 404 })
return json({ owner })
```

## Gotchas

- Too many connections, or the app dies after many edits: `new PrismaClient()` outside the
  singleton. [src: data-modeling-deep-dive/intro-to-querying-data#instructions, data-modeling-deep-dive/connecting-to-a-real-database-with-prisma-and-sqlite/solution@0:55]
- A change to the client config does nothing: restart the server. [src: data-modeling-deep-dive/connecting-to-a-real-database-with-prisma-and-sqlite/solution@4:04]
- First query slow: lazy connection, call `$connect()`. [src: data-modeling-deep-dive/intro-to-querying-data@4:42]
- Deleted a note but it is still in the sidebar while migrating: half the app still reads the
  in-memory store; expected until the migration is complete. [src: data-modeling-deep-dive/intro-to-querying-data#instructions, data-modeling-deep-dive/database-queries-and-migrating-to-prisma/solution@2:05]
- "Property `notes` does not exist on loader data": it is now `data.owner.notes`.
  [src: data-modeling-deep-dive/database-queries-and-migrating-to-prisma/solution@1:12]
