---
topic: css-grid
title: "CSS Grid: mental model, tracks, fr, alignment, areas, fluid grids, subgrid and recipes"
courses: [css-for-js]
lessons:
  - css-for-js/07-css-grid/01-introduction
  - css-for-js/07-css-grid/02-mental-model
  - css-for-js/07-css-grid/04-grid-flow
  - css-for-js/07-css-grid/05-grid-construction
  - css-for-js/07-css-grid/06-alignment
  - css-for-js/07-css-grid/07-grid-areas
  - css-for-js/07-css-grid/08-tracks-and-lines
  - css-for-js/07-css-grid/08.01-reading-flow
  - css-for-js/07-css-grid/09-fluid-grids
  - css-for-js/07-css-grid/11-grid-dividers
  - css-for-js/07-css-grid/12-grid-recipes
  - css-for-js/07-css-grid/13-two-line-centering
  - css-for-js/07-css-grid/14-sticky-grids
  - css-for-js/07-css-grid/15-full-bleed
  - css-for-js/07-css-grid/16-managing-overflow
  - css-for-js/07-css-grid/17-grid-quirks
  - css-for-js/07-css-grid/18-subgrid
  - css-for-js/07-css-grid/18.01-new-layout-possibilities
  - css-for-js/07-css-grid/18.02-subgrid-gotchas
  - css-for-js/07-css-grid/19-workshop
  - css-for-js/07-css-grid/19.01-workshop-solution
videos: [567148248, 568174590, 568629147, 568629301, 568617064, 568626959, 568639587, 569532435, 569063416, 569555200, 570895297, 572760207, 571372266, 571879216, 571879654, 571878979, 571880060, 572273953, 572733983, 572643721, 551641874, 553746354, 565080881, 569380566, 570956806, 587547245]
related: [flexbox, overflow-and-hidden-content, responsive-css-and-queries, positioned-layout]
skill: jwc-css-layout
status: draft
---

# CSS Grid: mental model, tracks, fr, alignment, areas, fluid grids, subgrid and recipes

## Mental model

- Grid slices the container's content box into rows and columns. Every
  cell in a column shares that column's width and every cell in a row shares
  its height; tracks can differ from each other but never zig-zag. The tracks
  are *invisible markers* defined only in CSS (no DOM nodes, unlike a
  table), like parking-lot lines: children pick the lines they use, can span
  several cells, can leave cells empty, and can even overlap. That is how a
  "holy grail" layout is legal. [src: css-for-js/07-css-grid/02-mental-model#rowscolumns-are-invisible-markers]
- `display: grid` switches the layout mode of the element's *children*. The
  grid container itself is still an ordinary block in Flow layout (greedy
  width, content-sized height) unless it is `inline-grid` or is itself
  a grid child. Declarations that belong to another mode (`display: inline`
  on a grid child) are ignored, and an absolutely positioned child leaves
  the grid altogether. [src: css-for-js/07-css-grid/04-grid-flow#the-main-element] [src: css-for-js/07-css-grid/04-grid-flow#the-header-element] [src: css-for-js/07-css-grid/04-grid-flow#the-button-element]
- There is no primary/cross axis as in Flexbox. Rows always stack on the
  block axis, columns sit on the inline axis; `grid-auto-flow: column`
  only means "make new columns instead of new rows". [src: css-for-js/07-css-grid/04-grid-flow#grid-auto-flow]
- Explicit vs implicit is per track, not per grid. A bare `display: grid`
  makes one implicit row per child, each child stretching to fill its
  cell; `grid-template-*` declares explicit tracks, and surplus children
  still spawn implicit tracks. [src: css-for-js/07-css-grid/04-grid-flow] [src: css-for-js/07-css-grid/05-grid-construction#out-of-bounds-items]
- Track units: px, rem and % are hard limits (a 25% column keeps shrinking
  even when its content cannot fit); `fr` and `auto` are flexible and grow to
  hold their contents. `fr` shares what remains after fixed tracks, like
  `flex-grow` without a zero basis. [src: css-for-js/07-css-grid/05-grid-construction#flexible-columns] [src: css-for-js/07-css-grid/16-managing-overflow]
- Lines are the primitive, not cells: an item spans from one line to
  another, every line has a positive and a negative index, and gaps just
  thicken the (invisible) lines. Named areas are sugar over this. [src: video:569063416@0:00] [src: video:569063416@6:09] [src: css-for-js/07-css-grid/08-tracks-and-lines]
- Two alignment families: `*-content` moves or distributes the *tracks*
  (it changes the grid's structure); `*-items` / `*-self` move the *item
  inside its cell* without changing the structure. `justify` is the
  inline/column axis, `align` is the block/row axis. [src: css-for-js/07-css-grid/06-alignment#aligning-columns] [src: video:568629301@3:50]
- Grid children differ from Flow children: their margins never collapse, and
  `z-index` works without `position` (and creates a stacking context). [src: css-for-js/07-css-grid/17-grid-quirks#margin-collapse] [src: css-for-js/07-css-grid/17-grid-quirks#z-index-works-with-grid-children]
- Subgrid is one-way data flow: tracks defined on a parent are *passed down*
  to a grid child, so nested elements can share them. Sizing cannot
  flow both ways, which explains why subgrids need their span reserved by
  hand. [src: css-for-js/07-css-grid/18-subgrid#the-fundamentals] [src: css-for-js/07-css-grid/18.02-subgrid-gotchas#reserving-space-for-the-subgrid]

## Rules of thumb

### Construction

1. For lists driven by data, declare only the columns and leave rows
   implicit; declare rows explicitly only for page-level layouts. Why:
   implicit rows grow to the tallest child per row and cope with any child
   count, whereas hard-coded row counts break (a month needing 6 rows,
   not 5). Put the cell height on the child (`height: 2rem`) when you want
   square cells. [src: css-for-js/07-css-grid/05-grid-construction#implicit-rows] [src: css-for-js/07-css-grid/05-grid-construction#explicit-rows] [src: video:568629147@1:15]
2. Use `fr` (or `auto`) for tracks that must absorb content, and px/rem/%
   only for tracks you truly want fixed. When only one track is flexible
   the number is irrelevant, so write `1fr`, not `2fr`. Why: fixed tracks
   are hard limits and make an image or long word overflow its column,
   while `fr` tracks stretch to fit. [src: css-for-js/07-css-grid/05-grid-construction#flexible-columns] [src: css-for-js/07-css-grid/07-grid-areas]
3. Use `repeat(n, size)` for runs of equal tracks and `gap` for spacing,
   with two values in row-then-column order when the gaps differ (the
   author admits to flipping them by memory). Why: `repeat` makes the
   track count readable at a glance, and `gap` spaces between tracks only,
   so there is no edge margin to cancel. [src: css-for-js/07-css-grid/05-grid-construction#the-repeat-function] [src: css-for-js/07-css-grid/05-grid-construction#gaps] [src: video:568174590@3:18]
4. A grid with `fr` rows needs a height source or the `fr` row collapses
   to zero. Fill the page with the module-1 trick (`height: 100%` on
   html/body, `min-height: 100%` on the grid) rather than `100vh`. Why:
   `fr` divides *free* space, and an auto-height container has none;
   `100vh` overflows on mobile. [src: css-for-js/07-css-grid/05-grid-construction#explicit-rows] [src: video:568174590@1:18] [src: video:569532435@2:33]
5. Size header and footer rows in `rem`, not `px`. Why: a larger user font
   size changes the line height of their text, so px rows clip or force
   scrollbars in the chrome; the big middle row can scroll instead. [src: video:569532435@1:19]
6. When the tracks are fixed-width and the grid should hug them (calendar
   cells), set `width: max-content` on the container. Why: a grid
   container is a Flow block, so it stretches past its tracks and leaves
   dead space unless you shrink it; this is a width rule, not a grid rule. [src: video:568629147@2:09]
7. Open the browser's grid inspector, with line numbers on, whenever the
   track structure is unclear (items not matching columns, a 0px row,
   mysterious overflow). Why: the structure is invisible in the DOM and the
   inspector is the only place it is drawn. Chrome's inspector struggles
   inside the course's iframes (reopen devtools, or try Firefox). [src: css-for-js/07-css-grid/04-grid-flow#inspecting-grids-in-the-devtools] [src: video:567148248@1:01] [src: video:567148248@2:05]

### Placement: areas, lines, order

8. For page layouts, draw the layout with `grid-template-areas` and assign
   every child with `grid-area`; do not leave some children to
   auto-placement. Name areas by role (`sidebar`, `ad`), not by tag. Why:
   auto-placed children go to the first free cell, so reordering the markup
   silently changes the layout; explicit areas are precise, readable and
   robust. A grid wrapper can be a plain `div` because the children carry
   the semantics. [src: css-for-js/07-css-grid/07-grid-areas] [src: video:568639587@1:44] [src: video:569532435@3:50] [src: video:569532435@0:00]
9. Place by line numbers (`grid-column: 3 / 4`, `span 2`) when items are
   dynamic or only a few items change position; use `1 / -1` to cover every
   column or row. Why: the slash is a delimiter, not division; the
   negative index always means "last line", so the span survives adding
   tracks, whereas `1 / 5` does not. [src: css-for-js/07-css-grid/08-tracks-and-lines#spanning-multiple-lines] [src: video:569063416@1:15] [src: video:569063416@3:49] [src: css-for-js/07-css-grid/15-full-bleed#full-bleed-children]
10. Use `grid-auto-flow: row dense` only when source order is irrelevant.
    Why: a span-2 item that lands in the last column jumps to the next row
    and leaves a hole; `dense` back-fills the hole by pulling later items
    forward, which scrambles the visual order (see rule 11). [src: css-for-js/07-css-grid/08-tracks-and-lines#spanning-multiple-lines]
11. Keep DOM order equal to visual order; if responsive areas or `dense`
    make that impossible, add `reading-flow: grid-rows` to the container as a
    progressive enhancement. Why: tab order and screen-reader order follow the
    DOM, so focus hopping around the screen disorients keyboard users.
    `reading-flow` is Chrome/Edge/Opera only as of December 2025. [src: css-for-js/07-css-grid/08.01-reading-flow]

### Alignment

12. Decide first whether you are moving the *columns/rows* or the *items in
    their cells*. Use `justify-content` / `align-content` for the first
    (center, space-*; the cards stay symmetrical) and `justify-items` /
    `align-items` (or `*-self` on one child) for the second (the items
    become asymmetrical). Why: tracks must stay uniform across a grid, so
    only the item properties can make one item differ from another.
    `*-content` also needs spare room: explicit widths, or a fixed height
    for `align-content`; with auto tracks the column shrinks to the widest
    child. [src: css-for-js/07-css-grid/06-alignment#aligning-columns] [src: css-for-js/07-css-grid/06-alignment#aligning-rows] [src: video:568629301@1:16] [src: video:568629301@3:50]
13. To center one thing both ways use `display: grid; place-content: center`.
    Why: `place-content` is the shorthand for the two content properties; it
    is two declarations and keeps the element in flow. [src: css-for-js/07-css-grid/13-two-line-centering]
14. Stop children stretching with `align-items: start` (cards that should
    hug their own content) or `align-self: start` on one child. Why: grid
    stretches every child to the full cell by default, which matters
    when the child's own height is meaningful: line-clamped text, sticky
    sidebars, differently tall cards. [src: video:568629301@2:32] [src: video:571879216@4:17] [src: css-for-js/07-css-grid/19.01-workshop-solution#text-truncation]
15. Build staircases and split-block illusions with a few `justify-self`
    values or `nth-of-type(odd|even)` selectors; combine `align-content:
    center` with a small `gap` so the rows bunch up instead of stretching.
    Why: you vary the item inside a uniform cell instead of inventing extra
    columns, which keeps sizing flexible if the ratios change. [src: css-for-js/07-css-grid/06-alignment#diagonals] [src: css-for-js/07-css-grid/06-alignment#broken-rectangles] [src: video:568617064@1:16] [src: video:568626959@2:27] [src: video:568626959@3:29]
16. Use Flexbox *inside* a grid cell to align a single child on one axis,
    and use a `1fr auto 1fr` track set to truly center a middle item
    between unequal neighbours. Why: the cell is placed by Grid but its
    contents are a separate layout mode (a logo bottom-right needs one
    dimension, not two); `auto` in the middle with equal `1fr` sides forces
    the middle item to the page centre, which `justify-content: center` on
    a flex row does not guarantee. [src: video:568174590@3:18] [src: video:571372266@2:09] [src: video:571372266@3:27] [src: video:571372266@4:44]

### Fluid grids and overflow

17. Write the "World Famous" snippet from its parts, and always clamp the
    minimum: `repeat(auto-fill, minmax(min(Xpx, 100%), 1fr))`, with the
    minimum in a custom property. Why: `auto-fill` creates as many tracks
    as fit at the minimum, `minmax(min, 1fr)` lets them stretch to use the
    leftover, and `min(X, 100%)` collapses to one column on screens narrower
    than X instead of overflowing. `1fr` must be the maximum, never the
    minimum (`minmax(1fr, 250px)` is invalid). [src: css-for-js/07-css-grid/09-fluid-grids#clamping-with-minmax] [src: css-for-js/07-css-grid/09-fluid-grids#putting-them-together] [src: css-for-js/07-css-grid/09-fluid-grids#the-fluid-approach] [src: video:569555200@1:48] [src: video:569555200@5:36]
18. Default to `auto-fill`; use `auto-fit` when few items should stretch to
    fill the row (a footer of link columns). Why: with `auto-fill` empty
    columns keep the cards at a consistent size however many exist; `auto-fit`
    collapses the empty tracks so two cards can become very wide, which is
    fine for text lists and ugly for image cards. [src: css-for-js/07-css-grid/09-fluid-grids#auto-fill-vs-auto-fit] [src: video:572643721@6:02] [src: video:572643721@7:19]
19. For a large minimum column width, pick either `min(X, 100%)` or a media
    query to a single `1fr` column, whichever the team can read. If you use the
    query, switch about 50px above the minimum (padding plus scrollbar).
    Why: both avoid horizontal overflow; the query is more legible, `min()` is
    shorter and needs no breakpoint. [src: css-for-js/07-css-grid/09-fluid-grids#the-responsive-approach] [src: css-for-js/07-css-grid/09-fluid-grids#the-fluid-approach]
20. Prevent "grid blowout": when a flexible column holds something wide or
    scrollable, either put `overflow: auto` on the *direct* grid child or
    declare the track as `minmax(0, 1fr)`; for a single track whose width
    is already known, `100%` is the simpler fix. Why: `fr` (and `auto`)
    tracks refuse to shrink below their content's minimum width, so a
    scroller nested deeper never gets a chance to scroll; the exemption
    only works on the grid child itself. [src: css-for-js/07-css-grid/16-managing-overflow#solution-1-moving-the-overflow] [src: css-for-js/07-css-grid/16-managing-overflow#solution-2-setting-a-minimum-width] [src: video:572733983@8:37] [src: css-for-js/07-css-grid/19.01-workshop-solution#exercise-4-specialty-story-grid]

### Recipes

21. Full-bleed article column: three columns `1fr min(60ch, 100%) 1fr`,
    `> * { grid-column: 2 }`, and an opt-in `.full-bleed { grid-column: 1 / -1 }`.
    For side gutters, pad the wrapper and give full-bleed children negative
    margins computed from the same custom property. Why: in-flow children
    cannot escape a max-width wrapper, and the side `1fr` tracks centre the
    column like auto margins; the shared variable removes the hidden coupling
    between padding and margin. Pair tall full-bleed images with a fixed
    height and `object-fit: cover`. [src: css-for-js/07-css-grid/15-full-bleed#grid-construction] [src: css-for-js/07-css-grid/15-full-bleed#column-assignments] [src: css-for-js/07-css-grid/15-full-bleed#adding-gutters]
22. Draw dividers between grid cells by giving the container the line colour
    as its background, a 1-2px `gap` and padding, and giving every child its
    own opaque background. Use per-child border + symmetric padding (selected
    with `nth-of-type`, or with the index in JSX) only when lines must be
    inset. Why: grid lines cannot be styled and the background trick works
    even for spanning children; the child-border route is more flexible but
    fiddly. A native `rule` property exists but only in Chrome/Edge 149+. [src: css-for-js/07-css-grid/11-grid-dividers] [src: css-for-js/07-css-grid/11-grid-dividers#inset-borders]
23. For dividers in component trees, keep the border/padding/margin on a
    layout wrapper around the story, not on the reusable component, and
    suppress the last one with `&:not(:last-of-type)`. When borders sit
    between columns, zero that axis of `gap` and move the spacing into
    padding + margin + border on one side. Why: the component stays
    reusable, and `gap` cannot host a line. [src: css-for-js/07-css-grid/19.01-workshop-solution#story-borders] [src: video:571879654@1:06] [src: video:571879654@3:43] [src: video:572273953@5:24]
24. To make a grid child sticky, nest a `.sticky` wrapper in the grid-area
    child: the child stretches over its area, the wrapper has
    `position: sticky; top: <header height var>` and sticks until the
    area ends. Share the offset via a custom property on the grid, give
    the grid `isolation: isolate`, and layer header (z 2) over sidebar
    (z 1) over static content. Why: sticky positioning is bounded by its
    parent element and ignores grid lines, so an `align-self: start` item
    can leave its area or hide behind the footer; sticky items never stack
    themselves, and among positioned siblings DOM order wins. [src: css-for-js/07-css-grid/14-sticky-grids#adding-sticky-grid-children] [src: video:570895297@2:13] [src: video:570895297@4:36] [src: video:570895297@5:34] [src: video:570895297@7:39] [src: video:570895297@10:15]
25. Use separate grids when sections' columns do not line up (a 5fr 4fr 3fr
    top grid versus a two-equal-column bottom grid) instead of one
    mega-grid with spanning children. Why: merging forces extra columns and
    spans for no gain; "possible in Grid" is not a reason. [src: video:572733983@0:00]

### Subgrid

26. Use `grid-template-columns/rows: subgrid` (plus `display: grid`) on a
    child that spans parent tracks so nested elements (`ul > li`, card
    heading/body) participate in the parent's lines; use it when siblings
    must size in agreement (cards whose image/text split must match). Why:
    it sidesteps markup that blocks direct children from the grid and makes
    siblings aware of each other. If a nested flex/grid solves the same
    layout more simply, prefer that. The subgrid can still set its own `gap`. [src: css-for-js/07-css-grid/18-subgrid#the-fundamentals] [src: css-for-js/07-css-grid/18.01-new-layout-possibilities]
27. When subgridding rows, reserve them: `grid-row: span N` on every level
    that is extended (`.card` then its `ul`); with unknown counts use a
    deliberately large span (99) and accept losing `gap`. Why: a subgrid
    occupies one cell by default and auto-placement cannot size it, because
    track sizes cannot both flow down and be computed from the children. [src: css-for-js/07-css-grid/18.02-subgrid-gotchas#reserving-space-for-the-subgrid]
28. Remember that subgrids re-index line numbers from 1 (named areas of the
    parent stay usable), and that subgrid needs a fixed column count (no
    `auto-fill`). Wrap the subgrid declarations in
    `@supports (grid-template-columns: subgrid)` and design a good-enough
    fallback (e.g. stack the image above the text). Why: support was still
    below 90% in December 2025 and the goal of a fallback is the best
    experience, not the closest copy. [src: css-for-js/07-css-grid/18.02-subgrid-gotchas#nested-grid-numbers] [src: css-for-js/07-css-grid/18.02-subgrid-gotchas#incompatibility-with-fluid-grids] [src: css-for-js/07-css-grid/18.01-new-layout-possibilities#supporting-older-browsers]

### Workshop practice (New Grid Times)

29. Draw the grid per breakpoint before coding (rows, columns, which
    children span), then redefine `grid-template-areas` and the track
    sizes inside each media query; choose `fr` ratios by eye against the
    design (5fr 4fr 3fr for successively narrower columns). Why: area maps
    translate the picture directly and avoid per-child line numbers; the
    ratios are a visual judgement, not a spec. [src: video:572273953@0:00] [src: video:572273953@1:06] [src: video:572273953@11:15] [src: video:572273953@12:28]
30. Do not reach for a 12-column framework: reproduce a column span with
    Flexbox or Grid in a few lines, and prefer design-token spacing so
    every element forms its own consistent grid. Why: a framework's classes
    hide the CSS you must still debug, and rigid global columns limit
    layouts such as the staggered course-curriculum cards. [src: video:551641874@1:15] [src: video:551641874@5:37] [src: video:551641874@6:53]

## Patterns

```css
/* 4. Full-height page grid (rows: header / content / footer) */
html, body { height: 100%; }
.page {
  display: grid;
  grid-template-rows: 4rem 1fr 5rem;
  min-height: 100%;
}
```

```css
/* 8. Holy grail with named areas */
.page {
  grid-template-columns: 200px 1fr 150px;
  grid-template-areas:
    'header header header'
    'sidebar main ad'
    'footer footer footer';
}
header { grid-area: header; }  /* assign every child */
```

```css
/* 17. World Famous grid, clamped so it never overflows */
.grid {
  --min-col: min(320px, 100%);
  display: grid;
  gap: 16px;
  grid-template-columns: repeat(auto-fill, minmax(var(--min-col), 1fr));
}
```

```css
/* 13 centre; 9/10 featured span; 16 centred middle item; 20 scroller in 1fr */
.center { display: grid; place-content: center; }
.featured { grid-column: span 2; }       /* + grid-auto-flow: row dense if order is free */
.bar { display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; }
.layout { display: grid; grid-template-columns: 175px minmax(0, 1fr); }
```

```css
/* 21. Full-bleed column with gutters */
.article { --gutter: 16px; display: grid; padding-inline: var(--gutter);
  grid-template-columns: 1fr min(60ch, 100%) 1fr; }
.article > * { grid-column: 2; }
.article > .full-bleed { grid-column: 1 / -1;
  margin-inline: calc(var(--gutter) * -1); }
```

```css
/* 22 dividers via background; 24 sticky sidebar in its area */
.cards { display: grid; gap: 2px; padding: 2px; background: hotpink; }
.cards > * { background: white; }
.page { --header-h: 5rem; isolation: isolate; }
header { position: sticky; top: 0; z-index: 2; background: white; }
aside { grid-area: sidebar; position: relative; z-index: 1; }
.sticky { position: sticky; top: var(--header-h); }
```

```css
/* 26-28. Subgrid, rows reserved, with a fallback */
.card, .card ul { grid-row: span 6; display: grid; grid-template-rows: subgrid; }
.card ul { grid-row: span 5; }
@supports (grid-template-columns: subgrid) {
  .grid article { grid-column: span 2; grid-template-columns: subgrid; }
}
```

## Gotchas

- A grid parent's own height is content-sized: with `fr` rows and no height
  source, rows collapse to 0px. [src: video:568174590@1:18]
- A 25%/75% column pair never yields to a large image; the same layout with
  `1fr 3fr` does. [src: css-for-js/07-css-grid/05-grid-construction]
- `justify-content: center` on a grid with no explicit column width first
  shrinks the column to the widest child; give the column a width to skip
  that. [src: css-for-js/07-css-grid/06-alignment#aligning-columns]
- `align-content` does nothing without a fixed height (no spare space). [src: css-for-js/07-css-grid/06-alignment#aligning-rows]
- Rows stretch to fill extra height by default, so cards in a short grid get
  tall; centre the rows with `align-content`, or stop stretching with
  `align-items`. [src: video:568626959@3:29]
- A two-column item placed in the final column wraps to the next row
  leaving an empty cell. [src: css-for-js/07-css-grid/08-tracks-and-lines#spanning-multiple-lines]
- Line-clamp truncation hides its overflow only if the paragraph is not itself
  the grid child: the grid stretches a direct child to the row height and
  reveals the clipped lines. Wrap it, or use `align-self: start`. [src: video:571879216@4:17] [src: css-for-js/07-css-grid/19.01-workshop-solution#text-truncation]
- Chrome grids once capped at 1000 rows (Chrome 96+ allows 100,000); do not
  render huge lists in the DOM anyway, virtualise. [src: css-for-js/07-css-grid/17-grid-quirks#row-limit]
- `fr` on rows inside an unknown-height container maps one `fr` onto the
  tallest child-to-fraction ratio; academic, not a daily tool. [src: css-for-js/07-css-grid/17-grid-quirks#weirdness-with-fr-on-rows] [src: video:570956806@2:37] [src: video:570956806@3:55]
- An absolutely positioned child with no offsets keeps its static spot
  and takes no room, so a grid parent centres only the remaining siblings;
  `margin-top` (not `top`) then nudges it. [src: video:571372266@13:51]
- Percentages in `transform: translateY()` refer to the element's own size,
  and top/bottom padding percentages refer to the *width*; useful for
  zig-zag offsets and scaling padding with width. [src: video:565080881@3:10] [src: video:553746354@37:02]
- Translated items leave the layout flow, so the grid's own height does not
  grow; add padding to the container equal to the offset. [src: video:565080881@7:00]
- Floats still make sense for a small avatar beside wrapped text; do not
  convert everything to Grid. [src: video:571878979@0:00]
- `white-space: pre-wrap` as a quick paragraph fix costs screen-reader
  paragraph navigation; acceptable only for tiny snippets of text. [src: video:571880060@1:18] [src: video:571880060@2:35]
- Quirky offsets that depend on item count do not mix with fluid
  `flex-wrap` tiling; switch them on with an explicit breakpoint instead. [src: video:553746354@16:32]
- The wildcard selector (`.wrapper > *`) is fine for performance. [src: css-for-js/07-css-grid/15-full-bleed#column-assignments]

## Exercises worth redoing

- Mondrifans (explicit 200px/1fr tracks, asymmetric gap, flex-aligned title). [src: css-for-js/07-css-grid/05-grid-construction#mondrifans]
- Calendar (`repeat(7, 2rem)`, implicit rows, `width: max-content`). [src: css-for-js/07-css-grid/05-grid-construction#calendar]
- Diagonals and Broken rectangles (item alignment, `align-content`). [src: css-for-js/07-css-grid/06-alignment#diagonals] [src: css-for-js/07-css-grid/06-alignment#broken-rectangles]
- Holy Grail from scratch with named areas. [src: css-for-js/07-css-grid/07-grid-areas#holy-grail]
- World-Famous grid with no copy/paste (320px minimum, no overflow). [src: css-for-js/07-css-grid/09-fluid-grids#world-famous-with-no-copypaste]
- Magazine dividers challenge, including the inset variant. [src: css-for-js/07-css-grid/11-grid-dividers]
- Sticky header + sidebar holy grail (the lesson insists on trying first). [src: css-for-js/07-css-grid/14-sticky-grids]
- Workshop: New Grid Times, exercises 1-5 (header, polish, main story grid,
  specialty grid, footer). [src: css-for-js/07-css-grid/19-workshop#project-introduction] [src: css-for-js/07-css-grid/19.01-workshop-solution#exercise-1-header] [src: css-for-js/07-css-grid/19.01-workshop-solution#exercise-3-main-story-grid] [src: css-for-js/07-css-grid/19.01-workshop-solution#exercise-5-footer]
- Video-archive builds: zig-zag grid, staggered nav (Flexbox), fr in depth. [src: video:565080881@0:00] [src: video:553746354@0:00] [src: video:570956806@0:00]

## Sources

- kb/courses/css-for-js/07-css-grid/ (all 21 lessons in the front matter;
  01-introduction and 12-grid-recipes are signposts, cited for coverage). [src: css-for-js/07-css-grid/01-introduction] [src: css-for-js/07-css-grid/12-grid-recipes]
- kb/videos/: the 20 lesson videos plus extras 551641874, 553746354, 565080881,
  570956806; 569380566 (Mozilla header JS) and 587547245 (SVG progress
  bridges) were read and judged off-topic, not cited. [src: video:572760207@0:00]
