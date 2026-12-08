# From schema.prisma to a database: db push while experimenting, migrate when committing

<!-- generated for kcd-data-modeling-prisma from the diagram sources; do not edit by hand -->

Diagram `prisma-push-vs-migrate-workflow` (flow, excalidraw), topic `prisma-schema-relationships-and-migrations`, section "Rules of thumb". Topic note: `kcd-course-notes/topics/prisma-schema-relationships-and-migrations.md`. Below: the caption with lesson citations and the text source (render it with diagram-axi if you want the picture).

Both branches start from the same `prisma/schema.prisma` that `npx prisma init --url file:./data.db` created; the difference is history. `db push` only makes `prisma/data.db` match the schema and regenerates the client (Kent plays with a change locally this way, then looks with `npx prisma studio` or `sqlite3 prisma/data.db .dump`), and the dotted "ready: migrate dev" arrow is his loop from solution@3:09: experiment with push, then record the change with `migrate dev`, which writes `migration.sql` under `prisma/migrations/<timestamp>_<name>/` plus `migration_lock.toml` (the provider guard) that you commit and replay on every environment with `npx prisma migrate deploy` right before the server starts; Prisma records applied migrations in a small table in the database and applies only the files it has not run yet. The red box and the dotted "if breaking" branch are the data-migration case Kent describes with his kentcdodds.com `role` column: making a field required or unique over existing rows cannot be pushed, so you let `migrate dev` generate the SQL and hand-edit it to backfill, keeping the SQL consistent with `schema.prisma`; the "No SQL file saved" box is the author's contrast with migrate (Kent only says push makes the database "look like" the schema), and the diamond is the author's framing of his "push when experimenting, migrate when ready to commit" rule. [src: data-modeling-deep-dive/setting-up-the-database-with-prisma#prisma-init, data-modeling-deep-dive/setting-up-the-database-with-prisma#prisma-init-1, data-modeling-deep-dive/setting-up-the-database-with-prisma/solution@0:00, data-modeling-deep-dive/setting-up-the-database-with-prisma/solution@0:35, data-modeling-deep-dive/setting-up-the-database-with-prisma/solution@5:20, data-modeling-deep-dive/setting-up-the-database-with-prisma/solution@5:59, data-modeling-deep-dive/setting-up-the-database-with-prisma/solution@6:56, data-modeling-deep-dive/setting-up-the-database-with-prisma/solution@8:30, data-modeling-deep-dive/intro-to-data-migrations#data-migrations, data-modeling-deep-dive/intro-to-data-migrations#example, data-modeling-deep-dive/intro-to-data-migrations#when-to-use-migrate-vs-push, data-modeling-deep-dive/intro-to-data-migrations@0:00, data-modeling-deep-dive/intro-to-data-migrations@0:37, data-modeling-deep-dive/intro-to-data-migrations@0:55, data-modeling-deep-dive/intro-to-data-migrations@1:31, data-modeling-deep-dive/intro-to-data-migrations@2:10, data-modeling-deep-dive/intro-to-data-migrations@4:47, data-modeling-deep-dive/creating-migration-files-for-database-management-with-prisma#migrations, data-modeling-deep-dive/creating-migration-files-for-database-management-with-prisma#migrations-1, data-modeling-deep-dive/creating-migration-files-for-database-management-with-prisma#exercises03migrations01solutionmigrationsprismamigrations20230727204916_initmigrationsql, data-modeling-deep-dive/creating-migration-files-for-database-management-with-prisma#exercises03migrations01solutionmigrationsprismamigrationsmigration_locktoml, data-modeling-deep-dive/creating-migration-files-for-database-management-with-prisma/solution@0:00, data-modeling-deep-dive/creating-migration-files-for-database-management-with-prisma/solution@0:56, data-modeling-deep-dive/creating-migration-files-for-database-management-with-prisma/solution@1:35, data-modeling-deep-dive/creating-migration-files-for-database-management-with-prisma/solution@3:09, data-modeling-deep-dive/creating-migration-files-for-database-management-with-prisma/solution@3:47, data-modeling-deep-dive/creating-migration-files-for-database-management-with-prisma/solution@4:25, data-modeling-deep-dive/creating-migration-files-for-database-management-with-prisma/solution@5:02]

```text
title "From schema.prisma to a database: db push while experimenting, migrate when committing"
dir DOWN
# yellow = the schema and the decision, green = database and files on disk, purple = the deploy step, red = what push cannot do
schema[prisma/schema.prisma\n(npx prisma init --url file:./data.db)\nDATABASE_URL read from .env] :yellow,bold
mode{Experimenting, or ready\nto commit to the change?} :yellow
group exp "Experimenting" {
  push[npx prisma db push\nmakes data.db match the schema,\nregenerates the Prisma client]
  nohist[No SQL file saved to disk:\nnothing to commit or track]
  inspect[npx prisma studio to inspect\nsqlite3 prisma/data.db .dump\nto read the generated SQL] :green
  pushfail[Breaking change on existing rows\n(name required, username unique):\nnot a push, write a migration] :red
}
group mig "Committing to the change" {
  mdev[npx prisma migrate dev, name it\n(init first; it asks to delete\nthe dev data: yes, seed regenerates it)]
  files[prisma/migrations/timestamp_init/\nmigration.sql + migration_lock.toml\n(the lock guards the provider)] :green
  edit[Hand-edit the SQL to backfill\n(Kent's role column: add nullable,\nset values, then require)]
  commit[Commit the migrations folder]
  deploy[npx prisma migrate deploy\nright before the server starts] :purple
  track[A small migrations table in the DB\nrecords what ran; unapplied files\nreplay in timestamp order] :green
}
schema -> mode
mode -> push : experiment
mode -> mdev : commit
push -> nohist
push -> inspect
push --> pushfail : existing rows
push -.-> mdev : ready: migrate dev
mdev -> files -> commit -> deploy -> track
files -.-> edit : if breaking
edit -> commit
```
