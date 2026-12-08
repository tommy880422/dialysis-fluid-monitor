# CSS Grid reference (jwc-css-layout)

Source note: `jwc-course-notes/topics/css-grid.md`. Rules: grid-1..5.

## Mental model

- Tracks are invisible markers (parking-lot lines): children pick lines,
  can span, leave cells empty, even overlap; a column's cells share its
  width, a row's cells its height, tracks never zig-zag.
  [src: css-for-js/07-css-grid/02-mental-model#rowscolumns-are-invisible-markers]
- `display: grid` changes the children's mode; the container is a Flow
  block (greedy width, content height) unless it is `inline-grid`. There is
  no primary/cross axis: rows stack on the block axis, columns on the
  inline axis; `grid-auto-flow: column` only means "make new columns".
  [src: css-for-js/07-css-grid/04-grid-flow#the-main-element] [src: css-for-js/07-css-grid/04-grid-flow#grid-auto-flow]
- Explicit vs implicit is per track; surplus children spawn implicit
  tracks. px/rem/% tracks are hard limits; `fr` and `auto` grow to hold
  content, and `fr` shares what remains after fixed tracks.
  [src: css-for-js/07-css-grid/05-grid-construction#out-of-bounds-items]
  [src: css-for-js/07-css-grid/05-grid-construction#flexible-columns]
- Lines are the primitive: every line has a positive and a negative index,
  gaps thicken the lines, named areas are sugar.
  [src: css-for-js/07-css-grid/08-tracks-and-lines] [src: video:569063416@6:09]
- Grid children: margins never collapse; `z-index` works without
  `position`. [src: css-for-js/07-css-grid/17-grid-quirks#margin-collapse]
  [src: css-for-js/07-css-grid/17-grid-quirks#z-index-works-with-grid-children]

## Construction (grid-1)

```css
html, body { height: 100%; }
.page { display: grid; grid-template-rows: 4rem 1fr 5rem; min-height: 100%; }  /* fr rows need a height source */
.calendar { display: grid; grid-template-columns: repeat(7, 2rem); width: max-content; }
.layout { display: grid; grid-template-columns: 175px minmax(0, 1fr); }     /* no blowout */
```

- `fr` rows in an auto-height container collapse to 0; fill the page with
  the height-2 chain, not `100vh`. [src: video:568174590@1:18] [src: video:569532435@2:33]
- Chrome rows (header/footer) in `rem`, not `px`, so larger fonts do not
  clip them. [src: video:569532435@1:19]
- `width: max-content` makes a container hug fixed tracks (a width rule,
  not a grid rule). [src: video:568629147@2:09]
- `gap` takes row then column; `repeat(n, size)` shows the count at a
  glance. [src: css-for-js/07-css-grid/05-grid-construction#gaps]
  [src: css-for-js/07-css-grid/05-grid-construction#the-repeat-function]
- Blowout: `fr`/`auto` tracks refuse to shrink below their content's
  minimum, so a nested scroller never scrolls. Either `overflow: auto` on
  the *direct* grid child or `minmax(0, 1fr)`; `100%` when there is one
  known-width track. [src: css-for-js/07-css-grid/16-managing-overflow#solution-1-moving-the-overflow]
  [src: css-for-js/07-css-grid/16-managing-overflow#solution-2-setting-a-minimum-width]
- Catalog QA: a single-column grid needs `minmax(0, 1fr)` (or `100%`) too;
  a bare `1fr` lets one wide child blow the only track out at narrow widths.
- Catalog QA: `inline-size: 100%` on a child of a grid item can resolve
  cyclically and collapse to zero; a container-query unit
  (`min(100cqi, 24rem)`, responsive-5) sizes it reliably.
- Grid inspector with line numbers whenever the structure is unclear;
  Chrome's struggles inside the course iframes.
  [src: css-for-js/07-css-grid/04-grid-flow#inspecting-grids-in-the-devtools]
- Chrome once capped grids at 1000 rows; virtualise huge lists anyway.
  [src: css-for-js/07-css-grid/17-grid-quirks#row-limit]

## Placement (grid-2)

```css
.page {
  grid-template-columns: 200px 1fr 150px;
  grid-template-areas:
    'header header header'
    'sidebar main ad'
    'footer footer footer';
}
header { grid-area: header; }      /* assign every child */
.featured { grid-column: span 2; } /* + grid-auto-flow: row dense only if order is free */
```

- Name areas by role; a plain `div` wrapper is fine because the children
  carry the semantics. Redefine areas and track sizes per media query;
  pick `fr` ratios by eye (5fr 4fr 3fr).
  [src: css-for-js/07-css-grid/07-grid-areas] [src: video:572273953@11:15]
- The slash is a delimiter, not division; a span-2 item that lands in the
  last column jumps down and leaves a hole, which `dense` back-fills at the
  cost of order. [src: css-for-js/07-css-grid/08-tracks-and-lines#spanning-multiple-lines]
- `reading-flow: grid-rows` is Chrome/Edge/Opera only (Dec 2025); keep
  DOM order equal to visual order. [src: css-for-js/07-css-grid/08.01-reading-flow]
- Use separate grids when sections' columns do not line up instead of one
  mega-grid with spans. [src: video:572733983@0:00]
- Do not reach for a 12-column framework; reproduce a span in a few
  lines and use design-token spacing. [src: video:551641874@5:37]

## Alignment (grid-3)

```css
.center { display: grid; place-content: center; }
.bar { display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; }
.cards { align-items: start; }   /* children hug their content */
```

- `justify-content: center` on a grid with auto columns first shrinks the
  column to the widest child; `align-content` does nothing without spare
  height. Rows stretch to fill extra height, so cards in a short grid get
  tall. [src: css-for-js/07-css-grid/06-alignment#aligning-columns]
  [src: css-for-js/07-css-grid/06-alignment#aligning-rows] [src: video:568626959@3:29]
- Staircases and split blocks: a few `justify-self` values or
  `nth-of-type(odd|even)`, `align-content: center` with a small `gap`.
  [src: css-for-js/07-css-grid/06-alignment#diagonals] [src: css-for-js/07-css-grid/06-alignment#broken-rectangles]
- Flexbox inside a cell aligns one child on one axis (logo bottom-right).
  [src: video:568174590@3:18]
- Line-clamp truncation leaks if the paragraph is the grid child (stretched
  to the row); wrap it or `align-self: start`.
  [src: css-for-js/07-css-grid/19.01-workshop-solution#text-truncation]
- Catalog QA: the default `stretch` silently adds space to an item you are
  measuring (font metrics, line heights; jwc-css-styling font-3), so use
  `align-items: start` in measurement and demo contexts.
- An absolute child with no offsets keeps its static spot and takes no
  room; nudge it with `margin-top`, not `top`. [src: video:571372266@13:51]

## Fluid grids (grid-4)

```css
.grid {
  --min-col: min(320px, 100%);
  display: grid; gap: 16px;
  grid-template-columns: repeat(auto-fill, minmax(var(--min-col), 1fr));
}
```

- `minmax(1fr, 250px)` is invalid: `1fr` must be the maximum.
  [src: css-for-js/07-css-grid/09-fluid-grids#clamping-with-minmax]
- For a large minimum, `min(X, 100%)` or a media query to one `1fr` column
  (switch ~50px above the minimum) are both fine; pick the one the team
  reads. [src: css-for-js/07-css-grid/09-fluid-grids#the-responsive-approach]
- `auto-fill` keeps card sizes consistent with empty tracks; `auto-fit`
  collapses them (good for footer link columns, ugly for image cards).
  [src: css-for-js/07-css-grid/09-fluid-grids#auto-fill-vs-auto-fit] [src: video:572643721@7:19]

## Recipes

```css
/* Full-bleed article column with gutters (grid-2) */
.article { --gutter: 16px; display: grid; padding-inline: var(--gutter);
  grid-template-columns: 1fr min(60ch, 100%) 1fr; }
.article > * { grid-column: 2; }
.article > .full-bleed { grid-column: 1 / -1; margin-inline: calc(var(--gutter) * -1); }

/* Dividers via background + gap */
.cards { display: grid; gap: 2px; padding: 2px; background: hotpink; }
.cards > * { background: white; }

/* Sticky sidebar inside its grid area (position-5) */
.page { --header-h: 5rem; isolation: isolate; }
header { position: sticky; top: 0; z-index: 2; background: white; }
aside { grid-area: sidebar; position: relative; z-index: 1; }
aside > .sticky { position: sticky; top: var(--header-h); }
```

- Full bleed: in-flow children cannot escape a max-width wrapper; the side
  `1fr` tracks center the column like auto margins; pair tall full-bleed
  images with a fixed height and `object-fit: cover`.
  [src: css-for-js/07-css-grid/15-full-bleed#column-assignments] [src: css-for-js/07-css-grid/15-full-bleed#adding-gutters]
- Dividers: grid lines cannot be styled; the background trick works for
  spanning children. Inset lines need per-child border + symmetric padding.
  Keep dividers on a layout wrapper, not the reusable component, and
  suppress the last with `:not(:last-of-type)`; a native `rule` property
  exists only in Chrome/Edge 149+.
  [src: css-for-js/07-css-grid/11-grid-dividers] [src: css-for-js/07-css-grid/11-grid-dividers#inset-borders]
  [src: css-for-js/07-css-grid/19.01-workshop-solution#story-borders]
- Sticky in grid: sticky is bounded by its parent element and ignores
  grid lines, so an `align-self: start` item can leave its area or hide
  behind the footer; sticky items never stack themselves, positioned
  siblings paint in DOM order.
  [src: css-for-js/07-css-grid/14-sticky-grids#adding-sticky-grid-children] [src: video:570895297@4:36]
- Translated items leave the flow, so the grid's height does not grow;
  pad the container by the offset. [src: video:565080881@7:00]

## Subgrid (grid-5)

```css
.card, .card ul { grid-row: span 6; display: grid; grid-template-rows: subgrid; }
.card ul { grid-row: span 5; }
@supports (grid-template-columns: subgrid) {
  .grid article { grid-column: span 2; grid-template-columns: subgrid; }
}
```

- Subgrids re-index lines from 1 (parent area names stay usable), need a
  fixed column count (no `auto-fill`), and may set their own `gap`. With
  unknown row counts use a large span (99) and accept losing `gap`. The
  fallback's goal is the best experience, not the closest copy.
  [src: css-for-js/07-css-grid/18.02-subgrid-gotchas#nested-grid-numbers]
  [src: css-for-js/07-css-grid/18.02-subgrid-gotchas#incompatibility-with-fluid-grids]
  [src: css-for-js/07-css-grid/18.01-new-layout-possibilities]
- Catalog QA: without the `grid-row: span N` the subgrid has no implicit
  rows, so every child after the first lands in the one reserved row and
  the children overlap (not merely misalign).
  Example (catalog subgrid-cards, "no span"): all three `h3` heights became
  158 px and the text sat at the same top. N is the number of rows. The flex
  fallback (column + `margin-block-start: auto`) only aligns the buttons,
  not titles or text.
