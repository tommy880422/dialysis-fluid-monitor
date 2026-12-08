---
topic: flexbox
title: "Flexbox: axes, alignment, grow/shrink/basis, wrapping, gaps, ordering and recipes"
courses: [css-for-js]
lessons:
  - css-for-js/04-flexbox/01-hello-world
  - css-for-js/04-flexbox/02-cardinality
  - css-for-js/04-flexbox/03-alignment-tricks
  - css-for-js/04-flexbox/04-grow-shrink-basis
  - css-for-js/04-flexbox/05-flex-shorthand
  - css-for-js/04-flexbox/06-constraints
  - css-for-js/04-flexbox/07-shorthand-gotcha
  - css-for-js/04-flexbox/08-wrapping
  - css-for-js/04-flexbox/09-gaps
  - css-for-js/04-flexbox/10-ordering
  - css-for-js/04-flexbox/10-review
  - css-for-js/04-flexbox/11-flex-interactions
  - css-for-js/04-flexbox/12-recipes
  - css-for-js/04-flexbox/13-workshop
  - css-for-js/04-flexbox/14-workshop-solution
videos: [505370926, 505370212, 505370161, 505370047, 505369580, 506532110, 505369264, 506531531, 506532945, 506532713, 506592631, 506592928, 658794396, 510438317, 510430411, 510430173, 510429840, 510448773, 510463324, 510858833, 510859348, 510858227, 513160445, 512674281, 512675025, 512674804, 512674159, 512673880, 509534779, 509534357, 509587174, 509588077, 509587596, 551643210, 562291194]
related: [flow-layout, css-grid, images-and-media, overflow-and-hidden-content, responsive-css-and-queries]
skill: jwc-css-layout
status: draft
---

# Flexbox: axes, alignment, grow/shrink/basis, wrapping, gaps, ordering and recipes

## Mental model

- Flexbox is one layout mode among several (Flow, Positioned, Flexbox,
  Grid...). Its job is distributing space along a *single axis* for a set of
  items; Grid is the tool when two dimensions matter, and Flexbox is still
  the more used of the two in day-to-day work.
  [src: css-for-js/04-flexbox/01-hello-world] [src: video:505370926@2:13]
- `display: flex` changes the layout mode of the element's *children*; the
  container itself stays a normal Flow block (greedy width, height from
  content). Layout modes are mutually exclusive per element, and flex is not
  recursive: grandchildren inside a flex item are plain Flow again.
  [src: video:505370926@3:20] [src: video:505370926@4:37] [src: video:505369580@1:16]
- Two axes. `flex-direction` picks the primary axis (row by default); the
  cross axis is perpendicular. `flex-start`/`flex-end` follow whichever axis
  is active. `justify-content` works on the primary axis, `align-items` on
  the cross axis, and cross-axis items are stretched by default.
  [src: css-for-js/04-flexbox/02-cardinality] [src: video:505370212@0:56] [src: video:505370212@2:09]
- Content versus items: `justify-content` (and `align-content`) place the
  *group*; `align-items` places each item within its own line. Only with
  `flex-wrap` can several items share a cross-axis line, which is the only
  time `align-content` matters.
  [src: css-for-js/04-flexbox/08-wrapping#content-vs-items] [src: video:551643210@2:05] [src: video:551643210@3:02]
- Two sizes drive everything: the *minimum content size* (like
  `min-content`; the item will not shrink below it) and the *hypothetical
  size* (what `width`/`flex-basis`/content says it wants). `flex-grow` only
  acts when items sit at or above their hypothetical size; `flex-shrink` only
  acts between hypothetical and minimum size.
  [src: css-for-js/04-flexbox/04-grow-shrink-basis#takeaways] [src: video:506531531@1:08] [src: video:506531531@7:01]
- Grow and shrink numbers are ratios of the free (or missing) space, not
  percentages of the container; `flex-shrink` is also weighted by item size.
  [src: css-for-js/04-flexbox/04-grow-shrink-basis#ratios]
- `flex: 1` is `flex: 1 1 0`: it zeroes the hypothetical size so *all* space
  is shared, which is why it makes unequal-content columns equal while
  `flex-grow: 1` alone does not.
  [src: css-for-js/04-flexbox/05-flex-shorthand#takeaways] [src: video:506592631@2:28] [src: video:506592631@4:36]
- Interactions with other modes: positioned layout wins over flex for
  absolute/fixed children (relative and sticky still cooperate), margin
  collapse is a Flow-only feature, and flex/grid children honour `z-index`
  without `position`.
  [src: css-for-js/04-flexbox/11-flex-interactions]

## Rules of thumb

### Axes and alignment

1. To centre something in both directions, use `display: flex` +
   `justify-content: center` + `align-items: center` on a wrapper, but give
   the wrapper a height first. The wrapper is still a Flow block and only as
   tall as its content, so there is nothing to centre inside until it has
   `min-height: 100svh` or the `height: 100%` chain from `html`.
   [src: css-for-js/04-flexbox/02-cardinality#centered] [src: video:505370047@0:00] [src: video:505370047@1:17] [src: video:505370047@2:33]
2. Split a row into "start group" and "end group" (dialog Cancel/OK) with
   `justify-content: space-between`. Choose `space-around` when edges should
   keep half-gaps and `space-evenly` for equal gaps (`space-evenly` lacked old
   IE support). There is no `align-items: space-between` because a cross-axis
   line normally holds one item.
   [src: css-for-js/04-flexbox/02-cardinality#dialog-actions] [src: video:505370161@0:00] [src: video:505370212@3:25] [src: video:505370212@5:28]
3. Align a row of mixed text sizes with `align-items: baseline`, not
   `center`: logos next to nav links, labels next to inputs. The baseline is
   found through nested wrappers and form controls, and can even span
   *sibling* containers if their common parent is `align-items: baseline`
   (breadcrumbs, title and a sort control on one line). Why: centring boxes
   leaves the glyph bottoms uneven. [src: css-for-js/04-flexbox/03-alignment-tricks#baseline-alignment] [src: video:509587174@4:49] [src: video:509587174@6:04] [src: video:509587174@7:50]
4. To baseline-align a group *and* centre it in extra height, nest a second
   flex container (parent is a column with `justify-content: center`, child
   row does the baseline). Do not stretch `line-height` to the container
   height; it makes selections huge and breaks multi-line text. Nudge the
   result with a few px of negative margin because maths-centred text looks
   low (optical alignment).
   [src: css-for-js/04-flexbox/03-alignment-tricks#centered-and-baseline] [src: video:506532110@0:00] [src: video:506532110@1:15] [src: video:506532110@3:11]
5. Override alignment for one child with `align-self` (sent chat bubbles get
   `flex-end` in a column). Flexbox deliberately has no `justify-self`; use
   auto margins, grow/shrink/basis or `order` for primary-axis placement.
   [src: css-for-js/04-flexbox/03-alignment-tricks#align-self] [src: css-for-js/04-flexbox/03-alignment-tricks#what-about-justify-self] [src: video:505369264@1:17]
6. When one child's alignment must differ because the tallest item changes
   with the viewport (icon beside wrapping text), set the container to
   `center` and give the other child `align-self: flex-start`. Alignment only
   has an effect on items that are *not* the tallest one in the line.
   [src: css-for-js/04-flexbox/04-grow-shrink-basis#alert] [src: video:506532713@1:15]
7. Centre an item that may be larger than its container with
   `align-items: center` (or `align-self: center` on that one child) in a flex
   column, not auto margins: auto margins fall back to left-aligned once the
   item overflows, flex centring keeps overflowing symmetrically.
   [src: css-for-js/04-flexbox/12-recipes#overstuffed-and-centered] [src: video:512674159@0:00]
8. In a nested flex layout, remember anchors/spans inside a flex item are
   inline. Give the `<a>` `display: block` when you want vertical padding and
   a bigger tap target on mobile nav items.
   [src: video:505369580@1:16] [src: video:505369580@2:12]

### Pushing, spacing and grouping

9. Push a group to the far end with an auto margin on the item before it:
   `margin-right: auto` on the first child (or `margin-left: auto` on the
   first child of the group when the left item is bare text that cannot take
   styles; `margin-top: auto` in a column). Why: auto margins greedily eat the
   free space, the spec intends this, and it avoids wrapper `<div>`s that exist
   only for flexbox. [src: css-for-js/04-flexbox/09-gaps#superheader] [src: video:510858833@0:00] [src: video:510858833@1:15] [src: video:510859348@0:00] [src: video:510858227@3:28] [src: video:509534779@1:19]
10. Use `gap` for the space between flex children. It only adds space
    *between* items, works on both axes and is now safe in all modern
    browsers. Fallback order when you must support old engines: margin on the
    child, then a Spacer element with `min-width` (so it will not shrink).
    [src: css-for-js/04-flexbox/09-gaps] [src: video:510858833@1:15] [src: video:510858833@3:49] [src: video:509534779@4:59] [src: video:509534779@7:01]
11. `display: flex` drops the whitespace gaps that separate inline children,
    so re-create the spacing deliberately with `gap`.
    [src: video:510859348@0:00]
12. If you must emulate `gap` with margins on wrapping children, put half the
    gutter as margin on each child and cancel it with the negative of that on
    the container (positive and negative margins sum to zero). After editing,
    save and flip tabs to confirm the two versions do not shift by a pixel.
    [src: video:509588077@2:56] [src: video:509588077@4:12] [src: video:509588077@5:00]
13. Centre an element between asymmetric neighbours (logo left, nothing
    right) with two equal `flex: 1` "side" wrappers around it. Basis 0 makes
    all free space shared equally, so the middle item is pushed to the true
    centre; the same trick rotated works for a column menu with a filler above
    and a footer below. Avoid absolute positioning for the logo; it overlaps
    when the window shrinks.
    [src: css-for-js/04-flexbox/14-workshop-solution#exercise-2-header] [src: video:509534357@0:00] [src: video:509534357@2:08] [src: video:542638662@6:08]

### Sizing: basis, grow, shrink, constraints

14. Treat `width`/`height` on a flex item as a suggestion (the hypothetical
    size). To say "this should be N px wide" use `flex-basis`, which wins over
    `width` and, unlike `width`, cannot push the item below its min-content
    size. [src: css-for-js/04-flexbox/04-grow-shrink-basis#takeaways] [src: video:506531531@2:07] [src: video:506531531@3:23]
15. Never write `width` on a flex item that also uses the `flex` shorthand:
    the shorthand sets `flex-basis` to 0 (or whatever you give it) and the
    `width` silently stops working, whatever the source order. Either use the
    longhand `flex-basis`, or write all three values in the shorthand
    (`flex: 0 999999 250px`).
    [src: css-for-js/04-flexbox/07-shorthand-gotcha] [src: video:510430173@0:00] [src: video:510430173@2:14]
16. For equal-width columns whatever their content (newspaper columns, split
    panes) use `flex: 1`, not `flex-grow: 1`; also set `width: 100%` on images
    inside so they scale with the column instead of imposing their intrinsic
    width. The spec recommends the shorthand over separate grow/shrink.
    [src: css-for-js/04-flexbox/05-flex-shorthand#cat-newspaper] [src: video:506592928@1:15] [src: video:506592928@2:06] [src: video:506592631@3:18]
17. To keep a content area at full size while a sidebar absorbs shrinkage,
    `flex-grow: 1` on main and a huge `flex-shrink` (e.g. 1000000) on the
    sidebar. Both still shrink, but at a 1,000,000:1 ratio, until the sidebar
    reaches its minimum content size.
    [src: css-for-js/04-flexbox/04-grow-shrink-basis#sidebar] [src: video:506532945@0:00] [src: video:506532945@0:55]
18. Stop a fixed-size child (avatar, icon) squashing into an oval with
    `flex-shrink: 0`. It beats `min-width: 40px` on intent: `min-width` says
    "may grow", `flex-shrink: 0` says "must not shrink below its size".
    [src: css-for-js/04-flexbox/04-grow-shrink-basis#alert] [src: video:506532713@0:00]
19. Clamp proportional columns with `min-width`/`max-width`: `flex-basis`
    respects them, so `flex: 1` and `flex: 2` give the 1:3 split while
    `max-width` caps each, with `justify-content: center` to centre the capped
    pair. [src: css-for-js/04-flexbox/06-constraints#sidebar-layout] [src: video:510438317@0:00]
20. If `flex-shrink` seems to do nothing, check hypothetical sizes. An empty
    `flex: 1` child has a hypothetical size of 0, so the algorithm is in the
    "grow" regime and shrink ratios are ignored. Give the children
    `flex-basis` values whose sum exceeds the point where the shrink must
    start (e.g. 500px main + 250px sidebar), then use a high `flex-shrink`
    plus `min-width` on the one that must hold. Never rely on content filling
    the box.
    [src: css-for-js/04-flexbox/06-constraints#facebook-style-layout] [src: video:510430411@2:40] [src: video:510430411@3:55] [src: video:510430411@5:05]
21. A column that overflows at narrow widths is stopped by its longest
    unbreakable word (min-content floor). `min-width: 0` lets it ignore the
    floor but lets content spill out; it is a diagnostic tool. The real fixes
    are `flex-wrap` or a media query.
    [src: css-for-js/04-flexbox/05-flex-shorthand#cat-newspaper] [src: video:658794396@0:48] [src: video:658794396@1:51] [src: video:658794396@3:08]
22. Do not hardcode pixel heights on flex bars (header 72px, superheader
    40px). Larger user font sizes or extra content overflow them. Use
    `min-height`, `rem`, or no height and let padding define it.
    [src: css-for-js/04-flexbox/14-workshop-solution#exercise-1-superheader] [src: video:544361936@2:35] [src: video:544361936@3:36]

### Wrapping

23. Make a breakpoint-free responsive row with `flex-wrap: wrap` and a
    meaningful `flex-basis`: an item that would shrink below its basis wraps
    instead. Add `max-width` so a lone item on the last row does not balloon,
    and accept that rows size independently. If you need perfectly aligned
    rows, use Grid.
    [src: css-for-js/04-flexbox/08-wrapping] [src: video:510429840@1:19] [src: video:510429840@2:36] [src: video:509588077@7:42]
24. A "deconstructed pancake" (fixed-size cards that tile and centre) is
    `flex: 0 1 <basis>` + `flex-wrap: wrap` + `justify-content: center`;
    keeping shrink at 1 lets cards squeeze only when they are down to a
    single column.
    [src: css-for-js/04-flexbox/08-wrapping#deconstructed-pancake] [src: video:510463324@0:00] [src: video:510463324@1:15]
25. For a card grid in flex, use `min-width` (firm) with `flex-grow: 1`
    rather than `flex: 1`: `flex: 1` (shrink 1, basis 0) squeezes cards tiny
    and never wraps, whereas a min-width plus grow sets the ideal size first,
    wraps, then grows the cards to fill each row. Put the flex sizing on a
    wrapper around each card and make the image `width: 100%`.
    [src: css-for-js/04-flexbox/14-workshop-solution#part-a-grid-layout-with-flexbox] [src: video:509588077@0:00] [src: video:509588077@2:07] [src: video:509588077@5:50] [src: video:509588077@6:45]

### Order and accessibility

26. Reordering with `row-reverse`/`column-reverse` is visual only. Keyboard
    and screen-reader order still follows the DOM, so use it to put the
    important block first in the DOM (table of contents, main content before a
    sidebar) and flip it back visually. Expect start/end to flip too, so items
    may hug the other edge unless something grows. Never fix tab order with
    positive `tabindex`.
    [src: css-for-js/04-flexbox/10-ordering#flipping-flex-direction] [src: css-for-js/04-flexbox/10-ordering#table-of-contents] [src: video:513160445@0:57] [src: video:513160445@2:13] [src: video:509587174@1:17] [src: video:509587174@2:35]
27. Skip `order` and `wrap-reverse`; Grid handles complex ordering better.
    [src: css-for-js/04-flexbox/10-ordering#other-mechanisms]

### Interactions and recipes

28. Sticky not sticking in a flex row? The item is stretched to the full
    height of the container, leaving no room to move. Add
    `align-self: flex-start` to the sticky item (or a `height` on it, which
    defeats the stretch; the course prefers the alignment fix).
    [src: css-for-js/04-flexbox/12-recipes#sticky-sidebar] [src: video:512674804@0:00] [src: video:512674804@1:18]
29. Do not put `position: absolute/fixed` on something and expect `flex`
    properties on it to matter. Positioned layout wins and the container acts
    as if the child does not exist. Relative positioning is the compatible
    exception.
    [src: css-for-js/04-flexbox/11-flex-interactions#positioned-flex-children]
30. Combine modes when one is not enough: "first column sets the container's
    height, second column scrolls" is `height: 0` on the second column,
    `overflow: auto` on the *parent*, and `position: sticky; top: 0` on the
    first column. Scrolling then works anywhere in the box, unlike the
    absolute-positioning alternative.
    [src: css-for-js/04-flexbox/11-flex-interactions#combining-layout-modes] [src: video:512674281@1:17] [src: video:512674281@2:24] [src: video:512674281@3:42]
31. Holy Grail: two flex containers, because flex is one-dimensional. Outer
    column (header, body, footer) with `flex: 1` on the body; the body is a
    row with `flex: 1` (or 3/5) in the middle and fixed-proportion nav/aside.
    [src: css-for-js/04-flexbox/12-recipes#holy-grail-layout] [src: video:512675025@1:15] [src: video:512675025@2:08]
32. Build two near-identical components when two layouts differ a lot
    (wide and narrow sidebar) but share the data source, and toggle between
    them with `display: none` / `revert` media queries. Avoid duplicating the
    data, not the styles.
    [src: video:562291194@1:18] [src: video:562291194@2:38] [src: video:562291194@4:12]

### Working process (workshop practice)

33. Work top-down and outside-in: choose the flex container, then children,
    then fine details; measure spacing from the design and set side padding
    explicitly. Use `align-items: center` when text size is uniform and
    `baseline` when it is not; find each component with devtools first.
    [src: css-for-js/04-flexbox/13-workshop#project-introduction] [src: video:512673880@0:00] [src: video:509534779@0:00] [src: video:509534779@2:36] [src: video:510858227@0:00]
34. Nudge optically misaligned icons (a magnifier with an off-centre ring)
    with a tiny `transform: translateX(-2px)` instead of fiddling margins.
    [src: video:509534357@4:11] [src: video:509587596@0:00]
35. Apply per-variant flags via composed styled-components
    (`SaleFlag = styled(Flag)`) rather than ternaries inside one component.
    [src: css-for-js/04-flexbox/14-workshop-solution#part-b-price-and-flag-touches] [src: video:509587596@7:51]

## Patterns

```css
/* 1. Centre inside a defined-height wrapper */
.center { display: flex; justify-content: center; align-items: center; min-height: 100svh; }

/* 9. Header: logo left, the rest pushed right */
.header { display: flex; align-items: center; gap: 24px; }
.header .logo { margin-right: auto; }

/* 13. True-centre nav between uneven sides */
.side { flex: 1; }          /* wrap logo in .side; add an empty .side on the right */

/* 15/16. Safe sizing with longhands */
.col { flex: 1; }                 /* equal columns, basis 0 */
.rail { flex: 0 999999 250px; }   /* grow 0, shrink hard, basis 250 */

/* 23-25. Wrapping card grid */
.grid { display: flex; flex-wrap: wrap; gap: 32px; }
.grid > .card { min-width: 275px; flex-grow: 1; }
.card img { width: 100%; }
```

```css
/* 28. Sticky sidebar in a flex row */
.layout { display: flex; gap: 32px; }
.layout > nav { position: sticky; top: 0; align-self: flex-start; }

/* 30. First column sizes the box, second scrolls */
.panel { overflow: auto; }
.panel > .col:first-child { position: sticky; top: 0; }
.panel > .col:last-child { height: 0; }
```

## Gotchas

- `justify-content` vs `align-items`: the names cannot be derived; they
  stick with practice. Items are positioned individually, content as a group.
  [src: video:505370212@2:09] [src: video:551643210@0:46]
- Browsers disagree on baseline alignment with *empty* inputs (older Safari,
  fixed in Safari 26); a placeholder of a single space keeps it working.
  [src: css-for-js/04-flexbox/03-alignment-tricks#baseline-alignment]
- `flex-shrink` has no effect once items are at their minimum content size;
  cranking it up will not stop overflow.
  [src: video:506531531@7:01]
- `flex-grow` has no effect when there is no free space; unequal columns stay
  unequal until you switch to `flex: 1`.
  [src: video:506592631@0:00] [src: video:506531531@5:45]
- In a flex row, a stretched `<img>` is distorted and an image child will
  not shrink below its intrinsic width. See images-and-media.
  [src: video:559741741@0:00]
- Reversed directions flip `flex-start`/`flex-end` too, so items appear
  right-aligned until something grows.
  [src: css-for-js/04-flexbox/10-ordering#flipping-flex-direction]
- Margin collapse never happens inside a flex container, and `z-index` works
  on flex children without `position`.
  [src: css-for-js/04-flexbox/11-flex-interactions#margin-collapse] [src: css-for-js/04-flexbox/11-flex-interactions#flexbox-and-z-index]
- Text truncation with ellipsis does not work on flex items; flex is not
  built for line-box truncation. Make the items inline in a Flow container
  instead. [src: video:558765730@1:14]
- Media-query toggles on a component wrapper do not reach portalled
  content (Reach UI dialogs render outside your tree); put the query on the
  overlay itself. [src: video:562291194@25:49]
- An explicit `height` on a child overrides cross-axis `stretch`; that is why
  constraining the nav's height also makes a sticky sidebar work.
  [src: css-for-js/04-flexbox/12-recipes#sticky-sidebar]

## Exercises worth redoing

- Dialog actions, Centered, Equally-spaced nav items.
  [src: css-for-js/04-flexbox/02-cardinality#dialog-actions] [src: css-for-js/04-flexbox/02-cardinality#centered] [src: css-for-js/04-flexbox/02-cardinality#equally-spaced-nav-items]
- Centered AND baseline; Conversation (chat UI).
  [src: css-for-js/04-flexbox/03-alignment-tricks#centered-and-baseline] [src: css-for-js/04-flexbox/03-alignment-tricks#conversation]
- Sidebar and Alert (grow/shrink).
  [src: css-for-js/04-flexbox/04-grow-shrink-basis#sidebar] [src: css-for-js/04-flexbox/04-grow-shrink-basis#alert]
- Cat Newspaper (and its addendum video).
  [src: css-for-js/04-flexbox/05-flex-shorthand#cat-newspaper]
- Sidebar layout; Facebook-style layout (hard; revisit the solution video).
  [src: css-for-js/04-flexbox/06-constraints#sidebar-layout] [src: css-for-js/04-flexbox/06-constraints#facebook-style-layout]
- Deconstructed Pancake. [src: css-for-js/04-flexbox/08-wrapping#deconstructed-pancake]
- Superheader and Photo viewer.
  [src: css-for-js/04-flexbox/09-gaps#superheader] [src: css-for-js/04-flexbox/09-gaps#photo-viewer]
- Table of contents (tab order).
  [src: css-for-js/04-flexbox/10-ordering#table-of-contents]
- Combining layout modes; Holy Grail; Sticky sidebar; Overstuffed.
  [src: css-for-js/04-flexbox/11-flex-interactions#combining-layout-modes] [src: css-for-js/04-flexbox/12-recipes#holy-grail-layout]
- Workshop: Sole&Ankle (superheader, header, shell, sneaker grid, price/flag).
  [src: css-for-js/04-flexbox/13-workshop] [src: css-for-js/04-flexbox/14-workshop-solution]
- Interactive review blog post (external).
  [src: css-for-js/04-flexbox/10-review]

## Sources

- kb/courses/css-for-js/04-flexbox/01-hello-world.md through
  14-workshop-solution.md (15 lessons, including 10-ordering and 10-review)
- kb/videos/505370926.md, 505370212.md, 505370161.md, 505370047.md,
  505369580.md, 506532110.md, 505369264.md, 506531531.md, 506532945.md,
  506532713.md, 506592631.md, 506592928.md, 658794396.md, 510438317.md,
  510430411.md, 510430173.md, 510429840.md, 510448773.md, 510463324.md,
  510858833.md, 510859348.md, 510858227.md, 513160445.md, 512674281.md,
  512675025.md, 512674804.md, 512674159.md, 512673880.md, 509534779.md,
  509534357.md, 509587174.md, 509588077.md, 509587596.md, 551643210.md,
  562291194.md
