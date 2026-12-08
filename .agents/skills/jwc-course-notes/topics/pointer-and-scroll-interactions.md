---
topic: pointer-and-scroll-interactions
title: "Cursor and scroll interactions: pointer tracking and perf, googly eyes with springs, SVG cursor mapping, wipe effects, animation-timeline, scroll-triggered animations, parallax, smooth scrolling, sticky blocker"
courses: [wham]
lessons:
  - wham/03-advanced-interactions/00-introduction
  - wham/03-advanced-interactions/01-cursor-interactions
  - wham/03-advanced-interactions/01.01-cursor-exercises
  - wham/03-advanced-interactions/01.02-perf-optimizations
  - wham/03-advanced-interactions/01.03-react-hooks
  - wham/03-advanced-interactions/02-googly-eyes
  - wham/03-advanced-interactions/02.01-springy-motion
  - wham/03-advanced-interactions/02.02-multiple-eyes
  - wham/03-advanced-interactions/02.03-googly-in-react
  - wham/03-advanced-interactions/03-mapping-cursor-to-svg
  - wham/03-advanced-interactions/03.01-cursor-mapping-exercises
  - wham/03-advanced-interactions/04-wipe-effects
  - wham/03-advanced-interactions/04.01-wipe-effects-exercises
  - wham/03-advanced-interactions/05-scroll-animations
  - wham/03-advanced-interactions/05.01-animation-timeline
  - wham/03-advanced-interactions/05.02-animation-timeline-exercises
  - wham/03-advanced-interactions/05.03-linked-timelines
  - wham/03-advanced-interactions/05.04-scroll-triggered-animations
  - wham/03-advanced-interactions/05.05-parallax
  - wham/03-advanced-interactions/05.06-smooth-scrolling
  - wham/03-advanced-interactions/06-sticky-trick
videos: [1146072764, 1146735394, 1147039101, 1148158569, 1148960139, 1150490618, 1151217275, 1151961656, 1151963531, 1156564518, 1156593189, 1154115493, 1155189470, 1155577082, 1155586976, 1155783539, 1158142311, 1157710762, 1158588193]
related: [easing-and-springs, scrolling-focus-and-ux-details, positioned-layout, react-hooks-effects-and-data-fetching, view-transitions]
skill: jwc-animation
status: draft
---

# Cursor and scroll interactions

## Mental model

- A cursor effect is "pointer position in, style value out". Listen to
  `pointermove` on `window`, read `clientX/clientY`, compare with the
  element's viewport rectangle, map the result onto a CSS value. Nothing here
  is a time-based animation; the page just repaints each frame because pointer
  events arrive that often. [src: wham/03-advanced-interactions/01-cursor-interactions]
  [src: video:1148960139@0:50]
- Distance alone (Pythagoras between pointer and element centre) drives
  size/blur/opacity effects; direction effects (eyes, rotation) also need the
  angle, which means polar coordinates. [src: wham/03-advanced-interactions/02-googly-eyes]
- `getBoundingClientRect()` reports positions relative to the *viewport*, not
  the document, so any cached rect is only valid until scroll, resize or a
  layout change. [src: wham/03-advanced-interactions/01.02-perf-optimizations#measuring-once-at-the-start]
- SVG has its own coordinate system (`viewBox`), so pixel maths from the DOM
  must be rescaled before it is used for `cx`, `cy` or `r`.
  [src: wham/03-advanced-interactions/03-mapping-cursor-to-svg]
- Scroll animations come in two families: scroll-*driven* (progress scrubbed
  by scroll position, CSS `animation-timeline`) and scroll-*triggered* (a
  normal timed animation fired at a threshold, via IntersectionObserver or a
  scroll listener). [src: wham/03-advanced-interactions/05.04-scroll-triggered-animations]
- A timeline animation is still a keyframe animation: the keyframes are
  mapped onto scroll progress instead of time, so easing, partial keyframes and
  fill modes all still apply. [src: wham/03-advanced-interactions/05.01-animation-timeline]
  [src: video:1154115493@1:35]
- `clip-path: polygon()` is the "secret weapon" for wipe reveals because
  polygons with the same number of points interpolate under a CSS transition.
  [src: wham/03-advanced-interactions/04-wipe-effects#the-clip-path-property]
- The module is hard by design and scroll/pointer effects are progressive
  enhancement. [src: wham/03-advanced-interactions/00-introduction]
  [src: wham/03-advanced-interactions/05-scroll-animations]

## Rules of thumb

### Measuring the pointer

1. Compute the pointer-to-element distance from the event coordinates and the
   centre of the element's bounding box (`left + width/2`, `top + height/2`),
   then take the hypotenuse; wrap it in a `getDistanceBetweenPoints(p1, p2)`
   helper taking `{x, y}` objects. Why: it is a computation you repeat in every
   cursor effect, and one helper stops the delta mistakes.
   [src: wham/03-advanced-interactions/01-cursor-interactions#a-helpful-utility-function]
   [src: video:1146072764@8:29]
2. Map distance to the output with `clampedNormalize`, and make the inner
   bound larger than 0 (for example 10px) so there is a dead zone. Why: an
   unclamped map goes negative past the far bound (a negative `scale`
   mirrors the element and grows it again), and nobody can hit the single
   centre pixel, so the element would never reach full size.
   [src: wham/03-advanced-interactions/01-cursor-interactions]
   [src: video:1146072764@12:51] [src: video:1146072764@13:41]
3. Measure a stable parent, not the element you are scaling or moving. Why:
   the child's centre moves as the effect runs, which feeds back into the
   distance and makes the response lopsided or, worse, flickers between two
   states faster than 3 times a second (a seizure hazard).
   [src: wham/03-advanced-interactions/01-cursor-interactions#dont-change-what-you-measure]
   [src: video:1146735394@0:00]
4. Scale each animated property with its own min/max distances (for example
   blur settles at 50px, rise settles at 20px). Why: the slight desync feels
   richer, and a continuous approach effect is the whole point; a plain
   `:hover` plus transition loses the "it sharpens as I approach" magic.
   [src: wham/03-advanced-interactions/01.01-cursor-exercises#portrait-reveal]
   [src: video:1146735394@2:37] [src: video:1146735394@3:29]

### Cursor performance

5. Throttle only the expensive read: keep updating styles on every
   `pointermove`, but fetch the bounding box through a throttled getter
   (about 500ms). Why: a throttled `pointermove` handler feels laggy even at
   modest durations, while a stale rect is almost never noticeable.
   [src: wham/03-advanced-interactions/01.02-perf-optimizations#throttling-to-the-rescue]
6. Do not measure once at load, and do not fix staleness by re-measuring in
   `scroll`/`resize` handlers. Why: a load-time rect breaks after scrolling;
   scroll and resize events fire as fast as pointer events (trackpads
   especially), and they still miss layout changes such as an accordion
   opening, so they save nothing.
   [src: wham/03-advanced-interactions/01.02-perf-optimizations#measuring-once-at-the-start]
   [src: wham/03-advanced-interactions/01.02-perf-optimizations#measuring-when-the-environment-changes]
7. Measure before optimising: the Cartesian/polar round trip per event costs
   about 0.02ms, nine parallel listeners performed identically to one, and a
   click handler needs no throttle. Why: spend effort only where timing shows a
   problem (the budget is about 16.7ms per frame).
   [src: wham/03-advanced-interactions/02-googly-eyes]
   [src: wham/03-advanced-interactions/02.02-multiple-eyes]
   [src: video:1151963531@0:00]

### Direction effects (googly eyes)

8. For a pupil/eye effect, convert the relative x/y to polar, scale and clamp
   the *distance* (apply a fraction such as 0.1 so it only leans toward the
   cursor), then convert back to x/y for the `translate`. Why: clamping x and y
   separately traps the pupil in a square; clamping the radius traces a circle.
   [src: wham/03-advanced-interactions/02-googly-eyes]
   [src: video:1148158569@1:35] [src: video:1148158569@3:25] [src: video:1148158569@6:03]
9. Do not use a CSS `transition` (or per-frame `animate()`) to smooth values
   you rewrite every frame. Use a spring motion value (`springValue`, or
   `useSpring` in React) per axis and apply it in the `change` handler. Why: a
   transition restarts on each frame with no memory of velocity, so motion
   alternates between sluggish and abrupt; spring values keep inertia and avoid
   DOM reads, and the library author confirmed this is the intended use.
   [src: wham/03-advanced-interactions/02.01-springy-motion]
   [src: video:1148960139@3:16] [src: video:1148960139@5:11]
10. Let a pointer effect disengage beyond a maximum distance (reset the
    target to 0,0 and let the spring glide home). For several parts of one
    creature, measure the range from the group's centre and share one
    `isWithinRange` decision, while each part still aims individually. Why:
    independent range checks make nine eyes latch on one at a time, which
    reads as nine creatures; a slightly different spring stiffness per part
    keeps them from moving in lockstep.
    [src: wham/03-advanced-interactions/02.02-multiple-eyes#synchronized-eyes]
    [src: wham/03-advanced-interactions/02.03-googly-in-react]
    [src: video:1150490618@0:49] [src: video:1150490618@9:41]
11. In React, keep pointer-driven values in motion values and pass the child a
    boolean like `isWithinRange`, with the child wrapped in `React.memo`.
    Why: lifting pointer position into state re-renders every child on every
    pointer move; motion libraries skip React renders on purpose, and a boolean
    prop only changes when the boundary is crossed. Register listeners in an
    effect with a cleanup. A reusable `useRelativeMousePosition(ref)` hook
    (throttled rect, returns centre-relative coordinates and the rect) must
    guard for the null first render.
    [src: wham/03-advanced-interactions/01.03-react-hooks#userelativemouseposition]
    [src: video:1150490618@6:21] [src: video:1150490618@8:01] [src: video:1150490618@12:15]
12. Spread `querySelectorAll` results into a real array before using array
    methods. Why: a `NodeList` has `forEach` but not `map`.
    [src: wham/03-advanced-interactions/02.02-multiple-eyes]

### Mapping the cursor into SVG

13. For any SVG child that follows the pointer, subtract the SVG's rect origin
    and `normalize(relative, 0, rect.width, 0, viewBoxSize)` on each axis, and
    keep the `viewBox` size in one JS constant that also writes the attribute
    (or is shared in JSX). Why: a scalable SVG renders at an arbitrary pixel
    size, so raw pixels overshoot; a shared constant stops markup and script
    drifting apart. The alternative `getScreenCTM().inverse()` +
    `matrixTransform` works and performs the same, but the generic
    `getBoundingClientRect` + `normalize` pair is easier to remember.
    [src: wham/03-advanced-interactions/03-mapping-cursor-to-svg]
    [src: wham/03-advanced-interactions/03-mapping-cursor-to-svg#an-alternative-approach]
    [src: video:1151217275@2:22] [src: video:1151217275@4:14]
14. Create SVG nodes with `createElementNS`, read `cx`/`cy` with
    `getAttribute` and wrap in `Number()`, and prepend a connecting
    `<polyline>` so circles paint above it. Keep per-event updates to a few
    dozen SVG nodes (16 was fine on a low-end phone); for dozens or hundreds
    use Canvas. Why: `createElement` makes an HTML element; attributes are
    strings; paint order follows DOM order.
    [src: wham/03-advanced-interactions/03.01-cursor-mapping-exercises#growing-circles]
    [src: wham/03-advanced-interactions/03.01-cursor-mapping-exercises#click-to-draw]
    [src: video:1151961656@3:20] [src: video:1151963531@1:36] [src: video:1151963531@2:25]

### Pointer-effect accessibility and particles

15. Give every pointer-distance effect a keyboard and touch story, plus a
    motion story: `prefers-reduced-motion` should return early from the
    handler or swap to a state flip on hover; focus (and tap) should fully
    reveal the element under `@media not (pointer: fine)`. Drive the dynamic
    values through CSS custom properties set with `style.setProperty`, so the
    focus rule that sets `filter`/`transform` wins over the pointer rule (inline
    styles beat stylesheet rules, but not when the inline value is only a
    variable). Why: plain `!important` works but is hard to override later; and
    a sighted-mouse-only reveal locks keyboard and mobile users out.
    [src: wham/03-advanced-interactions/01.01-cursor-exercises#solution]
    [src: video:1146735394@5:53] [src: video:1146735394@7:29] [src: video:1146735394@10:03]
16. Click-ripple pattern: append a particle span, position it with
    `clientX - rect.left` (relative coordinates), centre with
    `translate: -50% -50%`, give it `pointer-events: none`, clip it with
    `overflow: hidden` on the (positioned) button, keep opacity low, bail out
    when reduced motion is requested, and remove it when its animation ends.
    Why: each click must spawn a fresh node, and the ripple must not steal the
    next click. When grow and fade are separate keyframes, check
    `event.animationName` in the `animationend` handler, or use the timeout
    cleanup from Part 1 if names are auto-generated by tooling.
    [src: wham/03-advanced-interactions/01.01-cursor-exercises#solution-1]
    [src: video:1147039101@5:45] [src: video:1147039101@8:20] [src: video:1147039101@10:42]

### Wipe effects with clip-path

17. Build a wipe by transitioning between a collapsed polygon (all points on
    one edge) and the full rectangle, keeping the same number of points. Put
    the `:hover` (and a `:focus-visible` fallback) on a parent button, never on
    the clipped element itself. Why: clipped-away pixels are intangible, so a
    fully hidden element can never be hovered, and a shrinking one flickers
    when the clipped region slides out from under the cursor ("doom flicker").
    [src: wham/03-advanced-interactions/04-wipe-effects#basic-wipe-effect]
    [src: wham/03-advanced-interactions/04-wipe-effects#intangible-pixels]
18. When a clipped image needs `filter: drop-shadow()`, put the filter on a
    wrapper. Why: the shadow is painted before the clip, so the clip removes
    it. Combine the wipe with a small `scale` (4-8% is plenty) or a
    `translateY`, give each property its own curve, and trim with
    `overflow: hidden` on the parent. Why: restraint keeps the motion
    whimsical instead of overwhelming.
    [src: wham/03-advanced-interactions/04-wipe-effects#paint-order-gotcha]
    [src: wham/03-advanced-interactions/04-wipe-effects#combining-clip-path-with-transforms]
19. For a text wipe, shrink the block with `width: fit-content` (centre with
    `margin-inline: auto`) so duration does not depend on viewport width; if a
    handwriting glyph overflows its box, add a little `rem` padding to the
    element rather than hard-coding a bigger polygon in the keyframe. Why: a
    block-level element spends most of the animation on empty space, and a
    generic keyframe should assume the element is sized correctly.
    [src: wham/03-advanced-interactions/04.01-wipe-effects-exercises#text-wipe]
    [src: video:1156564518@1:50] [src: video:1156564518@3:28] [src: video:1156564518@4:15]
20. For a cursor-driven wipe, convert the pointer to a percentage of the
    element (`normalize(relativeX, 0, rect.width, 0, 100)`) and interpolate it
    into a four-point polygon; smooth it with a spring and skip it for reduced
    motion. Why: percentages keep the clip responsive to the element size.
    [src: wham/03-advanced-interactions/04.01-wipe-effects-exercises#linear-graph]
    [src: video:1156593189@0:57] [src: video:1156593189@1:45]

### Scroll-driven animations (animation-timeline)

21. Pick the timeline by what should drive progress: `scroll()` for "how far
    through the page" (reading-progress bars, anything `position: fixed`,
    self-drawing paths), `view()` for "where is this element in the viewport"
    (enter effects, parallax per layer). Drop duration and iteration count
    from the `animation` shorthand and add `animation-timeline`. Inside a
    scroll container, `scroll()` follows the nearest scroller; use
    `scroll(root block)` for the page scroll. Why: a scroll timeline on
    several items makes them move in lockstep; a view timeline staggers them
    naturally.
    [src: wham/03-advanced-interactions/05.01-animation-timeline]
    [src: wham/03-advanced-interactions/05.01-animation-timeline#ignoring-scroll-containers]
    [src: video:1154115493@0:45] [src: video:1154115493@3:51] [src: video:1155189470@0:00]
22. Always set a fill mode (usually `both`) on timeline animations, and for an
    exit-only animation at least `forwards`. Why: keyframe styles apply only
    while the animation is active, so an element would show its unanimated
    state until it enters the range (or snap back after), and Chrome can
    flicker for a frame at range edges.
    [src: wham/03-advanced-interactions/05.01-animation-timeline]
    [src: video:1154115493@8:41] [src: video:1155783539@4:51]
23. Tune `animation-range` rather than accepting `cover`: use the long form
    (`entry 0% cover 50%`) and mix range names so the effect scales with the
    viewport instead of with a fixed percentage of the element's own height;
    `calc()` can add pixels. Why: `cover` spans the whole viewport (elements
    still slide after they arrive), `entry` is too quick, and
    over-100% entry values are not responsive.
    [src: wham/03-advanced-interactions/05.02-animation-timeline-exercises#shapes-entering-on-scroll]
    [src: video:1155189470@0:48] [src: video:1155189470@2:35]
24. When a reduced-motion fallback needs a different animation, change only
    `animation-name` inside the media query. Why: the `animation` shorthand
    resets `animation-timeline` and `animation-range` (they cannot be set in
    it), silently killing the scroll link. Scroll-linked sideways motion
    defies the "scroll moves things up" expectation, so give it a fade
    fallback or none.
    [src: wham/03-advanced-interactions/05.02-animation-timeline-exercises#shapes-entering-on-scroll]
    [src: video:1155189470@4:21] [src: video:1155189470@6:02]
25. Self-draw on scroll with a `pathLength` attribute, a dash pattern, and a
    partial keyframe animating `stroke-dashoffset` to 0 under `scroll()`, all
    inside `prefers-reduced-motion: no-preference`. Why: the path itself never
    moves through the viewport, so only scroll progress works.
    [src: wham/03-advanced-interactions/05.02-animation-timeline-exercises#self-drawing-on-scroll]
    [src: video:1155577082@0:47] [src: video:1155577082@2:22]
26. To stagger words, remember that inline elements measure their nearest
    non-inline ancestor, so every word shares the heading's timeline; give each
    word a different `cover` range (or compute it with `sibling-index()` in
    `calc()`), use fill mode `both`, and wrap it in `@supports`. Why: sharing
    the ancestor gives an even cascade regardless of wrapping; `inline-block`
    would instead time words by their own position.
    [src: wham/03-advanced-interactions/05.02-animation-timeline-exercises#staggered-words]
    [src: video:1155586976@0:53] [src: video:1155586976@4:02] [src: video:1155586976@5:40]
27. To drive one element from another's progress, declare
    `view-timeline: --name` on the tracked element, reserve the name with
    `timeline-scope: --name` on a shared ancestor, and reference
    `animation-timeline: --name` on the animated element (with fill `both`).
    Why: timeline names are scoped like custom properties.
    [src: wham/03-advanced-interactions/05.03-linked-timelines]
    [src: video:1155783539@2:26] [src: video:1155783539@4:01]

### Scroll-triggered animations and scroll UX

28. Use IntersectionObserver (or a throttled `scroll` listener for "past 50%
    of the page") when a choreographed, time-based animation should fire once
    and finish regardless of further scrolling; use a driven timeline when the
    visual should track the scroll. Set `threshold` (0-1) for how much of the
    element must show, and a negative `rootMargin` (e.g. `-64px`) to fire
    later; inside an iframe add `root: document`. Why: a half-finished mascot
    looks broken, while a progress meter should scrub. If both fit, either is
    fine.
    [src: wham/03-advanced-interactions/05.04-scroll-triggered-animations#setting-the-threshold]
    [src: wham/03-advanced-interactions/05.04-scroll-triggered-animations#root-margin]
    [src: wham/03-advanced-interactions/05.04-scroll-triggered-animations#animating-based-on-global-scroll-position]
    [src: wham/03-advanced-interactions/05.04-scroll-triggered-animations#choosing-the-right-kind-of-scroll-animation]
    [src: video:1158142311@0:52] [src: video:1158142311@5:44]
29. For parallax, give each layer a `--from` offset read by a dynamic
    keyframe (`from { transform: translateY(var(--from)) }`) under a
    `scroll()` timeline (optionally `animation-range: 0px 400px`); far layers
    move little, near layers a lot. Always gate it behind
    `prefers-reduced-motion: no-preference`. Why: parallax creates an
    illusory-motion conflict between eyes and inner ear and tops the list of
    complaints; unsupported browsers degrade to a flat image.
    [src: wham/03-advanced-interactions/05.05-parallax#implementation]
    [src: wham/03-advanced-interactions/05.05-parallax#practice]
30. Do not add smooth-scrolling libraries or any scrolljacking, and push back
    if asked. Why: they override the user's chosen input device, feel sluggish
    on precise trackpads, and the cited tool ignored reduced-motion settings.
    The test is whether the user can scroll the way they would on any other site;
    sticky or fixed elements while the main content scrolls normally are fine.
    [src: wham/03-advanced-interactions/05.06-smooth-scrolling]
    [src: wham/03-advanced-interactions/05.06-smooth-scrolling#scrolljacking]
    [src: video:1157710762@3:11] [src: video:1157710762@5:52]
31. For a sticky header whose backdrop changes between sections, keep the
    header transparent and put a sticky "blocker" with each section's
    background inside that section (sticky elements stop at their parent's
    edge, handing off to the next blocker). Use `fixed` for the header or a
    negative top margin on the hero if it is `sticky`. Why: no JS and no
    visible switch point; it needs room to hide the blocker, otherwise fall back
    to a scroll-driven background change (but that loses colour transitions on
    theme toggles).
    [src: wham/03-advanced-interactions/06-sticky-trick]
    [src: video:1158588193@2:24] [src: video:1158588193@3:58]
32. Treat `animation-timeline` as an enhancement: support is around 85%
    (not Firefox at time of writing); a polyfill exists but fails for SVG,
    `timeline-scope` and var-driven keyframes, so keep the default state of the
    element acceptable without it.
    [src: wham/03-advanced-interactions/05.01-animation-timeline]
    [src: wham/03-advanced-interactions/05.05-parallax#implementation]

## Patterns

```js
// Rules 1-2: distance -> scale with a dead zone
const d = getDistanceBetweenPoints(cursor, center); // rect.left + rect.width / 2, ...
el.style.scale = clampedNormalize(d, 10, 100, 1, 0);
```

```js
// Rule 8: clamp the radius, not x and y
const [angle, dist] = convertCartesianToPolar(relX, relY);
const [x, y] = convertPolarToCartesian(angle, clamp(dist * 0.1, -10, 10));
```

```css
/* Rule 17: collapsed polygon, then full rectangle on parent hover */
.box { clip-path: polygon(0 100%, 100% 100%, 100% 100%, 0 100%); transition: clip-path 600ms; }
button:hover .box, button:focus-visible .box { clip-path: polygon(0 0, 100% 0, 100% 100%, 0 100%); }
```

```css
/* Rule 27: linked timelines */
main { timeline-scope: --section; }
.section { view-timeline: --section; }
.badge { animation: morph both; animation-timeline: --section; animation-range: contain; }
```

## Gotchas

- A negative `scale` mirrors and enlarges; always clamp scale maps. [src: video:1146072764@12:51]
- `getBoundingClientRect` `right`/`bottom` are distances from the viewport's top-left, not from the right/bottom edges; `x`/`y` alias `left`/`top`. [src: video:1146072764@7:40]
- Inline pointer-driven styles override `:focus` styles; route the dynamic part through custom properties. [src: video:1146735394@5:53]
- Playground previews run in iframes: the pointer registers only inside the frame and `rootMargin` needs `root: document`. [src: video:1148158569@7:39] [src: video:1158142311@1:41]
- With inline elements `view()` measures the parent block, not the element. [src: video:1155586976@0:53]
- Exit-only timeline animations need `forwards` or the element flashes back (visible as a blob behind Safari's translucent address bar). [src: wham/03-advanced-interactions/05.01-animation-timeline#applying-multiple-scroll-animations]
- The `animation` shorthand cannot set `animation-timeline` and resets it. [src: video:1155189470@6:02]
- `animation-trigger` (native scroll triggering) was in no browser when written. [src: wham/03-advanced-interactions/05.04-scroll-triggered-animations]
- Handwriting glyphs can overflow their box and get clipped. [src: video:1156564518@2:36]

## Exercises worth redoing

- Portrait reveal and ripple buttons: wham/03-advanced-interactions/01.01-cursor-exercises#portrait-reveal
- Growing circles and click-to-draw: wham/03-advanced-interactions/03.01-cursor-mapping-exercises#growing-circles
- Text wipe, linear graph: wham/03-advanced-interactions/04.01-wipe-effects-exercises
- Shapes entering, self-drawing, staggered words: wham/03-advanced-interactions/05.02-animation-timeline-exercises
- Parallax practice: wham/03-advanced-interactions/05.05-parallax#practice

## Sources

All 21 lessons under `kb/courses/wham/03-advanced-interactions/` listed in the front matter, plus the 19 transcripts under `kb/videos/`.
