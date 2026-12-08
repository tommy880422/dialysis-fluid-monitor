# Positioned layout and stacking (jwc-css-layout)

Source note: `jwc-course-notes/topics/positioned-layout.md`. Rules: position-1..5,
stack-1, stack-2. Portals and modal libraries: jwc-react-patterns.

## Mental model

- `position` opts into Positioned layout, where elements may overlap;
  `static` means "not positioned". `relative` stays in flow and shifts
  after layout (nothing else moves) and anchors descendants. `absolute`
  and `fixed` are incorporeal: siblings close ranks, a parent with only
  absolute children collapses. `sticky` keeps its space and pins only while
  its parent box is in view.
  [src: css-for-js/02-rendering-logic-2/01-positioning#relative-positioning-1]
  [src: css-for-js/02-rendering-logic-2/02-absolute#effect-on-layout]
  [src: css-for-js/02-rendering-logic-2/15-sticky#not-incorporeal]
- Containing block: the nearest ancestor using Positioned layout, measured
  from its padding edge; otherwise the initial containing block
  (viewport-sized box at the top of the document).
  [src: css-for-js/02-rendering-logic-2/04-containing-blocks]
- `display: block|inline` is meaningless on an absolute element (only
  `none` still hides it); its size is shrink-to-fit or whatever
  offsets/width you give. [src: video:612741161@2:08]
- Painting order: positioned elements paint above non-positioned ones;
  among equals later DOM order wins; a stacking context is compared as a
  unit against its neighbours like major/minor version numbers.
  [src: css-for-js/02-rendering-logic-2/07-stacking-contexts] [src: video:496500884@2:04]

## Relative and absolute (position-1, position-2)

```css
.card  { position: relative; }
.badge { position: absolute; top: 8px; left: -8px; border: inherit; border-radius: 4px 1em 1em 4px; }
.menu  { position: absolute; inset: auto 0 0; transform: translateY(calc(100% - 8px)); }
```

- Decorations: negative offsets overhang, `border: inherit` keeps a border
  colour change in one place; pill ends use a length of half the height
  (`em` to follow the element's font size, `rem` for the user's).
  [src: css-for-js/02-rendering-logic-2/06-exercises#bubble-border]
  [src: css-for-js/02-rendering-logic-2/06-exercises#new-and-improved-flag] [src: video:769097706@3:22]
- Over-constrained (width + all four offsets): top/left win quietly; do
  not rely on it. [src: video:612733652@0:00]
- A floating menu: dumb list + wrapper with `left/right/bottom: 0` and
  `translateY(100%)` (percentage translate measures the element's own
  height). [src: video:592875959@3:22]
- Subtitle under a centered title in a flex column: wrap both in one div,
  or make the subtitle absolute with no offsets so it keeps its flow
  position but stops influencing the container width.
  [src: video:673975893@2:13]
- Absolute with no offsets will not line-wrap at the right edge.
  [src: css-for-js/02-rendering-logic-2/02-absolute#default-placement]

## Centering (position-3)

```css
.dialog { position: fixed; inset: 0; width: 20rem; height: 12rem; margin: auto; }
```

- `inset: 0` keeps it centered as long as it fits; the four-property form
  is only needed for IE. Still the right tool for modals and drawers, since
  it needs no help from the parent's layout mode.
  [src: css-for-js/02-rendering-logic-2/03-centering-trick] [src: video:612733652@1:16]

## Fixed (position-4)

- Fixed ignores ancestors and anchors to the viewport, unless an ancestor
  has `transform`, `filter` or `will-change`, in which case it behaves
  like `absolute` (and an `overflow: hidden` on that ancestor clips it
  again). [src: css-for-js/02-rendering-logic-2/13-fixed#incompatibility-with-certain-css-properties]
- A nudge `transform` belongs on the fixed element itself, never on a
  broad wrapper. [src: video:596727551@1:18]
- Catalog QA: to demo or test `fixed` inside a page, put a `transform` on a
  fake window so it becomes the containing block ("viewport"); a nested
  wrapper transform then reproduces the bug. A fixed element inside a
  scroller whose containing block is an ancestor of that scroller does not
  scroll with it.
- Fixed elements have zero width unless you give `width` or `left`+`right`.
  [src: video:496972536@1:17]
- Fixed aligned to a centered column: `left: 50%` plus a percentage nudge;
  `top`+`bottom` give it a definite height. [src: video:496958127@3:12]

## Sticky (position-5)

```css
.header  { position: sticky; top: -16px; height: 66px; padding-top: 16px; }  /* 16px cushion */
.sidebar { position: sticky; top: 0; align-self: flex-start; }
.toast   { position: sticky; top: calc(100vh - 50px); height: 50px; }        /* pin once scrolled into view */
.shell   { overflow: clip; }                                                 /* instead of hidden */
```

- Offsets define the stick point, not a displacement: a positive `top`
  moves the stick point inward; a negative one with matching padding gives
  a cushion. [src: css-for-js/02-rendering-logic-2/15-sticky#offset] [src: video:497008908@1:06]
- A sticky child never leaves its parent's box ("section headings that
  stop before the next"): make the parent bigger, lift the sticky element
  to a taller ancestor, or stick the whole header. Outline the parent to
  debug. [src: css-for-js/02-rendering-logic-2/15-sticky#stays-in-their-box]
  [src: css-for-js/02-rendering-logic-2/16-sticky-exercises]
- `bottom`/`right` only hold an element while scrolling back; they do
  nothing when it starts off-screen below. [src: video:646216312@2:19]
- `top: -1px` cures Chrome's hairline gap.
  [src: css-for-js/02-rendering-logic-2/17-troubleshooting#theres-a-thin-gap-above-my-sticky-header]
- Safe on iOS, Android and in tables now.
  [src: css-for-js/02-rendering-logic-2/15-sticky#sticky-positioning-and-browser-support]
- Keeping `overflow: hidden` *and* sticky: change the design, switch
  clipping on only at the widths that need it, or (legacy) layer two
  copies with `pointer-events: none` on the sticky layer.
  [src: video:541321717@3:19] [src: video:541322571@7:21]

## Overflow interplay

- An absolute child is clipped or scrolled only by a scroll container it
  is contained within; give the scroller `position: relative` or move the
  containing block above it (relative outer wrapper, scroller inside,
  absolute tooltip), compute coordinates with JS, or portal.
  [src: css-for-js/02-rendering-logic-2/14.3-positioned-layout#overflow-and-containing-blocks]
- Fixed elements are never clipped or counted for scrollbars by a normal
  ancestor. [src: css-for-js/02-rendering-logic-2/14.3-positioned-layout#fixed-positioning]

## Stacking contexts (stack-1, stack-2)

```css
.pricing { isolation: isolate; }   /* children may use any z-index internally */
#root    { isolation: isolate; }   /* portalled overlays win by DOM order */
```

- Creators: positioned + `z-index`; `fixed`/`sticky`; `opacity < 1`;
  `transform`, `filter`, `clip-path`, `perspective`; `mix-blend-mode`;
  `z-index` on a flex/grid child; `isolation: isolate`. A stray
  `opacity: 0.99` is a classic cause of the header over the modal.
  [src: css-for-js/02-rendering-logic-2/07-stacking-contexts#creating-new-contexts]
- `auto` equals 0, a small step above is enough; skip negative values.
  Removing a `z-index` can fix a bug (a `main` with `z-index` trapped its
  tooltip). [src: css-for-js/02-rendering-logic-2/07-stacking-contexts#negative-z-indexes] [src: video:496500884@3:01]
- Inspect with the CSS Stacking Context Inspector extension.
  [src: css-for-js/02-rendering-logic-2/07-stacking-contexts#debugging-stacking-contexts]
- `isolation: isolate` beats `position: relative; z-index: 1` because it
  commits to no number. [src: css-for-js/02-rendering-logic-2/08-reducing-z-index#isolated-stacking-contexts]
- In Flow, text paints above sibling backgrounds; once both siblings are
  positioned it no longer floats forward.
  [src: css-for-js/02-rendering-logic-2/07-stacking-contexts]
- Portals: a portalled dialog can still lose to a header with `z-index` if
  the app root is not isolated; native `<dialog>` has rough edges
  (tooltips inside it). [src: video:579403125@9:38] [src: css-for-js/02-rendering-logic-2/10-portals]
