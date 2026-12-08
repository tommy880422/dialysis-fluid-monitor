# Mutations and transactions (kcd-data-modeling-prisma)

Rules data-30 to data-34. Sources: workshop `data-modeling-deep-dive` (harvest-project KB, not bundled) section 7 (Updating
Data); Prisma 5, Remix v2 actions, Zod `transform`, `@paralleldrive/cuid2`. Note:
`kcd-course-notes/topics/prisma-mutations-raw-sql-and-query-optimization.md`. Form parsing with Conform
and Zod: `kcd-web-forms`.

## Mental model

- Prisma writes map one to one onto SQL: `create` (INSERT), `update`, `upsert` (INSERT ... ON
  CONFLICT DO UPDATE), `delete`; with SQLite also `updateMany` and `deleteMany`, not `upsertMany`.
  All accept nested writes. [src: data-modeling-deep-dive/intro-to-updating-data#instructions, data-modeling-deep-dive/intro-to-updating-data@2:07]
- A transaction is all-or-nothing. `$transaction` has an array form and a callback form; a nested
  write is itself several statements inside BEGIN/COMMIT. [src: data-modeling-deep-dive/intro-to-updating-data#instructions, data-modeling-deep-dive/optimizing-database-calls-with-nested-queries-in-prisma#instructions]
- Image urls carry the image id and are served with a year-long immutable `Cache-Control`.
  [src: data-modeling-deep-dive/updating-page-mutations-for-images-and-notes-with-efficient-cache-control@0:39]

## Rules

- data-30 `delete({ where })` for one row, `deleteMany` for many; `npx prisma db seed` restores the
  data after experiments. [src: data-modeling-deep-dive/mutating-data-with-prisma/solution@0:17, data-modeling-deep-dive/mutating-data-with-prisma#instructions]
- data-31 Zod `transform` splits the submission into `imageUpdates` and `newImages` (with
  `contentType` and `blob`); then update the note, `noteImage.deleteMany({ where: { noteId, id: { notIn: ids } } })`,
  update survivors, create new ones. [src: data-modeling-deep-dive/updating-page-mutations-for-images-and-notes-with-efficient-cache-control/solution@4:51, data-modeling-deep-dive/updating-page-mutations-for-images-and-notes-with-efficient-cache-control/solution@0:38, data-modeling-deep-dive/updating-page-mutations-for-images-and-notes-with-efficient-cache-control@1:36]
- data-32 `id: u.blob ? createId() : u.id` on image updates; comment the reason; keep the immutable
  header. [src: data-modeling-deep-dive/updating-page-mutations-for-images-and-notes-with-efficient-cache-control/solution@2:56, data-modeling-deep-dive/updating-page-mutations-for-images-and-notes-with-efficient-cache-control@0:56]
- data-33 `prisma.$transaction(async $prisma => { ... })`, all calls on `$prisma`; copy `params.noteId`
  to a const first because narrowing is lost in the callback. Kent prefers the callback over the
  array form. [src: data-modeling-deep-dive/implementing-transactions-for-reliable-data-operations/solution@0:19, data-modeling-deep-dive/implementing-transactions-for-reliable-data-operations/solution@2:31, data-modeling-deep-dive/implementing-transactions-for-reliable-data-operations/solution@1:35]
- data-34 One `note.update` with `images: { deleteMany, updateMany, create }` when all writes are
  related; Prisma wraps it in a transaction and optimises; unrelated writes (a money transfer) still
  need `$transaction`. Read the query log to see what ran; on SQLite many small queries are cheap
  because the database is on the same disk. [src: data-modeling-deep-dive/optimizing-database-calls-with-nested-queries-in-prisma/solution@1:42, data-modeling-deep-dive/optimizing-database-calls-with-nested-queries-in-prisma/solution@3:55, data-modeling-deep-dive/optimizing-database-calls-with-nested-queries-in-prisma/solution@2:00, data-modeling-deep-dive/optimizing-database-calls-with-nested-queries-in-prisma/solution@3:17]

```ts
// data-31, data-32, data-33: explicit transaction
const noteId = params.noteId
await prisma.$transaction(async $prisma => {
  await $prisma.note.update({ where: { id: noteId }, data: { title, content }, select: { id: true } })
  await $prisma.noteImage.deleteMany({ where: { noteId, id: { notIn: imageUpdates.map(i => i.id) } } })
  for (const u of imageUpdates) await $prisma.noteImage.update({
    where: { id: u.id }, data: { ...u, id: u.blob ? createId() : u.id } })  // new id busts the cache
})
```

```ts
// data-34: the same as one nested update
await prisma.note.update({ where: { id: noteId }, select: { id: true }, data: { title, content,
  images: { deleteMany: { id: { notIn: keepIds } },
    updateMany: imageUpdates.map(u => ({ where: { id: u.id }, data: u })), create: newImages } } })
```

## Gotchas

- Alt text changed but the picture did not: immutable cached url, give the image a new id.
  [src: data-modeling-deep-dive/updating-page-mutations-for-images-and-notes-with-efficient-cache-control/solution@2:17]
- Half of the note saved, then an error: writes outside a transaction (the lesson throws on purpose
  to show it). [src: data-modeling-deep-dive/implementing-transactions-for-reliable-data-operations@1:14]
- "`noteId` possibly undefined" inside `$transaction`: narrowing lost in the callback.
  [src: data-modeling-deep-dive/implementing-transactions-for-reliable-data-operations/solution@1:35]
- Queries print before the request log in the dev terminal; that is where to read what a nested
  write did. [src: data-modeling-deep-dive/optimizing-database-calls-with-nested-queries-in-prisma/solution@2:00]
