# Migrations (kcd-data-modeling-prisma)

Rules data-14 to data-18. Sources: workshop `data-modeling-deep-dive` (harvest-project KB, not bundled) section 3 (Data
Migrations) plus the index lessons of section 9. Note:
`kcd-course-notes/topics/prisma-schema-relationships-and-migrations.md`.

## Mental model

- `db push` makes the database match the schema with no history; `migrate dev` writes a timestamped
  `prisma/migrations/<ts>_<name>/migration.sql` that `migrate deploy` replays in order on every
  environment, tracked in a `_prisma_migrations` table. [src: data-modeling-deep-dive/intro-to-data-migrations@0:00, data-modeling-deep-dive/creating-migration-files-for-database-management-with-prisma/solution@3:47]
- A breaking change is one that existing rows would violate (new required or unique column); the
  migration must move data, not only shape. Kent's example is the `role` column on kentcdodds.com.
  [src: data-modeling-deep-dive/intro-to-data-migrations#instructions, data-modeling-deep-dive/intro-to-data-migrations@2:10]

## Rules

- data-14 `npx prisma db push` while experimenting, `npx prisma migrate dev` when committing,
  `npx prisma migrate deploy` right before the server starts. An index added with push only is
  not in any migration file, so production never gets it. [src: data-modeling-deep-dive/intro-to-data-migrations@4:47, data-modeling-deep-dive/creating-migration-files-for-database-management-with-prisma/solution@5:02, data-modeling-deep-dive/optimizing-user-search-query-performance-with-indexing/solution@13:18]
- data-15 First migration `init`; the reset prompt drops data, so accept it only on dev data; commit
  the folder with `migration_lock.toml`, which guards the provider (SQLite to Postgres needs real
  work). [src: data-modeling-deep-dive/creating-migration-files-for-database-management-with-prisma/solution@0:19, data-modeling-deep-dive/creating-migration-files-for-database-management-with-prisma/solution@0:00, data-modeling-deep-dive/creating-migration-files-for-database-management-with-prisma/solution@1:35, data-modeling-deep-dive/creating-migration-files-for-database-management-with-prisma/solution@1:56]
- data-16 Required or unique over existing rows: add nullable, backfill in the SQL, then require.
  [src: data-modeling-deep-dive/intro-to-data-migrations@2:10, data-modeling-deep-dive/intro-to-data-migrations@0:37]
- data-17 Hand-edited SQL must match `schema.prisma`; a rename done only in SQL leaves the client
  out of sync. [src: data-modeling-deep-dive/creating-migration-files-for-database-management-with-prisma/solution@0:56, data-modeling-deep-dive/creating-migration-files-for-database-management-with-prisma/solution@4:25]
- data-18 Widen then narrow: (1) app reads old or new, (2) database widens and app writes both,
  (3) app narrows to the new fields, (4) database narrows. Then running `migrate deploy` on every
  deploy is routine. [src: data-modeling-deep-dive/intro-to-data-migrations@2:49, data-modeling-deep-dive/intro-to-data-migrations@4:08, data-modeling-deep-dive/creating-migration-files-for-database-management-with-prisma#solution]

```sh
# data-14, data-15
npx prisma db push                    # local experiment, no history
npx prisma migrate dev --name init    # first committed change; later: --name add-note-index
npx prisma migrate deploy             # in the deploy script, before `node server.js`
```

```sql
-- data-16: backfill pattern inside the generated migration.sql
ALTER TABLE "User" ADD COLUMN "role" TEXT;
UPDATE "User" SET "role" = 'member' WHERE "role" IS NULL;
-- then a second migration (or edited SQL) that makes the column NOT NULL
```

## Gotchas

- "migrate dev will delete data" after a `db push` session: the push left no history; fine on seed
  data, never on production. [src: data-modeling-deep-dive/creating-migration-files-for-database-management-with-prisma/solution@0:00, data-modeling-deep-dive/optimizing-user-search-query-performance-with-indexing/solution@13:18]
- "Cannot switch provider": `migration_lock.toml`. [src: data-modeling-deep-dive/creating-migration-files-for-database-management-with-prisma/solution@1:56]
- `db push` fails or wants a reset after making a field required or unique: breaking change,
  data-16. [src: data-modeling-deep-dive/intro-to-data-migrations@0:37]
- Database out of sync with the client: migration SQL diverged from the schema, data-17.
  [src: data-modeling-deep-dive/creating-migration-files-for-database-management-with-prisma/solution@4:25]
- Production reference data (roles, cities) also goes through `migration.sql` or a reviewed dump;
  see data-21 in `references/seeding.md`.
