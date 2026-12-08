# Epic Notes data model (User, Note, NoteImage, UserImage)

<!-- generated for kcd-data-modeling-prisma from the diagram sources; do not edit by hand -->

Diagram `prisma-epic-notes-models` (erd, d2), topic `prisma-schema-relationships-and-migrations`, section "Mental model". Topic note: `kcd-course-notes/topics/prisma-schema-relationships-and-migrations.md`. Below: the caption with lesson citations and the text source (render it with diagram-axi if you want the picture).

This is the schema at the end of the relationships exercise (the `init` migration of the migrations exercise is generated from it): every foreign key lives on the owned side (`ownerId`, `noteId`, `userId`), the array fields `notes` and `images` on the owners exist only for the client, and the single `@unique` on `UserImage.userId` is the whole difference between one-to-one and one-to-many; all three relations use `onDelete: Cascade, onUpdate: Cascade`. The cardinality text on the arrows ("1 : N", "1 : 0..1") paraphrases `Note[]`, `NoteImage[]`, `UserImage?` and the `@unique`; the schema itself has no such notation. The dashed box lists the `@@index` lines the later query-optimization exercises of the same workshop add; they are not part of this step. [src: data-modeling-deep-dive/database-design#solution, data-modeling-deep-dive/database-design/solution@1:13, data-modeling-deep-dive/database-design/solution@3:25, data-modeling-deep-dive/database-design/solution@7:20, data-modeling-deep-dive/database-design/solution@7:39, data-modeling-deep-dive/one-to-many-relationships/solution@0:51, data-modeling-deep-dive/one-to-many-relationships/solution@5:59, data-modeling-deep-dive/setting-up-the-database-with-prisma/solution@2:46, data-modeling-deep-dive/setting-up-the-database-with-prisma/solution@3:44, data-modeling-deep-dive/setting-up-the-database-with-prisma/solution@4:23, data-modeling-deep-dive/creating-migration-files-for-database-management-with-prisma#solution, data-modeling-deep-dive/creating-migration-files-for-database-management-with-prisma/solution@0:19, data-modeling-deep-dive/optimizing-query-performance-with-indexes-in-prisma#solution, data-modeling-deep-dive/optimizing-user-search-query-performance-with-indexing#solution]

```d2
direction: right

title: "Epic Notes data model" {
  near: top-center
  shape: text
  style.font-size: 20
  style.bold: true
}

User: {
  shape: sql_table
  style.fill: "#2f9e44"
  style.stroke: "#ebfbee"
  id: "String @default(cuid())" {constraint: primary_key}
  email: String {constraint: unique}
  username: String {constraint: unique}
  name: "String?"
  createdAt: "DateTime @default(now())"
  updatedAt: "DateTime @updatedAt"
}

UserImage: {
  shape: sql_table
  style.fill: "#2f9e44"
  style.stroke: "#ebfbee"
  id: "String @default(cuid())" {constraint: primary_key}
  altText: "String?"
  contentType: String
  blob: Bytes
  createdAt: "DateTime @default(now())"
  updatedAt: "DateTime @updatedAt"
  userId: String {constraint: [foreign_key; unique]}
}

Note: {
  shape: sql_table
  style.fill: "#2f9e44"
  style.stroke: "#ebfbee"
  id: "String @default(cuid())" {constraint: primary_key}
  title: String
  content: String
  createdAt: "DateTime @default(now())"
  updatedAt: "DateTime @updatedAt"
  ownerId: String {constraint: foreign_key}
}

NoteImage: {
  shape: sql_table
  style.fill: "#2f9e44"
  style.stroke: "#ebfbee"
  id: "String @default(cuid())" {constraint: primary_key}
  altText: "String?"
  contentType: String
  blob: Bytes
  createdAt: "DateTime @default(now())"
  updatedAt: "DateTime @updatedAt"
  noteId: String {constraint: foreign_key}
}

User.id <- UserImage.userId: "image UserImage? / user\n1 User : 0..1 UserImage (userId @unique)\nonDelete/onUpdate: Cascade"
User.id <- Note.ownerId: "notes Note[] / owner\n1 User : N Notes\nonDelete/onUpdate: Cascade"
Note.id <- NoteImage.noteId: "images NoteImage[] / note\n1 Note : N NoteImages\nonDelete/onUpdate: Cascade"

later: "Added later in the same workshop (09.optimize):\nNote @@index([ownerId]), @@index([ownerId, updatedAt])\nNoteImage @@index([noteId])" {
  style.stroke-dash: 5
  style.fill: "#f8f9fa"
  style.font-color: "#111827"
  style.font-size: 14
  near: bottom-center
}
```
