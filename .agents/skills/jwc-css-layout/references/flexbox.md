# Flexbox reference (jwc-css-layout)

Source note: `jwc-course-notes/topics/flexbox.md`. Rules: flex-1..6.

## Mental model

- `display: flex` changes the layout mode of the *children*; the container
  stays a Flow block (greedy width, content height) and flex is not
  recursive. [src: video:505370926@3:20] [src: video:505369580@1:16]
- `justify-content` places the group along the primary axis; `align-items`
  places each item in its cross-axis line; `align-content` only matters
  once `flex-wrap` creates several lines. Cross-axis items stretch by
  default. [src: css-for-js/04-flexbox/02-cardinality] [src: css-for-js/04-flexbox/08-wrapping#content-vs-items]
- Two sizes drive everything: the minimum content size (item never shrinks
  below it) and the hypothetical size (`width`/`flex-basis`/content).
  `flex-grow` acts above the hypothetical size, `flex-shrink` between
  hypothetical and minimum; both are ratios of free/missing space.
  [src: css-for-js/04-flexbox/04-grow-shrink-basis#takeaways] [src: css-for-js/04-flexbox/04-grow-shrink-basis#ratios]
- `flex: 1` = `flex: 1 1 0`: basis 0 means all space is shared, which makes
  unequal-content columns equal; `flex-grow: 1` alone does not.
  [src: css-for-js/04-flexbox/05-flex-shorthand#takeaways]
- Interactions: absolute/fixed children leave the flex algorithm
  (relative and sticky cooperate); margins never collapse inside flex;
  flex children honour `z-index` without `position`.
  [src: css-for-js/04-flexbox/11-flex-interactions]

## Alignment (flex-1, flex-2)

- No `align-items: space-between` exists (one item per cross line) and no
  `justify-self`; use auto margins, grow/shrink/basis or `order`.
  [src: css-for-js/04-flexbox/03-alignment-tricks#what-about-justify-self]
- Baseline alignment is found through nested wrappers and form controls and
  can span sibling containers whose common parent is `align-items:
  baseline` (breadcrumbs, title and a sort control on one line). Older
  Safari mis-aligned *empty* inputs; a single-space placeholder works.
  [src: css-for-js/04-flexbox/03-alignment-tricks#baseline-alignment] [src: video:509587174@6:04]
- Centered *and* baseline: nest a second flex container (column with
  `justify-content: center`, inner row does the baseline). Do not stretch
  `line-height` to the container height. Nudge maths-centered text a few
  px (optical alignment); nudge off-center icons with `transform:
  translateX(-2px)`, not margins.
  [src: css-for-js/04-flexbox/03-alignment-tricks#centered-and-baseline] [src: video:509534357@4:11]
- Anchors inside a flex item are still inline; give nav `<a>` `display:
  block` for vertical padding and a bigger tap target.
  [src: video:505369580@2:12]

## Spacing and grouping (flex-3)

```css
.header { display: flex; align-items: center; gap: 24px; }
.header .logo { margin-right: auto; }        /* push the rest right */
.side { flex: 1; }                           /* wrap logo in .side, add an empty .side on the right */
```

- `display: flex` drops the whitespace gaps between inline children;
  recreate spacing with `gap`. [src: video:510859348@0:00]
- Emulating `gap` with margins on wrapping children: half the gutter on
  each child, the negative of it on the container.
  [src: video:509588077@2:56]
- Gap support caveats in the 2021 videos are outdated; `gap` is safe
  everywhere. [src: css-for-js/04-flexbox/09-gaps]

## Sizing (flex-4)

```css
.col  { flex: 1; }                 /* equal columns, basis 0 */
.rail { flex: 0 999999 250px; }    /* grow 0, shrink hard, basis 250 */
.avatar { flex-shrink: 0; }        /* never squashed into an oval */
```

- `flex-basis` wins over `width` and, unlike `width`, cannot push the item
  below min-content. The lesson's "interchangeable" wording was corrected.
  [src: css-for-js/04-flexbox/04-grow-shrink-basis#takeaways] [src: css-for-js/04-flexbox/07-shorthand-gotcha]
- Sidebar that absorbs shrinkage: `flex-grow: 1` on main and a huge
  `flex-shrink` on the sidebar; both shrink at that ratio until the sidebar
  reaches its minimum content size.
  [src: css-for-js/04-flexbox/04-grow-shrink-basis#sidebar]
- Proportional columns with caps: `flex: 1` / `flex: 2` plus `min-width` /
  `max-width` (basis respects them), `justify-content: center` to center
  the capped pair. [src: css-for-js/04-flexbox/06-constraints#sidebar-layout]
- If `flex-shrink` seems inert, the children have basis 0 (grow regime).
  Give bases whose sum exceeds the point where shrinking must start, then a
  high `flex-shrink` plus `min-width` on the one that must hold.
  [src: css-for-js/04-flexbox/06-constraints#facebook-style-layout] [src: video:510430411@2:40]
- `flex-shrink` has no effect once items are at min-content (the flex
  minimum size); `min-width: 0` removes that floor so the item can shrink
  further, which truncation needs (`overflow: hidden` + ellipsis on the
  item) but otherwise just lets content spill. The real fixes are wrapping
  or a media query. [src: video:506531531@7:01] [src: video:658794396@1:51]
- Pixel heights on bars (`height: 72px`) break with larger fonts; the
  written correction says `min-height` or `rem` (height-1).
  [src: css-for-js/04-flexbox/14-workshop-solution#exercise-1-superheader]

## Wrapping (flex-5)

```css
.grid { display: flex; flex-wrap: wrap; gap: 32px; }
.grid > .card { min-width: 275px; flex-grow: 1; }   /* ideal size, wrap, then fill the row */
.card img { width: 100%; }
.pancake > * { flex: 0 1 300px; }                   /* + flex-wrap: wrap; justify-content: center */
```

- A meaningful basis makes items wrap instead of shrinking below it; add
  `max-width` so a lone last-row item does not balloon. Rows size
  independently; use Grid for aligned rows.
  [src: css-for-js/04-flexbox/08-wrapping] [src: css-for-js/04-flexbox/08-wrapping#deconstructed-pancake]
- Cat Newspaper: the `flex: 1` solution breaks at narrow widths
  (min-content); treat it as desktop-only and add wrapping or a query.
  [src: video:658794396@0:00]

## Ordering (flex-6)

- Reversed directions flip `flex-start`/`flex-end` too, so items hug the
  other edge until something grows.
  [src: css-for-js/04-flexbox/10-ordering#flipping-flex-direction]
- Table-of-contents pattern: content first in the DOM, sidebar visually
  first via `row-reverse`; never positive `tabindex`.
  [src: css-for-js/04-flexbox/10-ordering#table-of-contents]
- Catalog QA: `reading-flow: flex-visual` (flex) / `grid-rows` (grid) behind
  `@supports (reading-flow: flex-visual)` is a clean progressive
  enhancement; Chromium follows the painted order on Tab, other browsers
  keep DOM order.

## Recipes

```css
/* Holy grail: two containers because flex is one-dimensional */
.page { display: flex; flex-direction: column; min-height: 100%; }
.page > .body { flex: 1; display: flex; }
.body > main { flex: 1; }

/* Sticky sidebar in a flex row (position-5) */
.layout { display: flex; gap: 32px; }
.layout > nav { position: sticky; top: 0; align-self: flex-start; }

/* First column sets the height, second column scrolls */
.panel { overflow: auto; }
.panel > .col:first-child { position: sticky; top: 0; }
.panel > .col:last-child { height: 0; }
```

[src: css-for-js/04-flexbox/12-recipes#holy-grail-layout]
[src: css-for-js/04-flexbox/12-recipes#sticky-sidebar]
[src: css-for-js/04-flexbox/11-flex-interactions#combining-layout-modes]

- Overstuffed and centered: `align-items: center` in a column keeps an
  oversized child overflowing symmetrically; auto margins fall back to
  left-aligned. [src: css-for-js/04-flexbox/12-recipes#overstuffed-and-centered]
- Two very different layouts (wide vs narrow sidebar) that share data:
  build two components and toggle with `display: none` / `revert`.
  Media queries on a wrapper do not reach portalled content; put the query
  on the overlay. [src: video:562291194@2:38] [src: video:562291194@25:49]
- Text truncation with ellipsis does not work on flex items (overflow-3).
  [src: video:558765730@1:14]
- Per-variant flags via composed styled-components (`SaleFlag =
  styled(Flag)`): see jwc-css-styling.
  [src: css-for-js/04-flexbox/14-workshop-solution#part-b-price-and-flag-touches]

## Working process

Choose the container, then children, then details; measure spacing from
the design; `align-items: center` when text size is uniform, `baseline`
when it is not. [src: css-for-js/04-flexbox/13-workshop#project-introduction] [src: video:509534779@2:36]
