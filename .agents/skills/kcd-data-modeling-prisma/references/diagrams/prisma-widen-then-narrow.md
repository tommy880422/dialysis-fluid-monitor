# Widen then narrow: a breaking column change without downtime

<!-- generated for kcd-data-modeling-prisma from the diagram sources; do not edit by hand -->

Diagram `prisma-widen-then-narrow` (flow, excalidraw), topic `prisma-schema-relationships-and-migrations`, section "Rules of thumb". Topic note: `kcd-course-notes/topics/prisma-schema-relationships-and-migrations.md`. Below: the caption with lesson citations and the text source (render it with diagram-axi if you want the picture).

Follow the alternation: app, database, app, database. Kent's example is turning a `name` column into `firstName` + `lastName`: first widen the app so new code reads the new fields and falls back to `name` (both new fields start optional because existing users cannot have them), then widen the database by adding the two optional columns while the app writes a submitted name to all three, then narrow the app to read only `firstName` + `lastName` once all the data has been updated, and finally narrow the database by deleting `name`. The instructions frame the same practice as "more permissive schema, deploy the app, more restrictive schema", and the dotted "then" arrows stand for that ordering, which Kent states as steps but not as separate deploys. The red box is his motivation (no downtime for a long migration, no app deployed that does not work with the data), the teal box his caveat that below that scale a single hand-edited `migration.sql` that backfills the rows is just fine; the diamond and the A/B wording are the author's framing of his "A or B, A and B, B" narration. [src: data-modeling-deep-dive/intro-to-data-migrations#zero-downtime-migrations, data-modeling-deep-dive/intro-to-data-migrations@2:10, data-modeling-deep-dive/intro-to-data-migrations@2:30, data-modeling-deep-dive/intro-to-data-migrations@2:49, data-modeling-deep-dive/intro-to-data-migrations@3:08, data-modeling-deep-dive/intro-to-data-migrations@3:28, data-modeling-deep-dive/intro-to-data-migrations@3:48, data-modeling-deep-dive/intro-to-data-migrations@4:08]

```text
title "Widen then narrow: a breaking column change without downtime"
dir DOWN
# yellow = your app code and the decision, green = the database, teal = the small-scale alternative, red = what the practice avoids
change[Breaking change: replace the name\ncolumn with firstName + lastName\n(existing users only have a name)] :yellow,bold
scale{Lots of data and a slow\nmigration, no downtime allowed?} :yellow
small[Most apps: one migration.sql that\nbackfills existing rows (set a value\nfor every user) works just fine] :teal
avoid[What the practice avoids: the site\ndown while a long migration runs, or\nan app that does not fit the data] :red
group p1 "1. Widen the app" {
  app1[App reads A or B: new code uses\nfirstName + lastName and falls back\nto name; both start out optional] :yellow
}
group p2 "2. Widen the database" {
  db2[Add firstName and lastName\nas optional columns\n(the database provides A and B)] :green
  app2[App writes both: a submitted name\ngoes to firstName, lastName\nand the old name column] :yellow
}
group p3 "3. Narrow the app" {
  app3[App reads B only: firstName +\nlastName, no more fallback to name\n(all the data has been updated)] :yellow
}
group p4 "4. Narrow the database" {
  db4[Delete the name column:\nthe database provides B only] :green
}
change -> scale
scale -> small : no
scale -> app1 : yes
scale --> avoid : what to avoid
app1 -.-> db2 : then
db2 -> app2 : writes both
app2 -.-> app3 : then
app3 -.-> db4 : then
```
