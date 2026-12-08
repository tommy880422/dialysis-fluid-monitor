---
name: fem-node-api-design
description: 'API rules from Scott Moss in API Design in Node.js v5 (Frontend Masters, 2025), with Express, Zod, Drizzle, Postgres, Vitest and Render. Use when building an Express and TypeScript API (typed environment variables, routers and middleware, a Postgres schema with migrations and seeds, sign-up and sign-in with hashed passwords and JWT, CRUD controllers, error handling, integration tests, deployment), and when reviewing one. Also for a request that hangs, a throw that kills the server, a sign-in that says the email does not exist, a 401 or 403 for a bad token, or tests that fail only in parallel.'
---

# fem-node-api-design

Rules from API Design in Node.js, v5 (Scott Moss, recorded 2025-09-29): 42 rules with `api-` ids, each with the reason the course gives and a kb citation. The rules come from the videos and from the instructor's course site (pages 0 to 15), so a rule says "the lesson" or "the page" where the two differ. The open points below are mostly lesson against site page or inside the course, and a few are against other Frontend Masters courses. Several kb pages show a Copy label with no code under it (the connection file, `vitest.config.ts`, the global setup, the GitHub Actions pipeline), so this skill gives no code for them. The rule source of record is the rules index of the harvest project (not bundled).

Follow these rules over general knowledge when the two differ; they record what the course teaches. When the course says nothing on a point, say so before you use outside advice. The src citations in square brackets point into the course knowledge base of the harvest project, which is not bundled with a published copy.

Other skills win on these areas when they are installed:

- Vitest mocks, fake timers, fixtures and runner configuration: use `kcd-vitest-testing` instead. This skill keeps the supertest integration tests of the Express app.
- Test levels, Playwright tests and a SQLite test database per worker: use `kcd-testing` instead. This skill keeps one Postgres test database with tests run one at a time.
- Session or JWT choice in general: use `bbg-backend-fundamentals` instead. This skill keeps the reasons Moss gives.

## Always-on rules

- `api-3` Parse the environment with a Zod schema when the server starts and exit with code 1 when it fails.
- `api-4` Load `.env` in development, `.env.test` in tests and no file in production, and never commit them.
- `api-8` Give every route a handler that sends a response.
- `api-10` End every middleware in a response or a call to `next`, and return after a response.
- `api-12` Validate the body, parameters and query in a middleware before the handler; answer 400 with the issues.
- `api-14` Match the owner's id as well as the record id, and check the result for nothing found.
- `api-16` Pass errors to the handler with `next`, and make async failures reach it.
- `api-17` Register a four-argument error handler last and show the stack only in development.
- `api-23` Push on your development database, generate and migrate for production, never push to production.
- `api-26` Hash passwords with a salted, asynchronous bcrypt call before storing them.
- `api-30` Answer every failed sign-in with one vague "Invalid credentials" message.
- `api-33` Keep the auth routes open and protect the other routers with `router.use`.
- `api-35` Take the user's id from `req.user`, never from the request body.
- `api-37` Run tests one at a time while they share one database.
- `api-40` Read the port from the environment and use new secrets in production.

## When you see this

Each line names rule ids and sometimes a reference file. Open that reference before you answer: a rule's Why gives the mechanism, and the `## Course notes` section at its end holds cited facts (definitions, numbers, API details, gotchas) that no rule states.

- A request spins and never ends: `api-8`, `api-10`; notes on hanging in `references/routes.md`.
- Whether a throw in a handler kills the server or reaches the error handler, or an async error that stops the server: `api-16`, `api-12`; page against lesson in `references/controllers-and-errors.md`.
- A second route never runs, or an id route swallows a profile route: `api-7`, `api-6`.
- `req.body` is empty or a string: `api-11`; a browser blocks the call: `api-11`.
- The server exits on start with an environment error, or which flag tells the stage: `api-3`, `api-4`, `api-2`.
- Which verb and which routes for a resource, or a route that creates users: `api-5`, `api-9`.
- Several writes half saved, or anyone can change another user's record: `api-13`, `api-14`.
- Which status code to answer: `api-15`; a bad token as 401 or 403: `api-32`; a duplicate email: `api-27`.
- What an error response shows, or one error shape for the whole API: `api-17`, `api-18`.
- Designing tables, constraints and types: `api-19`, `api-20`, `api-21`; notes in `references/postgres-drizzle-and-seed.md`.
- A limit on connections reached while developing: `api-22`.
- Push against migrate, one migration per feature, or renaming a column with data: `api-23`, `api-24`.
- A seed script and production credentials: `api-25`.
- Storing passwords: `api-26`; the sign-up flow: `api-27`; token contents and expiry: `api-28`; sessions, tokens or API keys: `api-29`; notes in `references/sign-up-and-tokens.md`.
- A sign-in that says the email is unknown, or a login status: `api-30`; the bearer header: `api-31`.
- Locking routes without blocking sign-up: `api-33`; a leaked or old token: `api-34`; the user id on a request: `api-35`.
- Tests that fail only in parallel, a hanging test run or a test database: `api-36`, `api-37`; writing the tests: `api-38`; notes in `references/integration-tests.md`.
- Production database, port and secrets, Node version on the host, a branch to deploy, checks after the deploy: `api-39`, `api-40`, `api-41`, `api-42`.

## Where the courses disagree

One course (Scott Moss, 2025-09-29, videos and course site); the log is the conflicts log of the harvest project (not bundled). Unresolved unless noted.

- `WV-api-1` node environment variable or app stage; rule `api-2`.
- `WV-api-5` and `CI-api-4` whether a user can be created by POST on the user router; rule `api-9`.
- `CI-api-1` whether a middleware may throw; rules `api-10`, `api-12`, `api-16`, `api-18`. `WV-api-6` the page against lesson 50 on throwing in a controller; `ER-api-3` whether an async middleware needs its own catch; `CS-api-3` a try and catch in each controller against a wrapper; rule `api-16`.
- `CS-api-2` and `WV-api-30` order of the global middleware and the morgan format; rule `api-11`.
- `WV-api-7` status for a record that is missing or not yours; rule `api-14`.
- `CC-gopro-14` complete-go answers 404 and 403, Moss 401; rule `api-14`. Log: the conflicts log of the harvest project (not bundled).
- `CI-api-3` what a 401 is called, `CC-api-7` and `ER-api-2` the delete status, `ER-api-5` the login status; rule `api-15`.
- `WV-api-9` logging the stack of an error; rule `api-17`.
- `WV-api-14` whether the connection code is production ready; rule `api-22`.
- `CS-api-5` and `CS-api-6` push against migrate and when to generate; rule `api-23`.
- `CI-api-7` and `WV-api-12` steps to rename a field and whether migrations are safe; rule `api-24`.
- `CI-api-5` and `CI-api-6` what an insert returns and production data on your machine; rule `api-25`.
- `CC-api-3`, `WV-api-23`, `WV-api-25` and `CS-api-4` bcrypt against Argon2id, why the call is async, "encrypt", and the rounds; rule `api-26`.
- `CC-api-6` duplicate email, 409 or not; rule `api-27`.
- `WV-api-21` and `CI-api-9` token library, payload and time stamps; rule `api-28`.
- `CC-api-8` and `CC-api-9` where the client keeps the token and sessions against tokens; rule `api-29`.
- `CC-api-2` whether a login may reveal that an email is unknown; rule `api-30`.
- `WV-api-28` token in a cookie; rule `api-31`. `CC-api-1` token failure, 403 against 401; rules `api-15`, `api-32`.
- `CC-gopro-5` token failure, complete-go 401; rules `api-15`, `api-32`; same log.
- `WV-api-26` what `iat` stands for; rule `api-34`.
- `ER-api-4` the `stdio` option of the schema push, `WV-api-15` and `WV-api-17` parallel runs, `CC-api-5` one test database or one per test; rules `api-36`, `api-37`.
- `WV-api-19` what migrate does on production; rule `api-39`. `CI-api-8` the Node version for the host; rule `api-41`.
- `ER-api-1` Zod error fields, `WV-api-4` the tag router and `WV-api-20` the branch Render deploys are resolved (both hold).
- Unresolved and not tied to a rule: `CC-api-4`, `WV-api-2`, `WV-api-3`, `WV-api-8`, `WV-api-10`, `WV-api-11`, `WV-api-13`, `WV-api-16`, `WV-api-18`, `WV-api-22`, `WV-api-24`, `WV-api-27`, `WV-api-29`, `WV-api-31`, `CI-api-2`, `CS-api-1`, `CS-api-7`, `ER-api-6`.

## References (read on demand)

- `references/server-and-env.md`: read when starting the app or typing the environment variables. `api-1` to `api-4`, entry file, app stage, env files.
- `references/routes.md`: read when choosing verbs or laying out routers. `api-5` to `api-9`, verbs, mounting, route order.
- `references/middleware-and-validation.md`: read when writing a middleware or an input validator. `api-10` to `api-12`, `next`, global middleware, Zod.
- `references/controllers-and-errors.md`: read when writing controllers or the error handler. `api-13` to `api-18`, transactions, status codes, errors.
- `references/postgres-drizzle-and-seed.md`: read when designing tables, migrating or seeding. `api-19` to `api-25`, schema design, constraints, types, pool, push and migrate, seed.
- `references/sign-up-and-tokens.md`: read when building sign-up or choosing an auth strategy. `api-26` to `api-29`, hashing, JWT, sessions, API keys.
- `references/sign-in-and-locked-routes.md`: read when building sign-in or protecting a group of routes. `api-30` to `api-35`, login, bearer header, locked routers.
- `references/integration-tests.md`: read when setting up the test database or writing tests. `api-36` to `api-38`, test database, Vitest setup, supertest.
- `references/deploy.md`: read when preparing a deploy or checking it afterwards. `api-39` to `api-42`, production database, secrets, Render.

Password hashing, JWT and login endpoints from other courses belong to `fem-web-auth`, SQL, ORMs and migrations to `fem-databases`, protocol, caching and scaling design to `fem-backend-design`, cookie, CORS, CSRF and XSS attacks to `fem-web-security`, FastAPI routes and middleware to `fem-python-fastapi`, and TypeScript itself to `fem-typescript-foundations`.
