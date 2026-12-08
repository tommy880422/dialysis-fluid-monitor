---
name: kcd-data-modeling-prisma
description: 'Data modeling with Prisma and SQLite from Kent C. Dodds Epic Web (Data Modeling Deep Dive, Full Stack Vol 1; Prisma 5, SQLite, Remix v2 loaders and actions, Zod, faker, enforce-unique). Use when writing or reviewing a Prisma schema, relations and cascades, migrations, seed scripts, the Prisma client singleton, select queries, nested writes, transactions, raw SQL with $queryRaw, or indexes. Triggers include "Unique constraint failed" while seeding, "migrate dev will reset the database", migration drift between schema and SQL, "Property Notes does not exist", too many connections after hot reload, half of an update saved before an error, "noteId possibly undefined inside $transaction", edited image still shows the old one, "Ambiguous column name id", "error parsing the results" from a raw query, user search takes seconds, EXPLAIN says SCAN or USE TEMP B-TREE, N+1 queries in a loader.'
---

# kcd-data-modeling-prisma

Rules from Kent C. Dodds' Epic Web workshop Data Modeling Deep Dive (Prisma 5 + SQLite in the
Epic Notes app, Remix v2), restated for use while coding. Rule ids match
the rules index of the harvest project (not bundled);
every rule there has a Why and a citation into the harvest-project KB (not bundled). Load a reference file only when the task
touches that area. Conform/Zod form parsing belongs to `kcd-web-forms`; loaders, actions and
resource routes to `kcd-remix-foundations`; password and session tables to `kcd-web-auth-sessions`;
per-worker test databases to `kcd-testing`. Two APIs are version-sensitive: `createMany` on SQLite
needs Prisma 5.12+, `$queryRawTyped` needs Prisma 5.19+ (data-22, data-38). No Kent-vs-Josh
section: the JWC skills do not cover databases.

## Always-on rules

- data-2 `id String @id @default(cuid())` on every model; reject integer ids an assistant suggests.
- data-3 `createdAt @default(now())` and `updatedAt @updatedAt` on user-managed models.
- data-4 `@unique` on email and username; `?` only on genuinely optional fields.
- data-7 Foreign key on the owned model, navigation array on the owner; both sides declared.
- data-8 `onDelete: Cascade, onUpdate: Cascade` on relations to owned data.
- data-12 No polymorphic base tables; duplicate near-identical models (`UserImage`, `NoteImage`).
- data-14 `db push` to experiment, `migrate dev` to commit, `migrate deploy` before the server starts.
- data-20 Seeds delete first, recreate everything, fix ids only for the known user.
- data-25 One Prisma client via `singleton`, `$connect()` inside, restart after editing the callback.
- data-27 Always `select` (also on writes, often just `id`); never `include` or select everything.
- data-28 `findUnique` on unique fields, 404 via `invariantResponse` on `null`.
- data-33 Multi-step writes in `$transaction(async $prisma => ...)`, every call on `$prisma`.
- data-35 `$queryRaw` only when the client cannot express it, always a tagged template.
- data-38 Zod `safeParse` on raw rows (or `$queryRawTyped` on Prisma 5.19+).
- data-39 `@@index` on every non-unique foreign key.

## Rules index

Schema and setup (`references/schema-and-relationships.md`)
- data-1 `prisma init --url file:./data.db`, `db push`, `studio`; `.env` out of git.
- data-2 `cuid()` string ids; `uuid()` acceptable, integers not.
- data-3 `createdAt` / `updatedAt` timestamps.
- data-4 Constraints in the schema (`@unique`, nullable only when optional).
- data-5 Read every assistant or editor schema edit (integer ids, stray `@unique`, `Notes` vs `notes`).
- data-6 Design for change, not prediction; `.dump` to see the SQL.

Relationships (`references/schema-and-relationships.md`)
- data-7 One-to-many: `ownerId` + `@relation` on the owned side, `notes Note[]` on the owner.
- data-8 Cascade for owned data; `SetNull`/`Restrict` when data outlives its owner.
- data-9 One-to-one = `@unique` foreign key + optional owner-side property.
- data-10 Separate one-to-one model for sensitive or all-or-none fields.
- data-11 Many-to-many with two array fields; explicit join model only for link data.
- data-12 Duplicate models instead of a polymorphic `File` table.
- data-13 Small files as `Bytes` + `contentType` + `altText`; object storage later.

Migrations (`references/migrations.md`)
- data-14 push / migrate dev / migrate deploy; push-only indexes never reach production.
- data-15 First migration `init`; commit `prisma/migrations/` with `migration_lock.toml`.
- data-16 Required or unique over existing rows = data migration with backfill.
- data-17 Hand-edited SQL must match `schema.prisma`.
- data-18 Widen then narrow for zero-downtime changes.

Seeding and generated data (`references/seeding.md`)
- data-19 `prisma.seed` in `package.json`; `npx prisma db seed`; runs after `migrate reset`.
- data-20 Idempotent seed: `deleteMany` root, recreate, fixed ids for Kody only.
- data-21 Production reference data via `migration.sql` or a reviewed dump.
- data-22 Nested `create` for related records; `createMany` on SQLite needs Prisma 5.12+.
- data-23 faker helpers, `Array.from` with random counts, `Promise.all`.
- data-24 `enforce-unique` for unique fields; sanitise to validation; catch per-record errors; keep `@unique`, fix collisions in the generator, never drop the constraint.

Client and queries (`references/client-and-queries.md`)
- data-25 `singleton` client, `$connect()`, restart after callback edits.
- data-26 Query event log with a slow threshold (about 15-25 ms in production).
- data-27 `select` always, `include` never.
- data-28 `findUnique` + `invariantResponse` 404; return the row.
- data-29 Nested `select` for relations in one query; follow TS errors after reshaping.

Mutations and transactions (`references/mutations-and-transactions.md`)
- data-30 Matching write per SQL verb; no `upsertMany` on SQLite; reseed after experiments.
- data-31 Transform the submission, then update parent, `deleteMany notIn`, update, create.
- data-32 New image id when the blob changes; keep `Cache-Control: immutable`.
- data-33 Callback `$transaction` with `$prisma`; narrow into consts before the callback.
- data-34 One nested `update` for related writes; explicit transaction for unrelated ones; read the query log.

Raw SQL (`references/raw-sql.md`)
- data-35 `$queryRaw` tagged template only when needed; `like` value built first; `term ?? ''`.
- data-36 Needed columns, `LIMIT`, `LEFT JOIN`, qualified and aliased columns.
- data-37 Correlated subquery in `ORDER BY`; test SQL alone; review AI SQL in small pieces.
- data-38 Zod `safeParse`, log + generic 400; production cast only if measured; `$queryRawTyped` 5.19+.

Indexes and query plans (`references/indexes-and-query-plans.md`)
- data-39 `@@index` on non-unique foreign keys, none on unique fields.
- data-40 Composite index, `WHERE` column first, `ORDER BY` column second.
- data-41 `EXPLAIN QUERY PLAN`, measure before and after, index before cache, trust measurements.

## Debug recipes

- "Property `Notes` does not exist" or the client has the wrong relation name: data-5.
- Relation field underlined red in the schema: the other side is missing, data-7, data-9.
- Only one image per note possible: a stray `@unique` on the foreign key, data-5, data-9.
- Prisma Studio does not show the new model or seeded rows: restart or refresh Studio, data-1, data-19.
- "migrate dev will reset the database": accept on dev data only, data-15; on existing rows write a backfill, data-16.
- `db push` fails after making a field required or unique: data-16.
- "Cannot switch provider" or a migration folder nobody committed: data-15.
- Database, schema and client disagree after editing a migration: data-17.
- Deploy breaks because the app does not match the data: data-18, data-14.
- "Unique constraint failed on username" while seeding: data-24. Username too long or invalid: data-24.
- Seed script fails with "no note found" or leaves leftovers: data-20.
- Seed crashes after minutes: catch per-record errors, data-24; `createMany` unsupported, data-22.
- Too many connections, app crashes after many edits: data-25. Client config change has no effect: data-25.
- First request slow: `$connect()`, data-25. Which query is slow: data-26.
- Loader returns fields the page never uses, or a new column leaks: data-27.
- "Property `notes` does not exist on loader data" after nesting: it moved under `owner`, data-29.
- Two queries for owner and notes (N+1 shape): data-29.
- Half of the note update saved, then an error: data-33, data-34.
- "`noteId` is possibly undefined" inside `$transaction`: data-33.
- Alt text updates but the old image still shows: data-32.
- Changed images not deleted on edit: `deleteMany` with `notIn`, data-31.
- `data.users` is `unknown` after `$queryRaw`: data-38. "There was an error parsing the results": column renamed, data-38.
- Empty search returns no users: null term became `'%null%'`, data-35.
- "Ambiguous column name id" after a join: data-36. Users without an image vanish: `LEFT JOIN`, data-36.
- Need users ordered by their newest note: data-37.
- User search takes seconds with real data volume: data-40, then data-41.
- `EXPLAIN` still says `SCAN` after adding an index: schema not applied, data-14, data-41.
- `USE TEMP B-TREE FOR ORDER BY` in the plan: data-40.
- Index works locally but not in production: it was pushed, not migrated, data-14.

## References (read on demand)

- `references/schema-and-relationships.md`: data-1 to data-13, setup, ids, constraints, relations, images.
- `references/migrations.md`: data-14 to data-18, push vs migrate, data migrations, widen then narrow.
- `references/seeding.md`: data-19 to data-24, seed config, idempotency, faker, enforce-unique.
- `references/client-and-queries.md`: data-25 to data-29, singleton, logging, select, findUnique.
- `references/mutations-and-transactions.md`: data-30 to data-34, writes, cache busting, transactions.
- `references/raw-sql.md`: data-35 to data-38, `$queryRaw`, joins, subqueries, Zod validation.
- `references/indexes-and-query-plans.md`: data-39 to data-41, foreign-key and composite indexes, EXPLAIN.
- `references/diagrams/`: 7 concept diagrams, one file per diagram id (prisma-mutations-raw-sql-and-query-optimization: prisma-note-update-transaction, prisma-query-plan-index; prisma-schema-relationships-and-migrations: prisma-epic-notes-models, prisma-push-vs-migrate-workflow, prisma-widen-then-narrow; seeding-and-querying-data: prisma-client-singleton-hot-reload, prisma-seed-script-flow) with captions, citations and text sources.

Full notes with exercises (sibling skill `kcd-course-notes`, installed next to this one): `kcd-course-notes/topics/prisma-schema-relationships-and-migrations.md`,
`seeding-and-querying-data.md`, `prisma-mutations-raw-sql-and-query-optimization.md`.
