---
topic: overflow-and-hidden-content
title: "Overflow, scroll containers, horizontal scrollburglars and hiding content"
courses: [css-for-js]
lessons:
  - css-for-js/02-rendering-logic-2/14-overflow
  - css-for-js/02-rendering-logic-2/14.1-scroll-containers
  - css-for-js/02-rendering-logic-2/14.2-horizontal-overflow
  - css-for-js/02-rendering-logic-2/18-hidden-content
  - css-for-js/02-rendering-logic-2/19-character-workshop
  - css-for-js/02-rendering-logic-2/20-character-workshop-solution
  - css-for-js/05-responsive-css/13-scrollburglars
videos: [496891624, 496997253, 496959036, 496958127, 496973149, 496972536, 539866636, 539660514, 541321717, 541322571, 634784098]
related: [positioned-layout, flexbox, css-grid, scrolling-focus-and-ux-details]
skill: jwc-css-layout
status: draft
---

# Overflow, scroll containers, horizontal scrollburglars and hiding content

## Mental model

- Overflow is content that does not fit its parent's content box (usually
  because a height or width was constrained). By default (`visible`) it
  spills out and layout ignores it, so neighbours overlap it.
  [src: css-for-js/02-rendering-logic-2/14-overflow]
- `overflow: scroll|auto|hidden` all create a **scroll container**: a
  box that is "bigger inside than outside". `hidden` is simply `scroll`
  with the scrollbars and user scrolling removed, which is why focusing a
  link inside it still scrolls the box. The property is a shorthand for
  `overflow-x`/`overflow-y`, but setting either axis to a non-visible
  value makes the box a scroll container for *both*.
  [src: css-for-js/02-rendering-logic-2/14.1-scroll-containers]
- A scroll container only scrolls when its inner size exceeds its outer
  size; with an unconstrained height the box just grows and never
  scrolls. [src: css-for-js/02-rendering-logic-2/14.1-scroll-containers#workaround]
- `overflow: clip` trims overflow like `hidden` but creates no scroll
  container, so it can clip one axis only and it does not break `sticky`.
  The price: focused elements are not scrolled into view.
  [src: css-for-js/02-rendering-logic-2/14.1-scroll-containers#overflow-clip]
- A scroll container only contains descendants it is the containing block
  for. Absolutely-positioned children whose containing block is further up
  are neither clipped nor scrolled by it, and can widen the document.
  [src: video:634784098@3:15] [src: video:634784098@4:02]
- A "scrollburglar" is an accidental horizontal page scrollbar. There is no
  single cause (oversized fixed widths, unconstrained replaced elements,
  long words, negative margins or offsets), so the job is to find the
  element and then to prevent recurrence.
  [src: css-for-js/05-responsive-css/13-scrollburglars]
- Hiding content has four tools with different semantics: `display: none`
  (gone from layout, focus and screen readers), `visibility: hidden`
  (keeps its space, can be undone by children), `opacity: 0` (still there,
  still clickable and focusable), and the visually-hidden pattern (invisible
  to eyes, present for screen readers).
  [src: css-for-js/02-rendering-logic-2/18-hidden-content]

## Rules of thumb

### Choosing an overflow value

1. Default to `overflow: auto` for a box that *might* overflow; use
   `overflow-y: scroll` when you already know it will (a "load more"
   list). Why: `auto` shows bars only when needed, but the bar appearing
   shrinks the content box by about 15px and shifts layout; a permanent
   bar avoids that jolt.
   [src: css-for-js/02-rendering-logic-2/14-overflow#auto]
2. Do not scatter `overflow: auto` around by default. Why: legitimate
   overflow exists (negative margins, absolute decoration) and a scroll
   container would trap it.
   [src: css-for-js/02-rendering-logic-2/14-overflow#auto]
3. Test with always-visible scrollbars (macOS "Show scroll bars: always",
   or a mouse). Why: `overflow: scroll` on a trackpad machine hides bars
   and hides bugs such as ugly bars under every code line.
   [src: css-for-js/02-rendering-logic-2/14-overflow#scroll]
4. Every `overflow: hidden` you add gets a comment saying what it is
   hiding and why. Why: it often protects a mobile-only case, so removing
   it looks harmless on desktop and silently breaks phones.
   [src: css-for-js/02-rendering-logic-2/14-overflow#hidden]
5. Legit uses of `hidden`: the ellipsis-truncation recipe and cropping
   decorative shapes that would otherwise add a horizontal scrollbar.
   [src: css-for-js/02-rendering-logic-2/14-overflow#hidden]

### Scroll containers and clip

6. Hide overflow on one axis only with `overflow-x: clip` (or
   `overflow: clip`) rather than `overflow-x: hidden; overflow-y: visible`.
   Why: the latter silently turns the y axis into `auto`/scroll because
   scroll containers manage both axes.
   [src: css-for-js/02-rendering-logic-2/14.1-scroll-containers#overflow-clip]
7. Prefer `clip` on decorative/cosmetic wrappers, but avoid it around
   focusable content such as lists of links. Why: `hidden` scrolls focused
   items into view, `clip` leaves the focus ring invisible and the page
   unusable by keyboard.
   [src: css-for-js/02-rendering-logic-2/14.1-scroll-containers#overflow-clip]
8. For old browsers, put the overflow on a new, taller outer wrapper
   around the element instead of on the element itself, with no fixed
   height. Why: the outer box only grows, so it never gets a vertical
   scrollbar, yet it still crops the horizontal spill.
   [src: css-for-js/02-rendering-logic-2/14.1-scroll-containers#workaround]
9. Make a scroller position-aware: if an absolute descendant must scroll
   or be clipped with the scroller, give the scroller itself
   `position: relative` and comment why. Why: otherwise it is contained by
   an ancestor outside the scroller and ignores its overflow, e.g.
   visually-hidden spans that stayed put and created a page-wide
   scrollbar.
   [src: video:634784098@4:02] [src: video:634784098@5:40] [src: video:634784098@6:26]

### Horizontal scrolling rows

10. For a single horizontally scrolling row of inline items or images, use
    `overflow-x: auto` plus `white-space: nowrap` on the container. Why:
    inline items wrap like words; `nowrap` forbids the break so the
    overflow actually occurs and the scroller can take it. Remember the
    spelling is `nowrap`.
    [src: css-for-js/02-rendering-logic-2/14.2-horizontal-overflow]
    [src: video:496973149@0:00] [src: video:496973149@1:45]
11. To let a padded card's scroll row reach the card edges, cancel the
    parent's padding with an equal negative margin on the row and restore
    it as padding inside the row. Why: the scrolling area then runs
    edge to edge while the first item still lines up with the content. Add
    a couple of pixels less padding on the end for an optical buffer.
    [src: video:496973149@2:48] [src: video:496973149@4:06]

### Finding and fixing scrollburglars

12. Reproduce first on a real narrow viewport: device emulation can hide
    the bug, so toggle sizes or resize the window. Why: the emulator does
    not always allow sideways scrolling.
    [src: video:539866636@0:00] [src: video:541321717@0:00]
13. Locate the culprit: scroll right and look for boxes that bleed out of
    their parent's content area; in devtools hover candidate elements;
    when nothing is visible, delete big sections (undo with Ctrl+Z) until
    the scroll disappears, then drill in. A console snippet that lists
    elements wider than the viewport finds many, not all, cases. Firefox
    and Polypane highlight scroll containers.
    [src: video:539866636@1:15] [src: video:539660514@1:15]
    [src: css-for-js/05-responsive-css/13-scrollburglars#exercise-3-blog-example]
14. Do not blame a `fixed` element that seems to extend past the page: it
    follows your sideways scroll, so it looks like the culprit. Remove it
    to verify. Why: fixed boxes are viewport-anchored.
    [src: video:634784098@0:47]
15. Constrain images with `max-width: min(28rem, 100%)` (or the
    equivalent on your image utility class). Why: a plain `max-width` of
    28rem exceeds a narrow screen; `width: 100%` stretches small images
    and blurs them; `min()` gives both limits without a media query.
    [src: css-for-js/05-responsive-css/13-scrollburglars#exercise-1-recut]
    [src: video:539866636@2:29] [src: video:539866636@3:45]
16. Treat negative margins pulling a block out of its parent as a
    scrollburglar suspect (page builders emit them). Why: a negative margin
    extends the box beyond the container and, with no overflow set, the
    page widens to include it. Fix by removing the margin, or the useless
    element.
    [src: video:539660514@2:30] [src: video:539660514@3:28] [src: video:539660514@4:15]
17. For a systemic backstop, put `overflow-x: clip` on `html` (or
    `overflow: hidden` on the main content wrapper in older browsers). Why:
    it stops whatever creeps in next week. Downside of `hidden`: it kills
    `position: sticky` descendants; `clip` does not.
    [src: css-for-js/05-responsive-css/13-scrollburglars#exercise-3-blog-example]
    [src: video:539660514@6:50]
18. Apply the clipping on an ancestor that spans the full viewport width
    (e.g. `main`), not on a padded or max-width child; otherwise the clip
    edge is not the screen edge.
    [src: video:541321717@0:48] [src: video:541321717@2:03]
19. If you must keep `overflow: hidden` and `position: sticky`: change the
    design (use `fixed`, or offset from the screen edge), switch the
    clipping on only at the viewport widths where it is needed with a
    media query, or, as a last resort, layer two copies of the content
    (sticky layer on top with `pointer-events: none` and re-enabled on its
    interactive children; clipped content below). Why: sticky binds to the
    nearest scroll container, and the layered version is complex.
    [src: video:541321717@3:19] [src: video:541321717@4:15] [src: video:541321717@5:56]
    [src: video:541322571@0:00] [src: video:541322571@7:21] [src: video:541322571@8:38]

### Hiding content

20. To hide something completely (no space, no focus, no screen reader),
    use `display: none`; to swap mobile and desktop variants, do it in CSS
    with media queries rather than in JS. Why: JS viewport hooks do not
    work well with server rendering, and toggling `display` is faster than
    re-rendering. Caveat: hidden elements still cost memory, so render
    conditionally for many heavy items (e.g. FAQ), and keep them in the DOM
    if you will fade them in.
    [src: css-for-js/02-rendering-logic-2/18-hidden-content#display-none]
21. Use `visibility: hidden` to reserve space for something about to show
    (hover-to-reveal answer, avoids layout shift). Why: it keeps layout;
    a child can opt back in with `visibility: visible`, which no other
    method allows.
    [src: css-for-js/02-rendering-logic-2/18-hidden-content#visibility-hidden]
22. Use `opacity` only when the element should be partly visible or
    animated; never as the way to hide interactive content. Why: opacity 0
    elements can still be clicked, selected and tabbed to, so keyboard
    users focus invisible controls.
    [src: css-for-js/02-rendering-logic-2/18-hidden-content#opacity]
23. Give icon-only buttons real text and hide it visually with the
    `.visually-hidden` (sr-only) pattern; do not use `display: none` or
    `visibility: hidden` for it. Why: those also hide it from assistive
    tech; a screen reader otherwise just says "button". Prefer this to
    `aria-label`, which automatic translation tools skip.
    [src: css-for-js/02-rendering-logic-2/18-hidden-content#hiding-from-screens]
    [src: video:496891624@2:21] [src: video:496891624@3:10]
24. Check that icon buttons have hidden labels regularly (for example a dev
    toggle that reveals the visually-hidden text) and in automated tests.
    Why: sighted developers will not notice a regression.
    [src: video:496891624@4:27] [src: video:496891624@5:45]
25. Use `aria-hidden="true"` for purely decorative duplicates (such as the
    twin text of a hover effect), and add `inert` if the subtree has
    focusable children. Why: `aria-hidden` does not remove links from the
    tab order.
    [src: css-for-js/02-rendering-logic-2/18-hidden-content#hiding-from-screen-readers]

### Workshop practice (character creator)

26. Style a link inside dark UI with `color: inherit` instead of hard-coded
    white. Why: it follows whatever the surrounding text colour is.
    [src: video:496959036@0:00] [src: video:496959036@1:15]
27. For a fixed element aligned to a column, exploit the fact the column is
    centred: `left: 50%` plus a percentage nudge, `top`/`bottom` in
    percentages so height is computed, and a `min-height` floor (a
    `fixed` element with both top and bottom has a known height, so a
    child's `height: 100%` works; a parent with only `min-height` does
    not). Why: percentage children need a definite parent height.
    [src: video:496958127@3:12] [src: video:496958127@5:21]
    [src: css-for-js/02-rendering-logic-2/20-character-workshop-solution#exercise-2-layout]
28. Fixed elements have zero width unless you give `width`/`left`/`right`;
    to put a decoration behind other content, make the shared ancestor
    positioned and use DOM order before reaching for `z-index`. Why: the
    two-stage paint order separates static from positioned elements.
    [src: video:496972536@1:17] [src: video:496972536@2:32]
29. Where a set of options should be navigated by keyboard, prefer radio
    inputs over dozens of buttons. Why: arrow keys move inside the group
    and Tab skips between groups.
    [src: css-for-js/02-rendering-logic-2/20-character-workshop-solution#exercise-3-overflow]

## Patterns

```css
/* 1, 2. Scroll only if needed; reserve the bar when you know it's needed */
.panel { max-height: 20rem; overflow: auto; }
.feed  { max-height: 20rem; overflow-y: scroll; }

/* 6. Crop on one axis without creating a scroll container */
.hero { overflow-x: clip; }

/* 10, 11. Edge-to-edge horizontal scroller inside a 24px-padded card */
.row { overflow-x: auto; white-space: nowrap; margin: 0 -24px; padding: 0 24px; position: relative; }

/* 15. Image that never exceeds 28rem or its container */
.prose img { max-width: min(28rem, 100%); }

/* 17. Global scrollburglar backstop */
html { overflow-x: clip; }

/* 23. Visually hidden, still announced */
.visually-hidden { position: absolute; overflow: hidden; clip: rect(0 0 0 0); height: 1px; width: 1px; margin: -1px; padding: 0; border: 0; }
```

```html
<!-- 25. decorative duplicate, ignored by assistive tech -->
<a href="/">Go Home <span aria-hidden="true">Go Home</span></a>
```

## Gotchas

- `overflow-y: visible` next to `overflow-x: hidden` is not honoured: the
  visible axis computes to `auto`. [src: css-for-js/02-rendering-logic-2/14.1-scroll-containers]
- Tabbing through links in an `overflow: hidden` box scrolls it, proving it
  is a scroll container. [src: css-for-js/02-rendering-logic-2/14.1-scroll-containers]
- An absolute child inside a scroller is not clipped by `overflow: hidden`
  unless the scroller (or something between) is positioned, and a `fixed`
  child is never clipped or counted. [src: css-for-js/02-rendering-logic-2/14.3-positioned-layout#fixed-positioning]
- Sticky stops working under any `overflow: hidden|auto|scroll` ancestor,
  often one added to kill a horizontal bar. [src: video:541321717@2:03] [src: css-for-js/02-rendering-logic-2/17-troubleshooting]
- Percentage heights need a known parent height: a child with
  `height: 100%` in a parent that only has `min-height` collapses to 0 (the
  SVG in the character workshop). [src: css-for-js/02-rendering-logic-2/20-character-workshop-solution#exercise-2-layout]
- A sticky element with a zero-height wrapper can only travel within that
  wrapper's box; matching the two layers' heights is part of the layered
  fix. [src: video:541322571@2:32] [src: video:541322571@4:36]
- Responsive emulation can hide scrollburglars that appear on real phones.
  [src: video:541321717@0:00]

## Exercises worth redoing

- Character Creator workshop: footer colour, layout, overflow row,
  perspective box. [src: css-for-js/02-rendering-logic-2/19-character-workshop#your-mission]
  [src: css-for-js/02-rendering-logic-2/20-character-workshop-solution]
- Scrollburglars exercises: Recut, Warp and Weave, Blog.
  [src: css-for-js/05-responsive-css/13-scrollburglars#exercises]
- Video-archive: mysterious workshop scrollburglar (visually-hidden span
  inside a scroller). [src: video:634784098@0:00]

## Sources

- kb/courses/css-for-js/02-rendering-logic-2/14-overflow.md, 14.1-scroll-containers.md,
  14.2-horizontal-overflow.md, 18-hidden-content.md, 19-character-workshop.md,
  20-character-workshop-solution.md
- kb/courses/css-for-js/05-responsive-css/13-scrollburglars.md
- kb/courses/css-for-js/02-rendering-logic-2/14.3-positioned-layout.md, 17-troubleshooting.md (cross-links)
- kb/videos/496891624.md, 496997253.md, 496959036.md, 496958127.md, 496973149.md,
  496972536.md, 539866636.md, 539660514.md, 541321717.md, 541322571.md, 634784098.md
- kb/extras/css-for-js/video-archive/014-character-creator-scrollburglar.md
