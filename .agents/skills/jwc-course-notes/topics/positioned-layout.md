---
topic: positioned-layout
title: "Positioned layout: relative, absolute, fixed, sticky, containing blocks, stacking contexts and z-index"
courses: [css-for-js]
lessons:
  - css-for-js/02-rendering-logic-2/01-positioning
  - css-for-js/02-rendering-logic-2/02-absolute
  - css-for-js/02-rendering-logic-2/03-centering-trick
  - css-for-js/02-rendering-logic-2/04-containing-blocks
  - css-for-js/02-rendering-logic-2/05-dom-puzzle
  - css-for-js/02-rendering-logic-2/06-exercises
  - css-for-js/02-rendering-logic-2/07-stacking-contexts
  - css-for-js/02-rendering-logic-2/08-reducing-z-index
  - css-for-js/02-rendering-logic-2/10-portals
  - css-for-js/02-rendering-logic-2/13-fixed
  - css-for-js/02-rendering-logic-2/14.3-positioned-layout
  - css-for-js/02-rendering-logic-2/15-sticky
  - css-for-js/02-rendering-logic-2/16-sticky-exercises
  - css-for-js/02-rendering-logic-2/17-troubleshooting
videos: [612741161, 612733652, 496419845, 769097706, 496500884, 579403125, 596727551, 497008908, 497008584, 646216312, 673975893, 592875959]
related: [flow-layout, overflow-and-hidden-content, react-context-modals-and-portals, css-grid]
skill: jwc-css-layout
status: draft
---

# Positioned layout: relative, absolute, fixed, sticky, containing blocks, stacking contexts and z-index

## Mental model

- `position` opts an element into the *Positioned* layout mode, whose
  defining trait is that elements may overlap. `static` (the default) just
  means "not using Positioned layout"; `position: initial` opts back out.
  Each value is a mini-algorithm of its own.
  [src: css-for-js/02-rendering-logic-2/01-positioning]
- `relative` is the odd one: the element stays in flow (it keeps its
  display behaviour and its space), and `top/left/right/bottom` shift it
  *after* layout, so nothing else moves. Its second job is to act as an
  anchor for descendants. [src: css-for-js/02-rendering-logic-2/01-positioning#relative-positioning-1]
  [src: video:612741161@1:17]
- `absolute` and `fixed` are "incorporeal": layout pretends they do not
  exist, so siblings close ranks and a parent whose only child is absolute
  collapses as if empty. Without an anchor (no offsets) they stay at their
  natural in-flow spot. [src: css-for-js/02-rendering-logic-2/02-absolute#effect-on-layout]
  [src: css-for-js/02-rendering-logic-2/02-absolute#default-placement]
- Offsets for an absolute element are measured from its **containing
  block**: the nearest ancestor that itself uses Positioned layout
  (relative, absolute, fixed or sticky), measured from that ancestor's
  padding edge. With no such ancestor it falls back to the initial
  containing block (viewport-sized box at the top of the document).
  Direct parents do not count unless positioned.
  [src: css-for-js/02-rendering-logic-2/04-containing-blocks]
- `fixed` ignores ancestors entirely and anchors to the viewport, unless
  an ancestor has `transform`, `filter` or `will-change`, in which case that
  ancestor becomes its containing block and it behaves like `absolute`.
  [src: css-for-js/02-rendering-logic-2/13-fixed#incompatibility-with-certain-css-properties]
- `sticky` stays in flow (takes real space) and acts relative until its
  `top/left/...` threshold hits, then pins like fixed, but only while its
  parent box is still in view; the offsets define the stick point, not a
  displacement. [src: css-for-js/02-rendering-logic-2/15-sticky#not-incorporeal]
  [src: css-for-js/02-rendering-logic-2/15-sticky#offset]
- Painting order: positioned elements paint above non-positioned ones;
  among equals, later DOM order wins; `z-index` reorders only within one
  **stacking context**. A new context is a self-contained layer group that
  is compared as a unit against its neighbours, like major/minor version
  numbers (`1.999999` is still below `2.0`).
  [src: css-for-js/02-rendering-logic-2/07-stacking-contexts] [src: video:496500884@1:15]
  [src: video:496500884@2:04]
- Different layout modes read different properties: `display: block|inline`
  is meaningless on an absolute element (only `none` still hides it), and
  its size comes from shrink-to-fit or from the offsets/width you give it.
  [src: video:612741161@0:00] [src: video:612741161@2:08]

## Rules of thumb

### Relative and absolute

1. Shift an element visually without disturbing neighbours with
   `position: relative` + offsets; use margin only when siblings should
   reflow around the move. Why: relative displacement happens after layout,
   margin participates in it (and can also resize the element).
   [src: css-for-js/02-rendering-logic-2/01-positioning#relative-positioning-1]
2. Whenever an absolute child must anchor to a particular parent, put
   `position: relative` on that parent even if it will not move. Why:
   absolute elements skip non-positioned ancestors and silently anchor to
   the viewport, which shows up as the child "escaping" its card.
   [src: css-for-js/02-rendering-logic-2/04-containing-blocks]
   [src: video:496419845@1:39] [src: video:769097706@0:00]
3. Use absolute positioning for things that should float without affecting
   layout (tooltips, dropdowns, decorative flourishes, stacked decks). When
   the parent needs to size around the element, or you keep fighting a
   collapsed parent, switch to Flexbox/Grid instead. Why: out-of-flow is
   the whole point of the mode; there is no CSS way to keep the parent from
   collapsing.
   [src: css-for-js/02-rendering-logic-2/02-absolute#effect-on-layout]
   [src: css-for-js/02-rendering-logic-2/02-absolute#collapsing-parents]
4. Do not bother setting `display` on an absolute (or fixed/sticky)
   element and size it explicitly: give `width`, or both `left` and `right`
   to make it stretch. Without either it shrinks to its content but stops
   growing at the containing block's edge, then wraps. Why: absolute
   elements obey the offsets and sizes you set over their content, and let
   unbreakable content overflow rather than resize the box.
   [src: css-for-js/02-rendering-logic-2/02-absolute#absolute-sizes]
   [src: video:612741161@4:25]
5. Omit the offsets on an axis when the element should keep its natural
   in-flow position on it (dropdown directly under its trigger); set only
   the axis you want to change. Why: an unanchored absolute/fixed element
   "inherits" its flow position and still stays out of the layout maths.
   [src: css-for-js/02-rendering-logic-2/02-absolute#default-placement]
   [src: video:592875959@3:22]
6. Remember that offsets ignore the containing block's padding: `top: 0;
   left: 0` hugs the padding edge (against the border), not the content
   box. Add the padding amount to the offset, or use a nested wrapper, when
   you want it aligned with in-flow content. Why: padding is a Flow-layout
   concept and absolute elements are out of flow.
   [src: css-for-js/02-rendering-logic-2/04-containing-blocks]
7. Decorative overlays (flags, badges, bubble borders): pair the
   decoration's absolute position with a relative card, use negative
   offsets to overhang, and use `border: inherit` on the decoration so a
   border colour change on the parent is only edited once. Why: keeps the
   decoration glued to the card regardless of what surrounds it.
   [src: css-for-js/02-rendering-logic-2/06-exercises#bubble-border]
   [src: video:496419845@0:00] [src: video:769097706@0:00]
8. Round the end of a pill-shaped label with a length equal to half its
   height (`1em` for a 2-line-height label), never a percentage. Why:
   percentages are resolved against width and height separately, so any
   non-square box becomes an oval. Choose `rem` when the pill should track
   the user's font size, `em` when it should track the element's own
   `font-size`; keep tiny decorative corners in `px`.
   [src: video:769097706@2:03] [src: video:769097706@3:22]
   [src: css-for-js/02-rendering-logic-2/06-exercises#new-and-improved-flag]

### Centering and the inset property

9. Centre a fixed-size element in its containing block with the recipe:
   absolute + equal offsets on all four sides (ideally `0`) + explicit
   `width`/`height` + `margin: auto`. Why: auto margins are "hungry" and
   split the leftover space on both axes (in Flow they only work
   horizontally); use `0` offsets so it stays centred as long as it fits.
   [src: css-for-js/02-rendering-logic-2/03-centering-trick]
   [src: video:612733652@1:16]
10. Prefer `inset: 0` (or `inset: 25px`) over writing four edge
    properties. Why: same effect, less noise; supported everywhere except
    Internet Explorer, where the four-property form remains necessary.
    [src: css-for-js/02-rendering-logic-2/03-centering-trick#the-inset-property]
11. Keep using the absolute-centering trick for modals, drawers and dialogs
    even though Flexbox/Grid exist. Why: it needs no help from the parent's
    layout mode. For a menu that must be centred under a trigger even when
    wider than it, centre the child with Flexbox `justify-content: center`
    inside the absolute wrapper instead of `margin: auto`. Why: flex
    centring still works when the child overflows the parent; auto margins
    do not.
    [src: css-for-js/02-rendering-logic-2/03-centering-trick]
    [src: video:592875959@4:31]
12. If you give an absolute element a width AND all four offsets, expect
    the top/left pair to win; do not rely on it. Why: over-constrained
    boxes are resolved quietly towards the top-left origin.
    [src: video:612733652@0:00]

### Fixed

13. Use `position: fixed` for viewport-pinned UI (help buttons, overlays,
    centred modals). Why: it is immune to scrolling and ignores the
    containing-block chain, so it is predictable.
    [src: css-for-js/02-rendering-logic-2/13-fixed]
14. When a "fixed" element scrolls away like an absolute one, hunt for an
    ancestor with `transform`, `filter` or `will-change`. Run the lesson's
    ancestor-scan snippet in the console (select the right iframe context
    in CodePen-like tools), then: remove the property, move the transform
    onto the fixed element itself, swap `filter: drop-shadow` for
    `box-shadow`, or portal the fixed element out. Why: those properties
    make the ancestor the containing block, and in a large app there can be
    15-20 ancestors to scan.
    [src: css-for-js/02-rendering-logic-2/13-fixed#diagnosing-the-problem]
    [src: video:596727551@0:00] [src: video:596727551@1:18]

### Overflow interplay

15. If `overflow: hidden` does not clip an absolute child, make the parent
    its containing block with `position: relative`. Why: an absolute child
    is only clipped or scrolled by a scroll container that contains it.
    [src: css-for-js/02-rendering-logic-2/14.3-positioned-layout#overflow-and-containing-blocks]
16. To let a tooltip escape a scroll container, put the containing block
    *above* the scroll container (relative outer wrapper, scroller inside,
    absolute tooltip), compute its coordinates with JS, or portal it. Why:
    the tooltip is clipped only by scrollers it is contained within.
    Fixed elements are never clipped or counted for scrollbars by a normal
    ancestor, but a `transform` on that ancestor reverts them to absolute
    behaviour and clipping returns.
    [src: css-for-js/02-rendering-logic-2/14.3-positioned-layout#overflow-and-containing-blocks]
    [src: css-for-js/02-rendering-logic-2/14.3-positioned-layout#fixed-positioning]
    [src: video:592875959@9:12]

### z-index and stacking contexts

17. Before reaching for `z-index`, try ordering the DOM so the element that
    must be on top comes later and is positioned. Why: it avoids arbitrary
    numbers. Do not do this when the swapped elements are interactive:
    DOM order is tab order, so keyboard users get a jarring sequence.
    [src: css-for-js/02-rendering-logic-2/08-reducing-z-index#swapping-dom-order]
18. Use `z-index` only on positioned elements (or on flex/grid children,
    which honour it without `position`); expect no effect in Flow layout.
    Keep values small and skip negative values. Why: `auto` is equivalent
    to 0, a small step above it is enough, and negative values add
    complexity for little benefit.
    [src: css-for-js/02-rendering-logic-2/07-stacking-contexts#z-index]
    [src: css-for-js/02-rendering-logic-2/07-stacking-contexts#negative-z-indexes]
    [src: css-for-js/04-flexbox/11-flex-interactions#flexbox-and-z-index]
19. When a huge z-index "does nothing", stop raising it: find the ancestor
    that created a stacking context and compare that ancestor against the
    competitor instead. Why: z-index values are only compared among
    siblings of the same context, and a child can never escape its
    parent's layer. Inspect with the CSS Stacking Context Inspector
    extension.
    [src: css-for-js/02-rendering-logic-2/07-stacking-contexts#debugging-stacking-contexts]
    [src: video:496500884@0:00] [src: video:496500884@1:15]
20. Know what creates a stacking context so you do not create one by
    accident: positioned + `z-index`; `position: fixed|sticky`;
    `opacity < 1`; `transform`, `filter`, `clip-path`, `perspective`;
    `mix-blend-mode` other than normal; a `z-index` on a flex/grid child;
    `isolation: isolate`. Why: a stray `opacity: 0.99` or `transform` is a
    classic cause of the header poking over a modal.
    [src: css-for-js/02-rendering-logic-2/07-stacking-contexts#creating-new-contexts]
    [src: video:496500884@3:01]
21. Wrap each layered component (pricing cards, a card with decorative
    blobs) in `isolation: isolate` whenever its children set `z-index`.
    Why: the group is flattened into one layer, so inner values can inflate
    freely without interleaving with the sticky header or other
    components, and no z-index value is imposed on the parent. It beats
    `position: relative; z-index: 1` because it commits to no number.
    [src: css-for-js/02-rendering-logic-2/08-reducing-z-index#isolated-stacking-contexts]
    [src: css-for-js/02-rendering-logic-2/08-reducing-z-index#the-isolation-property]
22. For modals, tooltips and dropdowns that must beat everything, render
    them with a portal (React portal, Vue Teleport, etc.) as a late child
    of `<body>`, and put `isolation: isolate` on the app root. Why: the
    overlay becomes a top-level sibling of the app rather than a child of a
    buried context, DOM order puts it on top, and you never have to pick a
    big z-index. In practice use an accessibility-first headless library
    (e.g. Radix Primitives) instead of hand-rolling portals; native
    `<dialog>` is also worth trying but has rough edges such as tooltips
    inside it.
    [src: css-for-js/02-rendering-logic-2/10-portals]
    [src: video:579403125@4:46] [src: video:579403125@10:56] [src: video:579403125@12:13]

### Sticky

23. Give every sticky element at least one edge (usually `top: 0`);
    without it nothing sticks. To make a header start sticking only after
    it has scrolled a bit, use a *negative* `top` (-16px) and compensate by
    adding the same amount to the height and to the top padding. Why: the
    value is the minimum gap to the edge, so a positive number moves the
    stick point inward and makes the header taller, the opposite of a
    cushion.
    [src: css-for-js/02-rendering-logic-2/15-sticky#offset]
    [src: video:497008908@0:00] [src: video:497008908@1:06] [src: video:497008908@2:23]
24. If a sticky element will not stick, first check that its **parent is
    tall enough**; a sticky child never leaves its parent's box. Either
    make the parent bigger or lift the sticky element out to a taller
    ancestor (or stick the whole header rather than a child inside it).
    Debug by outlining the parent. Why: stickiness is bounded by the
    parent, which is also what produces "section headings that stop before
    the next one".
    [src: css-for-js/02-rendering-logic-2/15-sticky#stays-in-their-box]
    [src: css-for-js/02-rendering-logic-2/17-troubleshooting#the-container-isnt-big-enough]
    [src: video:497008584@0:00] [src: video:646216312@6:42]
25. If it still will not stick, look for an ancestor (any depth) with
    `overflow: hidden|auto|scroll`; sticky binds to the nearest scroll
    container. Replace `hidden` with `overflow: clip`, or move the overflow
    lower; run the ancestor-scan snippet to find it. Why: `clip` hides
    overflow without creating a scroll container.
    [src: css-for-js/02-rendering-logic-2/17-troubleshooting#a-parent-is-hidingmanaging-overflow]
26. In a flex or grid parent, stop the sticky item being stretched along
    the cross axis (`align-self: flex-start`, or `height: fit-content`).
    Why: a stretched item fills its parent and has no room to travel.
    [src: css-for-js/02-rendering-logic-2/17-troubleshooting#the-sticky-element-is-stretched]
    [src: css-for-js/04-flexbox/12-recipes#sticky-sidebar]
27. Use `bottom`/`right` on a sticky element only when you want it held in
    view while scrolling *back* up or left; they do nothing when the
    element starts off-screen below you. To pin something to the bottom
    once it scrolls into view, use `top: calc(100vh - <its height>)`, and
    keep its parent tall (not clamped by `height: 100%`). Why: sticky
    only anchors an element that is leaving the viewport through that edge.
    [src: video:646216312@1:17] [src: video:646216312@2:19] [src: video:646216312@3:37]
28. Use `top: -1px` for a sticky header that must touch the very top edge
    if Chrome shows a hairline gap. Why: fractional-pixel rounding.
    [src: css-for-js/02-rendering-logic-2/17-troubleshooting#theres-a-thin-gap-above-my-sticky-header]
29. Choose sticky over fixed for in-page headers and sidebars; it keeps its
    space in the flow (siblings do not jump) and is safe on iOS, Android
    and in tables now. Why: fixed removes the element from layout.
    [src: css-for-js/02-rendering-logic-2/15-sticky#not-incorporeal]
    [src: css-for-js/02-rendering-logic-2/15-sticky#sticky-positioning-and-browser-support]

### Alignment tricks with absolute

30. To keep a subtitle lined up with a centred title in a flex column,
    wrap both in one div (the container then centres one shrink-wrapped
    child), or give the subtitle `position: absolute` with no offsets so it
    keeps its flow position but stops influencing the container width.
    Why: absolute children are ignored by Flexbox sizing yet remain where
    flow would put them. The wrapper breaks if the subtitle is wider than
    the title.
    [src: video:673975893@0:00] [src: video:673975893@2:13] [src: video:673975893@3:37]
31. Build a floating menu as two components: a dumb list, and a wrapper
    that absolutely positions itself inside a relative parent with
    `left: 0; right: 0; bottom: 0; transform: translateY(100%)` (minus a few
    px for breathing room). Why: percentage translate measures the
    element's own height, so it sits exactly below its anchor regardless
    of content. If the parent clips with `overflow: hidden`, move the
    logic outside it (use `getBoundingClientRect` or a positioning library).
    [src: video:592875959@0:50] [src: video:592875959@3:22] [src: video:592875959@9:12]
    [src: video:592875959@10:31]

## Patterns

```css
/* 2, 7. Anchor + decoration */
.card { position: relative; }
.badge { position: absolute; top: 8px; left: -8px; border-radius: 4px 1em 1em 4px; }

/* 9, 10. Absolute centring */
.dialog { position: absolute; inset: 0; width: 20rem; height: 12rem; margin: auto; }

/* 21. Component-level layer isolation */
.pricing { isolation: isolate; }

/* 22. App root isolated so portalled overlays win by DOM order */
#root { isolation: isolate; }

/* 23. Sticky header with a 16px "cushion" before it sticks */
.header { position: sticky; top: -16px; height: 66px; padding-top: 16px; }

/* 25. Sticky blocked by overflow: hidden ancestor */
.shell { overflow: clip; }

/* 26. Sticky sidebar in a flex row */
.sidebar { position: sticky; top: 0; align-self: flex-start; }

/* 27. Pin to the bottom once scrolled into view */
.toast { position: sticky; top: calc(100vh - 50px); height: 50px; }

/* 31. Tooltip under a trigger */
.tip { position: absolute; inset: auto 0 0; transform: translateY(calc(100% - 8px)); display: flex; justify-content: center; }
```

## Gotchas

- Absolute with no offsets still sits at its natural position, but it will
  not line-wrap if that position is at the right edge (wrapping is a Flow
  behaviour). [src: css-for-js/02-rendering-logic-2/02-absolute#default-placement]
- In Flow layout text content paints above sibling backgrounds, which is
  why a letter can appear to sit on top of a box it should be under; once
  both siblings are positioned the text no longer floats forward.
  [src: css-for-js/02-rendering-logic-2/07-stacking-contexts]
- A relative element changes the `display` effect (it inherits Flow/Flex
  behaviour) while absolute/fixed ignore `block`/`inline` entirely.
  [src: video:612741161@1:17]
- Removing a `z-index` can fix a bug: a tooltip stuck beneath the header
  was only stuck because its parent `main` had a z-index and therefore a
  context; the DOM did not change. [src: video:496500884@3:01]
- A portalled dialog can still lose to a higher-z-index header if the
  portal host sets no z-index; give the app root `isolation: isolate`
  rather than adding `z-index: 999999`. [src: video:579403125@9:38]
- `overflow: hidden` on an ancestor kills sticky even when it was added
  only to hide a horizontal scrollbar several levels up.
  [src: css-for-js/02-rendering-logic-2/17-troubleshooting#a-parent-is-hidingmanaging-overflow]
- A `transform` for a nudge belongs on the fixed element itself, never on
  a broad wrapper. [src: video:596727551@1:18]
- In the reference exercise HTML the sticky square lives in an empty
  header, so it can never travel; the fix is structural, not CSS.
  [src: video:497008584@0:00]
- Flex children honour `z-index` without `position`, unlike Flow.
  [src: css-for-js/04-flexbox/11-flex-interactions#flexbox-and-z-index]

## Exercises worth redoing

- Containing Puzzle (interactive DOMPuzzle game; no harvested text).
  [src: css-for-js/02-rendering-logic-2/05-dom-puzzle]
- Bubble Border. [src: css-for-js/02-rendering-logic-2/06-exercises#bubble-border]
- "New and Improved!" flag. [src: css-for-js/02-rendering-logic-2/06-exercises#new-and-improved-flag]
- Reuniting the boxes (find the transformed ancestor).
  [src: css-for-js/02-rendering-logic-2/13-fixed#reuniting-the-boxes]
- Sticky header with a cushion, and "fix the sticky bug".
  [src: css-for-js/02-rendering-logic-2/16-sticky-exercises]
- Video-archive walkthroughs: floating tooltip, tricky sticky, locked
  centering. [src: video:592875959@0:00] [src: video:646216312@0:00] [src: video:673975893@0:00]

## Sources

- kb/courses/css-for-js/02-rendering-logic-2/01-positioning.md, 02-absolute.md,
  03-centering-trick.md, 04-containing-blocks.md, 05-dom-puzzle.md,
  06-exercises.md, 07-stacking-contexts.md, 08-reducing-z-index.md,
  10-portals.md, 13-fixed.md, 14.3-positioned-layout.md, 15-sticky.md,
  16-sticky-exercises.md, 17-troubleshooting.md
- kb/courses/css-for-js/04-flexbox/12-recipes.md, 11-flex-interactions.md (cross-links only)
- kb/videos/612741161.md, 612733652.md, 496419845.md, 769097706.md,
  496500884.md, 579403125.md, 596727551.md, 497008908.md, 497008584.md,
  646216312.md, 673975893.md, 592875959.md
- kb/extras/css-for-js/video-archive/012-floating-menu.md, 015-sticky-trouble.md, 016-locked-centering.md
