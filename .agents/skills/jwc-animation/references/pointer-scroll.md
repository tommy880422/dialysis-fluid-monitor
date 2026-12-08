# Pointer and scroll interactions reference (jwc-animation)

Rules anim-pointer-1..2, anim-scroll-1..2. Source: WHAM advanced
interactions 00-06; WHAM challenges 07, 09.

## Pointer distance (anim-pointer-1)

```js
const d = getDistanceBetweenPoints(cursor, { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
el.style.scale = clampedNormalize(d, 10, 100, 1, 0);
```

- `pointermove` on `window`, `clientX/Y` against a bounding box; nothing is
  time-based, the page repaints because events arrive that often.
  [src: wham/03-advanced-interactions/01-cursor-interactions]
- Dead zone (~10 px) and clamping: nobody hits the centre pixel, and an
  unclamped map goes negative past the far bound (negative `scale`
  mirrors). [src: video:1146072764@12:51]
- Measure a stable parent, not the element you move: feedback makes the
  response lopsided or strobes above 3 Hz.
  [src: wham/03-advanced-interactions/01-cursor-interactions#dont-change-what-you-measure]
- Each property gets its own min/max distances (blur settles at 50 px,
  rise at 20 px). [src: wham/03-advanced-interactions/01.01-cursor-exercises#portrait-reveal]
- Throttle only the rect read (~500 ms), not the handler; do not measure
  once at load, do not re-measure in scroll/resize handlers (as frequent as
  pointer events, still miss accordion changes).
  [src: wham/03-advanced-interactions/01.02-perf-optimizations#throttling-to-the-rescue]
  [src: wham/03-advanced-interactions/01.02-perf-optimizations#measuring-once-at-the-start]
- Catalog QA: a cached rect (googly-eyes caches it for 500 ms) leaves a stale
  centre after a scroll until the TTL expires; invalidate the cache on
  scroll/resize (mark it dirty, re-read on the next pointer event; do not
  measure inside those handlers). Tests must wait past the TTL.
- Measure before optimising: a polar round trip costs ~0.02 ms; nine
  listeners performed like one. [src: wham/03-advanced-interactions/02.02-multiple-eyes]
- SVG children: subtract the SVG's rect origin, `normalize(rel, 0,
  rect.width, 0, VIEWBOX)`, one constant shared with the markup
  (`getScreenCTM().inverse()` works too). Keep per-event SVG nodes to a few
  dozen; use canvas beyond. [src: wham/03-advanced-interactions/03-mapping-cursor-to-svg]
  [src: wham/03-advanced-interactions/03.01-cursor-mapping-exercises#growing-circles]
- `getBoundingClientRect` `right`/`bottom` are distances from the viewport's
  top-left. [src: video:1146072764@7:40]

## Smoothing, direction, React (anim-pointer-2)

- Per-frame targets: never a CSS `transition` (restarts each frame, no
  velocity memory). `springValue` (Motion) or `useSpring` per axis, apply in
  its `change` handler. [src: wham/03-advanced-interactions/02.01-springy-motion]
- Googly eyes: relative x/y to polar, scale the distance (x0.1) and clamp
  it (clamping axes traps the pupil in a square), back to x/y for
  `translate`. [src: wham/03-advanced-interactions/02-googly-eyes]
- Disengage beyond a max distance (target 0,0, spring glides home); for
  several parts share one `isWithinRange` from the group's centre; slightly
  different stiffness per part. [src: wham/03-advanced-interactions/02.02-multiple-eyes#synchronized-eyes]
- React: pointer values in motion values, children `React.memo` with a
  boolean prop; a `useRelativeMousePosition(ref)` hook with a throttled
  rect that guards the null first render (effects and refs: see
  jwc-react-patterns). [src: wham/03-advanced-interactions/01.03-react-hooks#userelativemouseposition]
- Dynamic values via `style.setProperty('--x', ...)` so a `:focus` rule
  setting `filter`/`transform` still wins (inline styles beat the sheet
  unless the inline value is only a variable); `!important` only as a
  fallback. [src: wham/03-advanced-interactions/01.01-cursor-exercises#solution]
- Click ripple: append a span at `clientX - rect.left`, `translate: -50%
  -50%`, `pointer-events: none`, `overflow: hidden` on the positioned
  button, remove on `animationend` filtered by `event.animationName` (or a
  timeout when tooling renames keyframes).
  [src: wham/03-advanced-interactions/01.01-cursor-exercises#solution-1]
- Pinterest-style tap menu: record `{ x: clientX, y: scrollY + clientY }`
  (button centre when `ev.detail === 0`), fan out with polar `--angle` and a
  `--current-distance` that defaults to the end distance for reduced motion.
  [src: wham/animation-challenges/07-pinterest#solution]
- Physics on DOM (exploding words): per-word position and velocity, rAF +
  delta time, `atan2` toward the cursor, speed from `clampedNormalize`,
  additive velocity, drag `Math.exp(-k * dt)`.
  [src: wham/animation-challenges/09-exploding-clicks#solution]

## Wipes with clip-path

```css
.box { clip-path: polygon(0 100%, 100% 100%, 100% 100%, 0 100%); transition: clip-path 600ms; }
button:hover .box, button:focus-visible .box { clip-path: polygon(0 0, 100% 0, 100% 100%, 0 100%); }
```

- Same number of points, trigger on the parent (intangible pixels, doom
  flicker). [src: wham/03-advanced-interactions/04-wipe-effects#basic-wipe-effect]
- `drop-shadow` on a wrapper (filters paint before the clip); combine with
  a small `scale` (4-8%) or `translateY`, each with its own curve.
  [src: wham/03-advanced-interactions/04-wipe-effects#paint-order-gotcha]
- Text wipe: `width: fit-content` so duration does not depend on viewport
  width; `rem` padding for overflowing glyphs.
  [src: wham/03-advanced-interactions/04.01-wipe-effects-exercises#text-wipe]
- Cursor-driven wipe: pointer to a percentage of the element, interpolated
  into the polygon, smoothed with a spring.
  [src: wham/03-advanced-interactions/04.01-wipe-effects-exercises#linear-graph]

## Scroll-driven (anim-scroll-1)

```css
/* Longhands, not the `animation` shorthand: see the minifier gotcha below. */
.bar { animation-name: grow; animation-timing-function: linear; animation-fill-mode: both;
       animation-timeline: scroll(root block); }
.card { animation-name: enter; animation-fill-mode: both; animation-timeline: view();
        animation-range: entry 0% cover 50%; }
main { timeline-scope: --section; } .section { view-timeline: --section; }
.badge { animation-name: morph; animation-fill-mode: both; animation-timeline: --section;
         animation-range: contain; }
```

- Gotcha (catalog finding, not from the course): `animation: grow linear
  both` plus `animation-timeline: scroll()` in the same rule works in dev,
  but a CSS minifier (Astro/Vite build, lightningcss/esbuild) folds them
  into one `animation` shorthand containing `scroll()`, which Chromium
  drops, so the scroll animation does nothing after build. Use longhands
  (`animation-name`, `animation-timing-function`, `animation-fill-mode`,
  `animation-timeline`), or at least declare `animation-timeline` after the
  shorthand in a separate rule. Verified in
  catalog/src/demos/animation/pointer-and-scroll-interactions/scroll-progress-bar.

- Still a keyframe animation (easing, partial keyframes, fill modes apply),
  mapped onto scroll progress. [src: wham/03-advanced-interactions/05.01-animation-timeline]
- `scroll()` for page progress (lockstep across items), `view()` for the
  element's own position (natural stagger); `scroll()` follows the nearest
  scroller, `scroll(root block)` for the page.
  [src: wham/03-advanced-interactions/05.01-animation-timeline#ignoring-scroll-containers]
- Fill `both` always (exit-only at least `forwards`), or elements flash
  outside the range. [src: wham/03-advanced-interactions/05.01-animation-timeline#applying-multiple-scroll-animations]
- `animation-range`: mix names (`entry 0% cover 50%`) so the effect scales
  with the viewport; `cover` alone keeps sliding after arrival.
  [src: wham/03-advanced-interactions/05.02-animation-timeline-exercises#shapes-entering-on-scroll]
- Inline elements measure their nearest block ancestor; staggered words
  share the heading's timeline with different `cover` ranges.
  [src: wham/03-advanced-interactions/05.02-animation-timeline-exercises#staggered-words]
- Self-draw on scroll: `pathLength`, dash pattern, partial keyframe to
  `stroke-dashoffset: 0` under `scroll()`.
  [src: wham/03-advanced-interactions/05.02-animation-timeline-exercises#self-drawing-on-scroll]
- Parallax: `from { transform: translateY(var(--from)) }` per layer under
  `scroll()`; always gated behind reduced motion.
  [src: wham/03-advanced-interactions/05.05-parallax#implementation]
- Enhancement only: keep the default state acceptable; the polyfill fails
  for SVG, `timeline-scope` and var-driven keyframes (see support-notes.md).
  [src: wham/03-advanced-interactions/05.01-animation-timeline]

## Scroll-triggered and scroll UX (anim-scroll-2)

- `IntersectionObserver` with `threshold` (0-1) and negative `rootMargin`
  (`-64px` fires later; `root: document` inside iframes) for one-shot
  choreography; a throttled `scroll` listener for "past 50% of the page".
  [src: wham/03-advanced-interactions/05.04-scroll-triggered-animations#setting-the-threshold]
  [src: wham/03-advanced-interactions/05.04-scroll-triggered-animations#root-margin]
- Catalog QA: gate on `entry.intersectionRatio >= threshold` (or
  `isIntersecting`); the initial callback fires for every observed target.
  A fast scroll jump that skips a card is fine, it stays observed.
- Driven when the visual should track the scroll, triggered when it should
  finish regardless. [src: wham/03-advanced-interactions/05.04-scroll-triggered-animations#choosing-the-right-kind-of-scroll-animation]
- Sticky header backdrop: transparent header plus a sticky "blocker" with
  each section's background inside the section; IO + transition remains
  acceptable when theme-toggle colour transitions matter.
  [src: wham/03-advanced-interactions/06-sticky-trick]
- No smooth-scroll libraries, no scrolljacking; sticky/fixed elements while
  content scrolls normally are fine.
  [src: wham/03-advanced-interactions/05.06-smooth-scrolling#scrolljacking]
