# Seeding and generated data (kcd-data-modeling-prisma)

Rules data-19 to data-24. Sources: workshop `data-modeling-deep-dive` (harvest-project KB, not bundled) sections 4 (Seeding
Data) and 5 (Generating Seed Data); Prisma 5, `tsx`, `@faker-js/faker`, `enforce-unique`. Note:
`kcd-course-notes/topics/seeding-and-querying-data.md`. Per-worker test databases: `kcd-testing`.

## Mental model

- A seed script deletes and recreates data so a reset is cheap and the record you are working on
  keeps its url. Idempotent: running it twice gives the same result. [src: data-modeling-deep-dive/intro-to-seeding-data@0:19, data-modeling-deep-dive/configuring-prisma-for-seed-script-execution/solution@3:26]
- Prisma runs the `prisma.seed` command after `migrate reset` and on `npx prisma db seed`.
  [src: data-modeling-deep-dive/configuring-prisma-for-seed-script-execution#instructions]
- Nested writes (`create` inside `create`, also `connect`, `connectOrCreate`) let Prisma set the
  foreign keys and batch the SQL. [src: data-modeling-deep-dive/optimizing-queries-with-nested-mutations-in-prisma/solution@1:13]

## Rules

- data-19 `"prisma": { "seed": "npx tsx prisma/seed.ts" }` in `package.json`; `npx prisma db seed`.
  [src: data-modeling-deep-dive/configuring-prisma-for-seed-script-execution#instructions, data-modeling-deep-dive/configuring-prisma-for-seed-script-execution/solution@3:10]
- data-20 `await prisma.user.deleteMany()` first (cascade clears notes and images), then create
  everything; hard-code ids only for Kody and the note under development. [src: data-modeling-deep-dive/configuring-prisma-for-seed-script-execution/solution@0:31, data-modeling-deep-dive/configuring-prisma-for-seed-script-execution/solution@1:45, data-modeling-deep-dive/dynamically-generating-data/solution@3:50]
- data-21 Production reference data through `migration.sql` or a `.dump` adjusted to be re-runnable,
  tested in staging, backup first. [src: data-modeling-deep-dive/intro-to-seeding-data@1:34, data-modeling-deep-dive/intro-to-seeding-data@2:51]
- data-22 Nest related creates as deep as reads well; Kent calls the nesting a preference and the
  "pyramid of doom" worry misplaced (no callbacks, no error handling). `createMany` on SQLite from
  Prisma 5.12; before that one `create` per record. [src: data-modeling-deep-dive/optimizing-queries-with-nested-mutations-in-prisma/solution@0:18, data-modeling-deep-dive/optimizing-queries-with-nested-mutations-in-prisma#instructions, data-modeling-deep-dive/dynamically-generating-data#instructions]
- data-23 faker for names, emails, titles, paragraphs; `faker.number.int({ min, max })` for counts;
  `Array.from({ length })` for children, `Promise.all` when items are async; loop `totalUsers`.
  [src: data-modeling-deep-dive/generating-fake-data-for-efficient-testing/solution@0:19, data-modeling-deep-dive/dynamically-generating-data/solution@1:38, data-modeling-deep-dive/dynamically-generating-data#instructions]
- data-24 `UniqueEnforcer` for username and email (re-calls the generator, with a retry limit);
  slice to 20 chars, lowercase, replace non-alphanumerics, prefix two random alphanumerics; wrap each
  user in `try`/`catch` with `console.error`. Keep the `@unique` constraints; fix collisions in the
  generator (`UniqueEnforcer` + sanitised prefix), never by dropping the constraint.
  [src: data-modeling-deep-dive/creating-unique-user-data-with-enforce-unique-library/solution@04:31, data-modeling-deep-dive/creating-unique-user-data-with-enforce-unique-library/solution@1:13, data-modeling-deep-dive/creating-unique-user-data-with-enforce-unique-library/solution@4:13, data-modeling-deep-dive/creating-unique-user-data-with-enforce-unique-library/solution@2:45, data-modeling-deep-dive/creating-unique-user-data-with-enforce-unique-library/solution@0:36]

```ts
// data-20, data-22: idempotent seed with nested creates
await prisma.user.deleteMany()
await prisma.user.create({
  select: { id: true },
  data: { email: 'kody@kcd.dev', username: 'kody', name: 'Kody', <!-- scan:allow -->
    notes: { create: [{ id: 'd27a197e', title: 'Koalas', content: '...',
      images: { create: [{ altText: 'koala', contentType: 'image/png', blob }] } }] } },
})
```

```ts
// data-23, data-24: unique, valid, random users
const usernames = new UniqueEnforcer()
const username = usernames.enforce(() =>
  (faker.string.alphanumeric(2) + '_' + faker.internet.userName())
    .slice(0, 20).toLowerCase().replace(/[^a-z0-9_]/g, '_'))
const notes = Array.from({ length: faker.number.int({ min: 0, max: 3 }) }, () => ({
  title: faker.lorem.words(3), content: faker.lorem.paragraph() }))
```

## Gotchas

- "Seed script fails: no note found" or leftovers after reseeding: the script relied on existing
  rows; delete first. [src: data-modeling-deep-dive/configuring-prisma-for-seed-script-execution/solution@0:31]
- Prisma Studio looks empty after seeding: refresh or restart it. [src: data-modeling-deep-dive/configuring-prisma-for-seed-script-execution/solution@2:18]
- "Unique constraint failed on username/email": faker collided; `enforce-unique` plus per-user
  `catch`. [src: data-modeling-deep-dive/creating-unique-user-data-with-enforce-unique-library@0:19]
- Username too long or invalid: generated values exceed the app's validation; sanitise.
  [src: data-modeling-deep-dive/intro-to-generating-seed-data@1:13]
- Related to tests: Kent prefers nested creates over an `insertNewUser` helper once cleanup is
  global, but keeps the helper for shared shapes (conflicts log KvK-31). [src: data-modeling-deep-dive/intro-to-generating-seed-data@0:00]
