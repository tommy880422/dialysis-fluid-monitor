---
topic: scrolling-focus-and-ux-details
title: "UX details: clip-path shapes, optical alignment, mobile UX, pointer-events, smooth scroll, scroll snap, scrollbars, focus styles"
courses: [css-for-js]
lessons:
  - css-for-js/09-little-big-details/06-mobile-ux
  - css-for-js/09-little-big-details/07-pointer-events
  - css-for-js/09-little-big-details/08-clip-path
  - css-for-js/09-little-big-details/08.01-animated-clip-path
  - css-for-js/09-little-big-details/08.02-round-shapes
  - css-for-js/09-little-big-details/08.03-with-shadows
  - css-for-js/09-little-big-details/08.04-exercises
  - css-for-js/09-little-big-details/09-optical-alignment
  - css-for-js/09-little-big-details/10-scrolling
  - css-for-js/09-little-big-details/10.01-smooth-scrolling
  - css-for-js/09-little-big-details/10.02-scroll-snapping
  - css-for-js/09-little-big-details/10.03-scrollbar-colors
  - css-for-js/09-little-big-details/10.04-scroll-optimization
  - css-for-js/09-little-big-details/11-focus
  - css-for-js/09-little-big-details/11.01-focus-visible
  - css-for-js/09-little-big-details/11.02-focus-within
  - css-for-js/09-little-big-details/11.03-focus-outlines
  - css-for-js/09-little-big-details/14-conclusion
videos: [591690093, 588547209, 588546972, 594790326, 592792181, 547240639, 569063702]
related: [overflow-and-hidden-content, filters-shadows-and-radius, pointer-and-scroll-interactions, animation-design-and-accessibility]
skill: jwc-css-styling
status: draft
---

# UX details: clip-path, optical alignment, mobile UX, scrolling and focus

## Mental model

- This is the "functional polish" half of the final module: small changes that
  users rarely notice consciously but that make an interface feel finished
  and respectful of different input devices.
  [src: css-for-js/09-little-big-details/14-conclusion]
  [src: css-for-js/09-little-big-details/10-scrolling]
- `clip-path` trims an element to a shape but, like `transform`, changes only
  painting: the element keeps its layout box. `polygon()` takes an ordered
  list of x/y points from the top-left origin (percentages are the norm) and
  closes the shape automatically; `circle()`, `ellipse()` and `path()` cover
  rounded shapes. [src: css-for-js/09-little-big-details/08-clip-path]
  [src: video:591690093@0:00] [src: video:591690093@2:01]
- Order of operations matters: filters are applied before `clip-path`, so a
  shadow on the clipped element itself is clipped away.
  [src: css-for-js/09-little-big-details/08.03-with-shadows]
- Design-tool numbers lie about text: web text boxes include built-in leading
  above and below the glyphs, so equal padding does not look equal. "Optical
  alignment" means aligning to perceived, not computed, spacing.
  [src: css-for-js/09-little-big-details/09-optical-alignment]
  [src: css-for-js/09-little-big-details/09-optical-alignment#translating-designs]
- Input devices come in fine pointers, coarse pointers and non-pointers
  (keyboard etc.); mobile and focus work is about serving all three.
  [src: css-for-js/09-little-big-details/06-mobile-ux#increasing-target-sizes]
  [src: css-for-js/09-little-big-details/11-focus]
- Scroll CSS is mostly progressive enhancement: smooth scrolling, snapping and
  scrollbar colors improve supported browsers, and the page works without them.
  [src: css-for-js/09-little-big-details/10.01-smooth-scrolling]
  [src: css-for-js/09-little-big-details/10.03-scrollbar-colors]
- Focus indicators are how non-pointer users know where they are. Browsers now
  draw them with `:focus-visible`, so they already stay hidden on mouse clicks.
  [src: css-for-js/09-little-big-details/11.01-focus-visible]

## Rules of thumb

### clip-path

1. Describe shapes with `clip-path: polygon(...)` using percentage points
   listed in drawing order (the last point connects back to the first); use an
   interactive generator for anything beyond a triangle or diamond. Why: the
   order determines the outline (a bad order gives an hourglass), and
   percentages scale with the element. Real-world uses are usually simple, such
   as a tooltip tip. [src: video:591690093@1:06] [src: video:591690093@2:01]
   [src: css-for-js/09-little-big-details/08-clip-path]
2. To transition or animate `clip-path`, keep the same number of points in
   both states; to morph between shapes with different counts, repeat a point so
   the counts match (a 4-point square to a "play" triangle). Add
   `will-change: transform` on the element, not `will-change: clip-path`. Why:
   interpolation is point by point, and only `transform` reliably gives the
   element its own layer, shrinking paint cost.
   [src: css-for-js/09-little-big-details/08.01-animated-clip-path]
3. Think of a reveal as moving individual points: for an "unfurl", start with
   the bottom two points collapsed onto the top two and animate them down to
   100%; start at 50% on every point to open like a book. Add a small
   `translateY` for extra life. Why: each coordinate interpolates on its own,
   so you only animate the coordinates that move.
   [src: video:588547209@1:33] [src: video:588547209@2:48] [src: video:588547209@3:49]
   [src: css-for-js/09-little-big-details/08.04-exercises#drop-in-text]
4. Reach for `circle()` or `ellipse()` (`xr yr at x y`) when you want rounded
   clipping that is more flexible than `border-radius`: off-center cuts and
   animated growth. Why: they accept a position and can be transitioned like
   polygons. [src: css-for-js/09-little-big-details/08.02-round-shapes]
5. To shadow a clipped shape, move `filter: drop-shadow()` to a wrapper
   around the clipped element; do not use `box-shadow`. Why: filters run before
   clip-path (the shadow gets clipped), and `box-shadow` shadows the rectangle,
   not the shape. [src: css-for-js/09-little-big-details/08.03-with-shadows]
6. For a "fill up" link hover, render the link's content twice: the second copy
   is `aria-hidden`, absolutely positioned over the first (the link gets
   `position: relative` and `display: block`), in the hover color and
   clipped to zero height, then reveal it on the parent's hover by moving the top
   points up. Transition quickly in and slowly out. Add a same-color
   `drop-shadow` to hide dark fringing from the copy underneath. Why: it needs
   two copies of the glyphs; `aria-hidden` stops the text being announced twice,
   and prefer a real element over `::before/::after` content that some screen
   readers voice. `display: block` removes inline "magic space" that misaligns
   the copies.
   [src: video:588546972@0:00] [src: video:588546972@2:11] [src: video:588546972@3:29]
   [src: video:588546972@5:17] [src: video:588546972@6:34]
   [src: css-for-js/09-little-big-details/08.04-exercises#rising-nav-link]

### Optical alignment

7. Measure whitespace from the glyph edge, not the text box: zoom to 100%, use
   an OS pixel-measure tool (or the Treasure Trove tips), compare the web
   gap with the same gap in Figma, and cancel the difference with a negative
   margin (e.g. 46px measured vs 32px intended gives -14px; subtract two more
   if the design file has its own gap). Why: padding numbers from design tools
   do not describe the distance to the characters. Larger text needs this more;
   body copy usually does not.
   [src: video:594790326@2:33] [src: video:594790326@3:19] [src: video:594790326@4:36]
   [src: css-for-js/09-little-big-details/09-optical-alignment]
8. Nudge small items with `transform: translate` (a reusable `ShiftBy`-style
   wrapper is handy for 1px badge corrections) but cancel padding or text-box
   space with negative margins. Accept that strict spacing scales (4/8/12...)
   cannot be optically aligned; step off the scale where it matters. Why:
   transforms do not affect layout, margins do; and exclusively token values
   guarantee inconsistent real spacing. `text-box-trim` is the future fix, not
   yet shipped when the lesson was written.
   [src: css-for-js/09-little-big-details/09-optical-alignment#utility-components]
   [src: css-for-js/09-little-big-details/09-optical-alignment#reconciling-optical-alignment-and-design-tokens]
   [src: video:594790326@1:17]

### Mobile UX and pointer events

9. Strip the mobile tap flash (`-webkit-tap-highlight-color: transparent`) and
   iOS long-press text selection (`user-select: none`) only on controls that
   already give strong press feedback, such as a custom pushable button. Why:
   these are built-in usability aids; the course treats removing them as
   something to do very sparingly.
   [src: css-for-js/09-little-big-details/06-mobile-ux#tap-rectangles-and-text-selection]
10. Give interactive elements at least a 44x44px hit area without enlarging
    them visually: make the element `position: relative`, add an absolutely
    positioned empty `::after` with negative `top/left/right/bottom` insets. An
    optional `min(0px, calc((100% - 44px) / 2))` inset auto-pads only small
    controls. Why: fingers are coarse pointers, and visual size and tap size
    are independent. Prefer the explicit pixel version unless the team is
    comfortable with the clever one.
    [src: css-for-js/09-little-big-details/06-mobile-ux#increasing-target-sizes]
11. When an invisible full-size container (toast host, overlay layer) covers
    other UI, set `pointer-events: none` on the container and
    `pointer-events: auto` on the visible child. Why: clicks pass through the
    wrapper while the child stays interactive, and you keep the grid/flex layout
    that needed the wrapper. Prefer removing the wrapper if the layout allows.
    [src: css-for-js/09-little-big-details/07-pointer-events#disabling-pointer-events]

### Scrolling

12. Enable smooth in-page jumps with `scroll-behavior: smooth` on `html`,
    wrapped in `@media (prefers-reduced-motion: no-preference)`. In JS, pass
    `behavior: prefersReducedMotion ? 'auto' : 'smooth'` to `scrollTo` and
    `scrollIntoView`. Never emulate smooth wheel scrolling (scroll-jacking), and
    do not try to customize duration or easing. Why: fast animated scrolling can
    trigger motion problems; scroll-jacking cannot feel right across mouse,
    trackpad and touch; and smooth scrolling is meant as a subconscious
    continuity cue, uniform across sites.
    [src: css-for-js/09-little-big-details/10.01-smooth-scrolling]
    [src: css-for-js/09-little-big-details/10.01-smooth-scrolling#customizing-the-scroll-behavior]
    [src: css-for-js/09-little-big-details/10.01-smooth-scrolling#accessing-in-javascript]
13. In a single-page app, do not turn on page-wide smooth scroll; opt in per link
    with a component that renders a real `<a href="#id">`, calls
    `preventDefault`, then `scrollIntoView` smoothly. Why: route changes that
    reset scroll position from JS become animated, and closing a fullscreen
    view causes odd scrolling. Rendering a real anchor keeps open-in-new-tab and
    no-JS behavior. [src: css-for-js/09-little-big-details/10.01-smooth-scrolling#spa-trouble]
14. For swipeable carousels, set `overflow: auto` and
    `scroll-snap-type: x mandatory` on the scroll container and
    `scroll-snap-align: start | center` on the children. Use `center` (with the
    items slightly narrower than the viewport) to show peeks of neighbours;
    use `proximity` when snapping should only happen near a snap point. Why: it
    removes in-between resting positions while leaving natural scrolling
    intact; the snap container must be the element that actually scrolls. Click
    into a sandbox iframe before testing.
    [src: css-for-js/09-little-big-details/10.02-scroll-snapping#implementation]
    [src: video:592792181@0:00] [src: video:592792181@1:15] [src: video:592792181@2:07]
    [src: css-for-js/09-little-big-details/10.02-scroll-snapping#musical-artists]
15. For themed scrollbars set both `scrollbar-color: thumb track` (+
    `scrollbar-width: thin`) and the `::-webkit-scrollbar` /
    `::-webkit-scrollbar-thumb` backgrounds; use `border`, `border-radius` and a
    track-colored border to restore a polished look; wrap it all in
    `@media (pointer: fine)`. Keep colors subtle but clearly a scrollbar. Why:
    WebKit styling resets the native look; overlay scrollbars on touch devices are
    already unobtrusive and iOS ignores the styling; a loud or too-hidden bar can
    be mistaken for a border.
    [src: css-for-js/09-little-big-details/10.03-scrollbar-colors]
    [src: css-for-js/09-little-big-details/10.03-scrollbar-colors#changing-colors]
    [src: css-for-js/09-little-big-details/10.03-scrollbar-colors#mobile-scrollbar-styles]
16. When a fixed or sticky header covers anchor targets, give the targets
    `scroll-margin-top` (e.g. `6rem`). Why: it sets the resting distance from
    the viewport edge for any scroll-into-view, no JS offsets needed.
    [src: css-for-js/09-little-big-details/10.04-scroll-optimization#scroll-margin]
17. Stop the scrollbar's arrival from shifting layout: prefer
    `scrollbar-gutter: stable` on `html` (not inherited, so repeat it on
    important scroll containers, and watch `position: fixed` oddities). The legacy
    trick `overflow-y: scroll` on `body` makes `body` a scroll container and can
    lose scroll position after fullscreen video. Why: layout shifts hurt CLS and
    can cause mis-clicks.
    [src: css-for-js/09-little-big-details/10.04-scroll-optimization#avoiding-scroll-based-layout-shifts]
18. Reserve space for late content: set `width`/`height` or `aspect-ratio` on
    images (store intrinsic dimensions with the data), fall back to a fixed box
    plus `object-fit: cover`, and consider loading related sections as a group
    behind one spinner, accepting the slower first reveal. Why: images without
    dimensions start 0x0 and then push everything down.
    [src: css-for-js/09-little-big-details/10.04-scroll-optimization#fixed-image-sizes]
    [src: css-for-js/09-little-big-details/10.04-scroll-optimization#grouped-loading]

### Focus

19. Never ship `outline: none` on interactive elements; browsers already apply
    focus rings to `:focus-visible`, so mouse users do not see them on
    buttons and links. Remove the default only when replacing it with a
    higher-contrast indicator. Why: without a visible indicator keyboard and
    switch users cannot tell where they are.
    [src: css-for-js/09-little-big-details/11.01-focus-visible]
20. Restyle a container when any descendant has focus with `:focus-within`
    (form cards that lift and deepen their shadow). There is no `:hover-within`.
    Why: it replaces JS focus listeners for parent-state styling.
    [src: css-for-js/09-little-big-details/11.02-focus-within#in-practice]
21. To theme focus rings, change only `outline-color` (and `outline-offset`);
    avoid redefining `outline-style` via the shorthand. Why: setting a solid style
    converts the native focus ring into a border-looking line people do not
    recognise as focus; `outline-color` alone degrades gracefully where it is
    unsupported.
    [src: css-for-js/09-little-big-details/11.03-focus-outlines#customizing-focus-outlines]

### Hover effects and form components (video archive)

22. Animate `transform` instead of `box-shadow` for slide-in hover fills: an
    absolutely positioned overlay with `transform: scaleY(0)` and
    `transform-origin: top`, scaled to 1 on hover, plus `will-change: transform`.
    Use a translate-in instead if the cover is an image or gradient so it
    slides instead of squashing. Why: shadows are costly to repaint within a 16ms
    frame; transforms can run on the GPU, including sub-pixel positions.
    Percentages inside `translate` refer to the element's own size.
    [src: video:569063702@0:00] [src: video:569063702@2:35]
    [src: video:569063702@5:06] [src: video:569063702@6:22]
23. For a floating-label input, drive the label with CSS only
    (`input:placeholder-shown + label` versus focus), keep the label
    `position: absolute` with explicit `top` and `left`, wrap input and label
    in a `position: relative` inner wrapper, and let the input fill space with
    `flex: 1` (or `width/height: 100%` once it is no longer a direct flex child).
    Why: absolutely positioned elements with no insets land wherever flow puts
    them, and magic offsets such as `3.75rem` break when structure changes.
    [src: video:547240639@0:58] [src: video:547240639@4:15] [src: video:547240639@7:43]
    [src: video:547240639@8:59] [src: video:547240639@10:17]

## Patterns

```css
/* 1/2. Diamond that morphs: same point count on both states */
.shape { clip-path: polygon(0 50%, 50% 0, 100% 50%, 50% 100%); transition: clip-path 250ms; will-change: transform; }
.shape:hover { clip-path: polygon(0 0, 100% 0, 100% 100%, 0 100%); }
```

```css
/* 3. Unfurl keyframes */
@keyframes unfurl {
  from { transform: translateY(-10px); clip-path: polygon(0 0, 100% 0, 100% 0, 0 0); }
  to   { transform: translateY(0);     clip-path: polygon(0 0, 100% 0, 100% 100%, 0 100%); }
}
```

```css
/* 5. Shadow outside the clip */
.wrap  { filter: drop-shadow(1px 2px 4px hsl(0deg 0% 0% / 0.5)); }
.wrap > .clipped { clip-path: polygon(0 100%, 50% 0, 100% 100%); }
```

```css
/* 10. Expand tap target by 8px each side */
.btn { position: relative; }
.btn::after { content: ""; position: absolute; inset: -8px; }
```

```css
/* 11. Click-through host, interactive child */
.toast-host { position: fixed; inset: auto 0 0; pointer-events: none; }
.toast { pointer-events: auto; }
```

```css
/* 12, 14, 16, 17. Scroll polish */
@media (prefers-reduced-motion: no-preference) { html { scroll-behavior: smooth; } }
.carousel { display: flex; overflow: auto; scroll-snap-type: x mandatory; }
.carousel > * { scroll-snap-align: center; }
h2 { scroll-margin-top: 6rem; }
html { scrollbar-gutter: stable; }
```

```css
/* 15. Themed scrollbar, desktop only */
@media (pointer: fine) {
  html { scrollbar-color: var(--thumb) var(--track); scrollbar-width: thin; }
  ::-webkit-scrollbar { width: 10px; background: var(--track); }
  ::-webkit-scrollbar-thumb { background: var(--thumb); border: 2px solid var(--track); border-radius: 5px; }
}
```

```css
/* 20/21. Focus handling */
form:focus-within { transform: translateY(-4px); }
a:focus-visible { outline-color: hotpink; outline-offset: 4px; }
```

## Gotchas

- `clip-path` does not shrink the layout box; clipped-away regions still take
  up space, just like `transform`.
  [src: css-for-js/09-little-big-details/08-clip-path]
- The lesson's own diagonal-hourglass example had its points ordered wrongly;
  the correction says the order goes left, right, then top, bottom.
  [src: css-for-js/09-little-big-details/08-clip-path]
- Inline anchors have "magic space" that offsets absolutely positioned
  duplicates; setting `display: block` on the link fixes the misalignment.
  [src: video:588546972@2:11]
- `pointer-events: none` on a button blocks clicks but the button stays
  keyboard-focusable and its text selectable, so it is not a substitute for
  `disabled`. [src: css-for-js/09-little-big-details/07-pointer-events#disabling-pointer-events]
- `scroll-behavior: smooth` on `html` also makes `window.scrollTo` smooth by
  default. [src: css-for-js/09-little-big-details/10.01-smooth-scrolling#accessing-in-javascript]
- Scroll snapping may appear not to work inside an embedded iframe sandbox until
  the result pane has focus. [src: css-for-js/09-little-big-details/10.02-scroll-snapping#implementation]
- `scrollbar-color` was Firefox-only at the time of the lesson, so the
  `::-webkit-` fallbacks remain necessary alongside it; custom values reset the
  native look and need borders to recover it. Check current support.
  [src: css-for-js/09-little-big-details/10.03-scrollbar-colors#changing-colors]
- Safari/Firefox on macOS skip links when tabbing by default, which makes focus
  tests look broken. [src: css-for-js/09-little-big-details/11.02-focus-within]
- `outline-color` is honoured for focus outlines in Chrome but ignored in
  Firefox and Safari. [src: css-for-js/09-little-big-details/11.03-focus-outlines#customizing-focus-outlines]
- Percent `translate` is relative to the element's own size, unlike percent
  `width`. [src: video:569063702@2:35]
- Measure at 100% zoom, in Figma too, or the pixel numbers come out wrong.
  [src: video:594790326@3:19]

## Exercises worth redoing

- Drop-in text with clip-path keyframes. [src: css-for-js/09-little-big-details/08.04-exercises#drop-in-text]
- Rising nav link with an `aria-hidden` duplicate. [src: css-for-js/09-little-big-details/08.04-exercises#rising-nav-link]
- Musical artists scroll snap carousel. [src: css-for-js/09-little-big-details/10.02-scroll-snapping#musical-artists]
- Re-measure a heading's optical padding against a Figma frame. [src: video:594790326@3:19]
- Video archive: floating label and hover slide-in (kb/extras/css-for-js/video-archive/001-floating-label.md, 008-hover-slide-in.md). [src: video:547240639@0:00] [src: video:569063702@0:00]
- Tool for generating polygon points: Clippy (kb/extras/css-for-js/treasure-trove/001-clippy.md).

## Sources

- kb/courses/css-for-js/09-little-big-details/06-mobile-ux.md
- kb/courses/css-for-js/09-little-big-details/07-pointer-events.md
- kb/courses/css-for-js/09-little-big-details/08-clip-path.md, 08.01-animated-clip-path.md, 08.02-round-shapes.md, 08.03-with-shadows.md, 08.04-exercises.md
- kb/courses/css-for-js/09-little-big-details/09-optical-alignment.md
- kb/courses/css-for-js/09-little-big-details/10-scrolling.md, 10.01-smooth-scrolling.md, 10.02-scroll-snapping.md, 10.03-scrollbar-colors.md, 10.04-scroll-optimization.md
- kb/courses/css-for-js/09-little-big-details/11-focus.md, 11.01-focus-visible.md, 11.02-focus-within.md, 11.03-focus-outlines.md
- kb/courses/css-for-js/09-little-big-details/14-conclusion.md
- kb/videos/591690093.md, 588547209.md, 588546972.md, 594790326.md, 592792181.md, 547240639.md, 569063702.md
- kb/extras/css-for-js/treasure-trove/001-clippy.md, 008-pixel-measurement.md; kb/extras/css-for-js/video-archive/001-floating-label.md, 008-hover-slide-in.md (extras are not citable by the validator, so only their videos are cited)
