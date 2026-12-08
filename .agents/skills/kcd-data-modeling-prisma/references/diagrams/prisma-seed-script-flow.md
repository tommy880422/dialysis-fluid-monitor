# What npx prisma db seed runs: prisma/seed.ts from wipe to Kody

<!-- generated for kcd-data-modeling-prisma from the diagram sources; do not edit by hand -->

Diagram `prisma-seed-script-flow` (flow, excalidraw), topic `seeding-and-querying-data`, section "Rules of thumb". Topic note: `kcd-course-notes/topics/seeding-and-querying-data.md`. Below: the caption with lesson citations and the text source (render it with diagram-axi if you want the picture).

The script is idempotent because it starts with one `await prisma.user.deleteMany()`: the `onDelete: Cascade` relations take the notes, the note images and the user images with the users, so every run rebuilds the whole graph from nothing, and Kody is created last with a hard-coded note id (`d27a197e`) so the note you are working on keeps its url after each reseed, while the five generated users get faker data, usernames made unique by `UniqueEnforcer` and cut to the app's rules (`slice(0, 20)`, lower case, non `a-z0-9_` replaced by `_`), and nested `notes: { create: [...] }` / `images: { create: [...] }` built with `Array.from` so Prisma fills the foreign keys itself; a user whose create rejects is only logged (`console.error('Error creating a user:', e)`) and the loop continues instead of the whole seed failing after minutes of work. Everything is in `prisma/seed.ts` of the `05.generated/03.solution.unique` step (the `package.json` entry comes from `04.seed/01.solution.init`); the box order is the file order, the dotted `createUser()` arrow is the author's link to the spread inside `data`, the counts `1-3` are the solution code's `faker.number.int({ min: 1, max: 3 })` (Kent says "zero to three" in the video), and `name` in the enforcer box stands for `faker.internet.userName({ firstName, lastName })`. [src: data-modeling-deep-dive/one-to-many-relationships#exercises02relationships01solutionone-to-manyprismaschemaprisma, data-modeling-deep-dive/intro-to-seeding-data#seeding-sqlite-data-in-development, data-modeling-deep-dive/intro-to-seeding-data#prisma-seed, data-modeling-deep-dive/intro-to-seeding-data@0:19, data-modeling-deep-dive/intro-to-seeding-data@0:55, data-modeling-deep-dive/configuring-prisma-for-seed-script-execution#init-seed-script, data-modeling-deep-dive/configuring-prisma-for-seed-script-execution#exercises04seed01solutioninitpackagejson, data-modeling-deep-dive/configuring-prisma-for-seed-script-execution/solution@0:31, data-modeling-deep-dive/configuring-prisma-for-seed-script-execution/solution@0:47, data-modeling-deep-dive/configuring-prisma-for-seed-script-execution/solution@1:45, data-modeling-deep-dive/configuring-prisma-for-seed-script-execution/solution@2:34, data-modeling-deep-dive/configuring-prisma-for-seed-script-execution/solution@3:10, data-modeling-deep-dive/optimizing-queries-with-nested-mutations-in-prisma#nested-writes, data-modeling-deep-dive/optimizing-queries-with-nested-mutations-in-prisma@0:15, data-modeling-deep-dive/optimizing-queries-with-nested-mutations-in-prisma/solution@0:00, data-modeling-deep-dive/dynamically-generating-data#dynamic-data, data-modeling-deep-dive/dynamically-generating-data@0:36, data-modeling-deep-dive/dynamically-generating-data@1:10, data-modeling-deep-dive/dynamically-generating-data/solution@0:00, data-modeling-deep-dive/dynamically-generating-data/solution@1:01, data-modeling-deep-dive/dynamically-generating-data/solution@1:38, data-modeling-deep-dive/dynamically-generating-data/solution@2:51, data-modeling-deep-dive/dynamically-generating-data/solution@3:50, data-modeling-deep-dive/creating-unique-user-data-with-enforce-unique-library#unique-constraints, data-modeling-deep-dive/creating-unique-user-data-with-enforce-unique-library#exercises05generated03solutionuniqueprismaseedts, data-modeling-deep-dive/creating-unique-user-data-with-enforce-unique-library/solution@0:00, data-modeling-deep-dive/creating-unique-user-data-with-enforce-unique-library/solution@0:36, data-modeling-deep-dive/creating-unique-user-data-with-enforce-unique-library/solution@1:13, data-modeling-deep-dive/creating-unique-user-data-with-enforce-unique-library/solution@2:08, data-modeling-deep-dive/creating-unique-user-data-with-enforce-unique-library/solution@2:45, data-modeling-deep-dive/creating-unique-user-data-with-enforce-unique-library/solution@3:19, data-modeling-deep-dive/creating-unique-user-data-with-enforce-unique-library/solution@4:13]

```text
title "What npx prisma db seed runs: prisma/seed.ts from wipe to Kody"
dir DOWN
# purple = the Prisma CLI, green = config, fixture files and database rows, yellow = your seed script running, red = the per-user failure path
cli[npx prisma db seed\n(also after npx prisma migrate reset)] :purple
cfg[(package.json "prisma" section:\n"seed": "npx tsx prisma/seed.ts")] :green
files[(tests/fixtures/images/\nnotes/0-9.png, user/0-9.jpg,\nkody-notes/*.png)] :green
db[(SQLite data.db: deleting users\ncascades to their notes, note images\nand user images)] :green
group seed "prisma/seed.ts (05.generated/03.solution.unique): async function seed()" :yellow {
  wipe[await prisma.user.deleteMany()] :yellow,bold
  fixtures[Read the fixtures once with img():\nnoteImages (10 png), userImages (10 jpg)] :yellow
  group body "for (let index = 0; index < totalUsers; index++), totalUsers = 5" :yellow {
    user[createUser(): uniqueUsernameEnforcer\n.enforce(alphanumeric(2) + '_' + name)\n.slice(0, 20).toLowerCase()\n.replace(non a-z0-9_ with '_')] :yellow
    create[await prisma.user.create, nested:\n...createUser(), image: userImages\nat index % 10, notes: 1-3 per user,\nimages: 1-3 random noteImages each] :yellow
    fail[.catch: console.error(\n'Error creating a user:', e)\nreturn null; the loop goes on] :red
  }
  kody[Last: prisma.user.create for Kody\nusername 'kody', image kodyUser,\nnote id 'd27a197e', two koala images] :yellow,bold
  done[.finally: await prisma.$disconnect()] :yellow
}
cli -> cfg : reads
cfg -> wipe : runs
wipe -> db : cascade
wipe -> fixtures
files -> fixtures : readFile
fixtures -> create : each user
user -.-> create : spreads into data
create -> fail : rejected
create -> kody : after 5 users
kody -> done
```
