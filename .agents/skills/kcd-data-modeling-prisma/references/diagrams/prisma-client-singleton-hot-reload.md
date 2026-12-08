# One Prisma client per dev server: why db.server.ts wraps it in singleton()

<!-- generated for kcd-data-modeling-prisma from the diagram sources; do not edit by hand -->

Diagram `prisma-client-singleton-hot-reload` (comparison, excalidraw), topic `seeding-and-querying-data`, section "Mental model". Topic note: `kcd-course-notes/topics/seeding-and-querying-data.md`. Below: the caption with lesson citations and the text source (render it with diagram-axi if you want the picture).

The problem is not Prisma but hot module replacement: the dev server swaps the changed module instead of restarting, so a module-level `new PrismaClient()` runs again on every save while the previous client (and its connection) is still in memory, and the connections pile up until you get an error; in production a module is evaluated once, so it never shows there. `singleton('prisma', () => ...)` in `exercises/06.querying/01.solution.client/app/utils/db.server.ts` (helper in `app/utils/singleton.server.ts`, the type-safe form of the `if (!global.prisma) global.prisma = new PrismaClient()` sketch) calls the callback only when nothing is stored on the global object yet, so the client that configures query logging as an event, logs `e.duration` and `e.query` above `logThreshold` in `client.$on('query', ...)` and connects eagerly with `client.$connect()` (Prisma connects lazily by default, and the first request should not pay for it) is created once; every later evaluation gets the stored client back. The price Kent names twice: because the callback is skipped, an edit inside it (he changes the logger) has no effect until you stop and start the server. The diamond is the author's rendering of the helper's check; the module-level lane follows Kent's narration of what would happen without it. [src: data-modeling-deep-dive/intro-to-querying-data#dealing-with-hmr, data-modeling-deep-dive/intro-to-querying-data#lazy-connection, data-modeling-deep-dive/intro-to-querying-data@3:04, data-modeling-deep-dive/intro-to-querying-data@3:22, data-modeling-deep-dive/intro-to-querying-data@3:42, data-modeling-deep-dive/intro-to-querying-data@4:23, data-modeling-deep-dive/intro-to-querying-data@4:42, data-modeling-deep-dive/connecting-to-a-real-database-with-prisma-and-sqlite/solution@0:00, data-modeling-deep-dive/connecting-to-a-real-database-with-prisma-and-sqlite/solution@0:37, data-modeling-deep-dive/connecting-to-a-real-database-with-prisma-and-sqlite/solution@0:55, data-modeling-deep-dive/connecting-to-a-real-database-with-prisma-and-sqlite/solution@1:14, data-modeling-deep-dive/connecting-to-a-real-database-with-prisma-and-sqlite/solution@1:32, data-modeling-deep-dive/connecting-to-a-real-database-with-prisma-and-sqlite/solution@2:31, data-modeling-deep-dive/connecting-to-a-real-database-with-prisma-and-sqlite/solution@3:08, data-modeling-deep-dive/connecting-to-a-real-database-with-prisma-and-sqlite/solution@3:48, data-modeling-deep-dive/connecting-to-a-real-database-with-prisma-and-sqlite/solution@4:04, data-modeling-deep-dive/connecting-to-a-real-database-with-prisma-and-sqlite/solution@5:02, data-modeling-deep-dive/connecting-to-a-real-database-with-prisma-and-sqlite/solution@6:36, data-modeling-deep-dive/connecting-to-a-real-database-with-prisma-and-sqlite/solution@6:56, data-modeling-deep-dive/connecting-to-a-real-database-with-prisma-and-sqlite#exercises06querying01solutionclientapputilsdbserverts]

```text
title "One Prisma client per dev server: why db.server.ts wraps it in singleton()"
dir DOWN
# teal = the dev server's hot module replacement, yellow = your code in app/utils/db.server.ts, green = database connections, red = the failure path
edit[You save a server-side file\nwhile the dev server runs] :teal
hmr[HMR re-evaluates the module instead\nof restarting: the old module is thrown\naway but its objects stay in memory] :teal
prod[Production: a module is\nevaluated once, so this\nproblem never shows up there] :teal
group naive "Module-level client" {
  n1[export const prisma =\nnew PrismaClient()\nruns again on every evaluation] :red
  n2[A new connection per edit;\nthe previous ones are still open] :green
  n3[Connections keep adding up\nuntil you get an error\nand the app crashes] :red
}
group single "singleton('prisma', callback)" {
  s1[const prisma = singleton('prisma',\n() => { ... }) in db.server.ts\n(helper from singleton.server.ts)] :yellow,bold
  s2{Value already stored\non the global object?} :yellow
  s3[First evaluation only: run the callback\nnew PrismaClient({ log: query as an\nevent, error/info/warn to stdout })] :yellow
  s4[client.$on('query', ...) logs duration\nand query above logThreshold;\nclient.$connect() connects right away] :yellow
  s5[Keep the client on the global\nobject and return it] :green
  s6[Return the stored client:\nno new connection] :green
  s7[Edited the callback? It is not\nre-run, the stored client comes back:\nstop and start the server] :teal
}
edit -> hmr
hmr -.-> prod : dev only
hmr -> n1 : without singleton
hmr -> s1 : with singleton
n1 -> n2 -> n3
s1 -> s2
s2 -> s3 : no
s3 -> s4 -> s5
s2 -> s6 : yes
s6 -.-> s7
```
