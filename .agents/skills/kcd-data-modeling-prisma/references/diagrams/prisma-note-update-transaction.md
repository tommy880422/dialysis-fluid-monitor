# Saving the note editor: sequential calls, $transaction, or one nested update

<!-- generated for kcd-data-modeling-prisma from the diagram sources; do not edit by hand -->

Diagram `prisma-note-update-transaction` (comparison, excalidraw), topic `prisma-mutations-raw-sql-and-query-optimization`, section "Rules of thumb". Topic note: `kcd-course-notes/topics/prisma-mutations-raw-sql-and-query-optimization.md`. Below: the caption with lesson citations and the text source (render it with diagram-axi if you want the picture).

The three lanes are the three consecutive steps of the `action` in `app/routes/users+/$username_+/notes.$noteId_.edit.tsx`: the four sequential calls, then the same four calls moved into the `prisma.$transaction(async $prisma => ...)` callback (collapsed into one box here; Kent prefers the callback to the array API), then one nested `note.update` whose `images` key carries `deleteMany`, `updateMany` and `create`. Notice what each wrapper buys: in lane A Kent throws after the delete and the note keeps its new title and loses an image while the updates and new images never land; in lane B a throw anywhere in the callback applies nothing; in lane C Prisma itself wraps the generated update, select, delete, update, insert in BEGIN ... COMMIT (visible in the dev-server query log), which is why Kent is happy to let it manage the queries for related records and reserves an explicit transaction for unrelated writes such as a bank transfer (the dotted caveat edge is narrative, not a call). The new `cuid()` id on a changed blob exists only to bust the year-long immutable `Cache-Control` on the image url. [src: data-modeling-deep-dive/updating-page-mutations-for-images-and-notes-with-efficient-cache-control#instructions, data-modeling-deep-dive/updating-page-mutations-for-images-and-notes-with-efficient-cache-control@0:39, data-modeling-deep-dive/updating-page-mutations-for-images-and-notes-with-efficient-cache-control@1:36, data-modeling-deep-dive/updating-page-mutations-for-images-and-notes-with-efficient-cache-control/solution@0:38, data-modeling-deep-dive/updating-page-mutations-for-images-and-notes-with-efficient-cache-control/solution@2:56, data-modeling-deep-dive/updating-page-mutations-for-images-and-notes-with-efficient-cache-control/solution@4:16, data-modeling-deep-dive/implementing-transactions-for-reliable-data-operations#instructions, data-modeling-deep-dive/implementing-transactions-for-reliable-data-operations@0:54, data-modeling-deep-dive/implementing-transactions-for-reliable-data-operations@1:14, data-modeling-deep-dive/implementing-transactions-for-reliable-data-operations@1:50, data-modeling-deep-dive/implementing-transactions-for-reliable-data-operations/solution@0:00, data-modeling-deep-dive/implementing-transactions-for-reliable-data-operations/solution@0:59, data-modeling-deep-dive/implementing-transactions-for-reliable-data-operations/solution@2:31, data-modeling-deep-dive/optimizing-database-calls-with-nested-queries-in-prisma#instructions, data-modeling-deep-dive/optimizing-database-calls-with-nested-queries-in-prisma/solution@0:00, data-modeling-deep-dive/optimizing-database-calls-with-nested-queries-in-prisma/solution@1:42, data-modeling-deep-dive/optimizing-database-calls-with-nested-queries-in-prisma/solution@2:20, data-modeling-deep-dive/optimizing-database-calls-with-nested-queries-in-prisma/solution@2:56, data-modeling-deep-dive/optimizing-database-calls-with-nested-queries-in-prisma/solution@3:55, data-modeling-deep-dive/intro-to-updating-data#instructions]

```text
title "Saving the note editor: sequential calls, $transaction, or one nested update"
dir RIGHT
# green = database writes, yellow = the wrapper that makes them atomic, teal = what Prisma emits, red = the half-saved note
group seq "A. Four sequential Prisma calls" {
  s1[1. prisma.note.update\ndata: title, content] :green
  s2[2. prisma.noteImage.deleteMany\nid notIn submitted ids, noteId] :green
  s3[3. each imageUpdate:\nnoteImage.update, new cuid()\nas id when a blob came in] :green
  s4[4. each newImage:\nnoteImage.create with noteId] :green
  sfail[Error after step 2: title saved,\nimage deleted, updates and\nnew images never written] :red
}
group tx "B. Inside prisma.$transaction" {
  t0[prisma.$transaction(\nasync $prisma => ...)] :yellow,bold
  t1[The same four calls, now on\n$prisma: note.update, deleteMany,\nupdate loop, create loop] :green
  tok[Any throw inside the callback:\nnothing is applied] :yellow,bold
}
group nested "C. One nested note.update" {
  n0[prisma.note.update\ndata: title, content, images:\ndeleteMany, updateMany, create] :yellow,bold
  n1[Prisma runs BEGIN, update, select,\ndelete, update, insert, COMMIT\n(see the query log)] :teal
  n2[Related records only: unrelated\nwrites (a bank transfer) still\nneed an explicit $transaction]
}
s1 -> s2 -> s3 -> s4
s2 --> sfail : error
t0 -> t1
t1 --> tok : error anywhere
n0 -> n1 : one call
n1 -.-> n2 : caveat
```
