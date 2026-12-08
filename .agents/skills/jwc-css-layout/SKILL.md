---
name: jwc-css-layout
description: "CSS layout rules from Josh W Comeau's 'CSS for JavaScript Developers': box model, margin collapse, Flow sizing, Flexbox, Grid, positioning, stacking contexts, overflow, media and container queries, responsive images. Use when writing or reviewing CSS (incl. styled-components, CSS Modules, Tailwind) for page structure, spacing, centering, columns, overlays or responsive variants, and when debugging 'extra space', 'margin moved the parent', 'height: 100% does nothing', 'width: 100% overflows', 'absolute child escaped its card', 'sticky does not stick', 'z-index does nothing', 'horizontal scrollbar on mobile', 'image stretched in flex', 'grid column overflows', 'flex width ignored'. Not for color, typography, selectors or styled-components API (jwc-css-styling), animation (jwc-animation) or React portals and state (jwc-react-patterns)."
---

# jwc-css-layout

Layout rules from Josh W Comeau's CSS course, restated for use while coding.
Rule ids come from the full rules index and the course KB, which live in the Josh-W-Comeau harvest project on the author's main machine (not bundled); each rule has a *why* and `[src:]` citations. Read a reference file only when the task
touches that area.

## Rules index

**Box model, Flow, heights, margin collapse** (`references/box-model-and-flow.md`)

- cascade-1 global `border-box`, never flipped per element.
- box-1 `px` padding, `rem` font size and text-block spacing.
- box-9 components carry no outer margin; parent owns spacing; zero the last trailing margin.
- box-6 negative margins for pull-outs and full-bleed rows; `transform` when only one element moves.
- flow-1 `display: block` on `img`/`video`; flex parent for inline whitespace gaps.
- flow-4 `width: auto`, not `100%` + margin; `fit-content` to hug content.
- flow-6 max-width wrapper = `max-width` + `margin-inline: auto` + padding.
- height-1 no fixed heights on content containers or bars.
- height-2 `height: 100%` chain on html/body/root, `min-height: 100%` wrapper, flex column + `margin-top: auto` footer.
- height-3 `height: 100vh;` then `height: 100svh;`.
- collapse-1 block margins collapse in flow (not flex/grid): padding for inner edges, no `<br>`, largest + most negative.
- box-10 debug with the box-model overlay, grid inspector and ancestor scan.

**Flexbox** (`references/flexbox.md`)

- flex-1 `justify-content` primary, `align-items` cross; centering wrapper needs a height.
- flex-2 `align-items: baseline` for mixed text; `align-self` per child.
- flex-3 `gap`; auto margins push groups; `flex: 1` side wrappers / `1fr auto 1fr` for true center.
- flex-4 `flex` shorthand or `flex-basis`, never `width` with `flex`; `flex: 1` equal columns; `flex-shrink: 0` fixed children.
- flex-5 wrapping card grid = `flex-wrap` + `min-width` + `flex-grow: 1`, not `flex: 1`.
- flex-6 reverse/order/dense are visual only; DOM order = reading order.

**Grid** (`references/grid.md`)

- grid-1 columns only, `fr`/`auto` tracks, `repeat` + `gap`, `minmax(0, 1fr)` against blowout.
- grid-2 `grid-template-areas` for pages, every child assigned; lines/`1 / -1` for spans; full-bleed column.
- grid-3 `*-content` moves tracks, `*-items`/`*-self` move items; `place-content: center`; `align-items: start`.
- grid-4 `repeat(auto-fill, minmax(min(X, 100%), 1fr))`; `auto-fit` only to stretch few items.
- grid-5 subgrid with reserved spans and an `@supports` fallback.

**Positioned layout and stacking** (`references/positioned-and-stacking.md`)

- position-1 `position: relative` on the anchor parent; offsets from the padding edge.
- position-2 absolute only for floating UI; size it; omit an axis to keep flow position.
- position-3 `inset: 0` + size + `margin: auto` centering; flex centering for overflowing children.
- position-4 fixed breaks under `transform`/`filter`/`will-change` ancestors.
- position-5 sticky checklist: edge, tall parent, no overflow ancestor (`clip`), `align-self: flex-start`.
- stack-1 DOM order first; `z-index` only on positioned/flex/grid children; find the stacking context.
- stack-2 `isolation: isolate` per layered component and on the app root; portal overlays.

**Overflow and hidden content** (`references/overflow-and-hiding.md`)

- overflow-1 `auto` if it might, `scroll` if it will; comment every `hidden`.
- overflow-2 `clip` for cosmetic/one-axis cropping; `hidden` only for a scroll container; `relative` on scrollers.
- overflow-3 scroll rows and ellipsis = inline children + `white-space: nowrap` in a block.
- overflow-4 scrollburglar hunt; backstop `overflow-x: clip` on `html`.
- overflow-5 `display: none` / `visibility: hidden` / `opacity` / `.visually-hidden` / `aria-hidden` + `inert` by semantics.

**Responsive** (`references/responsive.md`)

- responsive-1 viewport meta, no zoom lock, real-device testing.
- responsive-2 one query direction, nested, in `rem`, broadest first.
- responsive-3 few breakpoints in dead zones, stored once, shared across components.
- responsive-4 `(hover: hover) and (pointer: fine)`; preference queries; `display: none` / `revert` swaps.
- responsive-5 container queries (`inline-size`, `min-width`) inside columns; `@supports` groups.

**Images and media** (`references/images-and-media.md`)

- media-1 meaningful `alt`; `alt=""` only for decoration.
- media-2 `object-fit: cover` when both sizes are fixed; `aspect-ratio` with `@supports` fallback.
- media-3 never a direct flex/grid child: wrapper + `width: 100%`; `max-width: min(28rem, 100%)`.
- media-4 `srcset` for density, `<picture>` for formats, backgrounds only for wallpaper.

## How to apply

Writing layout code:

1. Reset: cascade-1 present; logical properties on new projects (reference).
2. Structure first: wrapper (flow-6), full-height chain (height-2), section padding on the element that owns the background; details last.
3. Pick the layout mode per parent: Flow for text, Flexbox for one axis (flex-1..5), Grid for two (grid-1..4); never `position` to fake either (position-2).
4. Spacing: `gap` or padding on parents (box-9, collapse-1); `px` padding, `rem` text spacing (box-1).
5. Sizing: no fixed heights (height-1); `flex-basis`/`flex` not `width` (flex-4); `fr`/`minmax(0, 1fr)` not `%` (grid-1).
6. Media: wrapper + `width: 100%`, `object-fit`, `alt` (media-1..3).
7. Overlays: anchor parent (position-1), `inset: 0` centering (position-3), portal + `isolation: isolate` (stack-2).
8. Responsive: one direction, `rem`, shared breakpoints (responsive-2, 3); container queries inside columns (responsive-5); hover gated (responsive-4).

Reviewing layout code, flag:

- `width: 100%` on a block with margins (flow-4); `width` beside `flex` (flex-4); `flex: 1` on wrapping cards (flex-5).
- `height: 100%` with no definite ancestor (height-2); `100vh` without `svh` (height-3); `px` heights on bars (height-1).
- `img` as a direct flex/grid child or without `alt` (media-1, media-3).
- `overflow: hidden` without a comment, or above a `sticky` element (overflow-1, overflow-2, position-5).
- `z-index: 9999`, or `z-index` in Flow (stack-1); `opacity: 0` hiding a control (overflow-5).
- Outer margin on a reusable component (box-9); `<br>` spacing (collapse-1).
- `px` media queries, mixed `min`/`max` directions, `:hover` without a hover query (responsive-2, responsive-4).
- `order`, `row-reverse` or `dense` that breaks tab order (flex-6).

## Debug recipes (symptom -> rule)

- Unexplained space: box-10, then flow-1 (inline magic space / whitespace), collapse-1 (collapsed child margin).
- Margin moved the parent instead of the child: collapse-1.
- `height: 100%` / `min-height: 100%` / `fr` row / flex centering does nothing: height-2.
- Element overflows by its margin: flow-4. `width` on a flex item ignored: flex-4.
- Absolute child escaped its card or sits on the border: position-1; `overflow: hidden` on the card does
  not clip it either: same cause, the card is not its containing block (overflow-2).
  [src: css-for-js/02-rendering-logic-2/14.3-positioned-layout#overflow-and-containing-blocks]
- Parent collapsed around an absolute child: position-2.
- Fixed element scrolls away or is clipped: position-4 (ancestor `transform`/`filter`).
- Sticky does not stick / stops early / stretched: position-5.
- `z-index` does nothing, header pokes over the modal: stack-1, stack-2.
- Horizontal scrollbar on mobile: overflow-4 (suspects: `100vw`, fixed-width images, negative-margin
  pull-outs); tooltip clipped by a scroller: overflow-2.
  [src: css-for-js/05-responsive-css/11-viewport-units#the-desktop-scrollbar-issue]
- Ellipsis not working: overflow-3 (flex item, not a line box); flex item refusing to shrink below its
  longest word (min-size = min-content): `min-width: 0` (flex-4). [src: video:506531531@0:00]
- Image stretched, squashed or refusing to shrink in flex: media-3; distorted in a fixed box: media-2.
- Grid column or scroller overflows the grid, even a single-column one: grid-1 (`minmax(0, 1fr)`); a child's
  `inline-size: 100%` collapses inside a grid item: grid-1 (`min(100cqi, Nrem)`); line-clamped text shows extra lines, or a
  measured item is taller than its content: grid-3 (`align-items: start`).
- Subgrid children pile up and overlap: grid-5 (missing `grid-row: span N`).
- Cards tiny instead of wrapping: flex-5. Two cards enormous in a fluid grid: grid-4 (`auto-fit`).
- Hover stuck after tap: responsive-4. Layout cramped when the user enlarges fonts: responsive-2 (`rem` queries), box-1.

## References (read on demand)

- `references/box-model-and-flow.md`: box-sizing, padding/border/outline, margins, widths, heights, margin-collapse rule set, working method.
- `references/flexbox.md`: axes, alignment, grow/shrink/basis, wrapping, gaps, ordering, recipes (holy grail, sticky sidebar, combined modes).
- `references/grid.md`: tracks and lines, areas, alignment, fluid grids, blowout, full-bleed, dividers, sticky in grid, subgrid.
- `references/positioned-and-stacking.md`: containing blocks, absolute sizing, centering, fixed, sticky troubleshooting, stacking contexts, isolation, portals.
- `references/overflow-and-hiding.md`: overflow values, scroll containers, clip, scroll rows, scrollburglars, hiding content, visually-hidden.
- `references/responsive.md`: viewport, query writing, breakpoint table, hover/preference queries, container queries, feature queries, mobile modal/menu.
- `references/images-and-media.md`: alt text, object-fit/position, aspect-ratio, images in flex, srcset/picture, backgrounds.

Full notes with exercises (sibling skill `jwc-course-notes`, installed next to this one): `jwc-course-notes/topics/{css-box-model,flow-layout,css-cascade-and-inheritance,flexbox,css-grid,positioned-layout,overflow-and-hidden-content,responsive-css-and-queries,images-and-media}.md`.
