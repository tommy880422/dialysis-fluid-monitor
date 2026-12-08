# Schema and relationships (kcd-data-modeling-prisma)

Rules data-1 to data-13. Sources: workshop `data-modeling-deep-dive` (harvest-project KB, not bundled) sections 1 (Database
Schema), 2 (Data Relationships) and 3 (Data Migrations intro reading), Prisma 5 + SQLite. Note:
`kcd-course-notes/topics/prisma-schema-relationships-and-migrations.md`. Migrations: `references/migrations.md`.

## Mental model

- Prisma is three things: a schema language, a CLI (`db push`, `db pull`, `migrate`, `studio`) and a
  typed client generated from the schema. The `datasource` reads `DATABASE_URL` from `.env`.
  [src: data-modeling-deep-dive/intro-to-database-schema#instructions, data-modeling-deep-dive/setting-up-the-database-with-prisma/solution@1:11]
- In one-to-many the foreign key lives on the "many" side; the owner's array field only lets the
  client navigate. Kent: the relationship is controlled by the "ownee". A one-to-one is a one-to-many
  whose foreign key is `@unique`; a many-to-many needs a join table, which Prisma creates implicitly
  from two array fields. [src: data-modeling-deep-dive/one-to-many-relationships@0:18, data-modeling-deep-dive/database-design/solution@7:39, data-modeling-deep-dive/intro-to-data-relationships#instructions]
- `@relation(fields, references, onDelete, onUpdate)` names the key column, the referenced column and
  the referential actions; the relation property names are what you type in JavaScript.
  [src: data-modeling-deep-dive/one-to-many-relationships/solution@0:51]
- `@unique` fields get an index automatically; `sqlite3 prisma/data.db .dump` shows the SQL Prisma
  generated. [src: data-modeling-deep-dive/setting-up-the-database-with-prisma/solution@7:33, data-modeling-deep-dive/setting-up-the-database-with-prisma/solution@6:56]

## Setup and model basics (data-1 to data-6)

- data-1 `npx prisma init --url file:./data.db`, models in `prisma/schema.prisma`, `npx prisma db push`,
  `npx prisma studio`. `.env` is committed only in the workshop. [src: data-modeling-deep-dive/setting-up-the-database-with-prisma/solution@0:16, data-modeling-deep-dive/setting-up-the-database-with-prisma/solution@0:35]
- data-2 `id String @id @default(cuid())`; collision-resistant across instances, shorter than UUID;
  `uuid()` is taste, integers are rejected (Copilot offered them). [src: data-modeling-deep-dive/setting-up-the-database-with-prisma/solution@2:46, data-modeling-deep-dive/setting-up-the-database-with-prisma/solution@3:24, data-modeling-deep-dive/setting-up-the-database-with-prisma/solution@3:05]
- data-3 `createdAt DateTime @default(now())`, `updatedAt DateTime @updatedAt`; Prisma maintains the
  latter. [src: data-modeling-deep-dive/setting-up-the-database-with-prisma/solution@4:23, data-modeling-deep-dive/setting-up-the-database-with-prisma/solution@5:00]
- data-4 `email String @unique`, `username String @unique`, `name String?` only because a name is
  optional. [src: data-modeling-deep-dive/setting-up-the-database-with-prisma/solution@3:44, data-modeling-deep-dive/setting-up-the-database-with-prisma/solution@4:04]
- data-5 Check assistant and editor output: integer ids, a `@unique` added to `noteId` (made the
  relation one-to-one), and the VS Code Prisma extension capitalising the relation field to `Notes` on
  save. [src: data-modeling-deep-dive/one-to-many-relationships/solution@3:14, data-modeling-deep-dive/one-to-many-relationships/solution@2:10, data-modeling-deep-dive/database-design/solution@3:25]
- data-6 Optimise for change; migrations carry data so they cost more than code changes, and
  predicting the future adds tables nobody uses (Olivia's pool example in the instructions).
  [src: data-modeling-deep-dive/database-design@1:31, data-modeling-deep-dive/database-design#instructions]

```prisma
// data-2, data-3, data-4
model User {
  id        String   @id @default(cuid())
  email     String   @unique
  username  String   @unique
  name      String?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

## Relations (data-7 to data-13)

- data-7 Owned side: `ownerId String` + `owner User @relation(fields: [ownerId], references: [id], ...)`;
  owner side: `notes Note[]`. Without the owner-side field the schema shows a red underline.
  [src: data-modeling-deep-dive/one-to-many-relationships/solution@0:51, data-modeling-deep-dive/one-to-many-relationships/solution@1:50]
- data-8 `onDelete: Cascade, onUpdate: Cascade` on owned data; Kent usually cascades, not always.
  One `user.deleteMany()` then clears notes and images. [src: data-modeling-deep-dive/one-to-many-relationships/solution@1:32, data-modeling-deep-dive/database-design/solution@7:20, data-modeling-deep-dive/configuring-prisma-for-seed-script-execution/solution@0:47]
- data-9 One-to-one: `userId String @unique` on the sub-model, `image UserImage?` on the owner.
  [src: data-modeling-deep-dive/database-design/solution@1:13, data-modeling-deep-dive/database-design/solution@7:39]
- data-10 Separate model when fields must not come back from a default read or must exist together
  (a password sub-model is the canonical case). [src: data-modeling-deep-dive/intro-to-data-relationships@0:55, data-modeling-deep-dive/intro-to-data-relationships@2:11]
- data-11 Many-to-many: `tags Tag[]` and `posts Post[]`; Prisma creates `_PostToTag`. Explicit join
  model only if the link has fields of its own. [src: data-modeling-deep-dive/intro-to-data-relationships@4:40, data-modeling-deep-dive/intro-to-data-relationships#instructions]
- data-12 No generic `File` base table with optional `userId` and `noteId`; `UserImage` and `NoteImage`
  instead. Kent: avoid polymorphism in databases. [src: data-modeling-deep-dive/database-design@1:51, data-modeling-deep-dive/database-design@3:23]
- data-13 `blob Bytes`, `contentType String`, `altText String?`; SQLite is fast enough for small files
  and keeps one deployable; move to S3, Cloudinary or a volume when requirements say so.
  [src: data-modeling-deep-dive/database-design@4:20, data-modeling-deep-dive/database-design@5:20, data-modeling-deep-dive/database-design/solution@0:17]

```prisma
// data-7, data-8, data-9, data-13
model Note {
  id      String      @id @default(cuid())
  ownerId String
  owner   User        @relation(fields: [ownerId], references: [id], onDelete: Cascade, onUpdate: Cascade)
  images  NoteImage[]
}
model UserImage {
  id String @id @default(cuid())
  altText String?
  contentType String
  blob Bytes
  userId String @unique
  user User @relation(fields: [userId], references: [id], onDelete: Cascade, onUpdate: Cascade)
}
```

## Gotchas

- "Property `Notes` does not exist, it is `notes`": the editor extension renamed the field on save.
  [src: data-modeling-deep-dive/one-to-many-relationships#instructions, data-modeling-deep-dive/one-to-many-relationships/solution@2:10]
- Red underline on a relation: the opposite side is missing. [src: data-modeling-deep-dive/one-to-many-relationships/solution@1:50]
- Prisma Studio does not show the new model: restart Studio after `db push`. [src: data-modeling-deep-dive/one-to-many-relationships/solution@4:39]
- Only one image per note possible: an added `@unique` on `noteId`. [src: data-modeling-deep-dive/database-design/solution@3:25]
- Studio cannot create a required one-to-one record: use the seed script; Studio shows blobs as base64.
  [src: data-modeling-deep-dive/database-design#instructions, data-modeling-deep-dive/database-design/solution@5:10]
- What SQL did Prisma generate: `sqlite3 prisma/data.db .dump > data.sql`. [src: data-modeling-deep-dive/setting-up-the-database-with-prisma/solution@6:56]
