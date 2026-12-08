# Transitions, transforms, performance reference (jwc-animation)

Rules anim-css-1..5. Sources: css-for-js module 8 lessons 01-08, 13-18;
WHAM animation primer 02-02.02; WHAM particles 04.02, 08, 08.01.

## Transitions (anim-css-1, anim-css-2)

- Name the properties: `transition: transform 250ms, opacity 400ms`.
  `transition: all` makes a later unrelated declaration animate by
  surprise. [src: css-for-js/08-animations/02-transitions]
- Base selector holds the exit transition; `:hover` (or the open state)
  overrides with the enter transition. Declared only under `:hover`, the
  transition vanishes when the pointer leaves and the exit snaps.
  [src: video:580398586@0:59] [src: wham/animation-design/03.02-asymmetrical-animations]
- Doom flicker: if the hovered element moves out from under the cursor it
  toggles between states. Put `:hover`/`:focus-visible` on the interactive
  parent and transform a child (`<span>` inside a `<button>`, since `<div>`
  is not allowed there). Hover bubbles, so the parent stays hovered.
  [src: css-for-js/08-animations/02-transitions#doom-flicker] [src: video:580324177@1:00]
- The same applies to `clip-path` wipes: clipped pixels cannot be hovered
  at all, so a fully hidden element never receives hover.
  [src: wham/03-advanced-interactions/04-wipe-effects#intangible-pixels]
- Photo zoom: scale the `<img>`, `overflow: hidden` + `border-radius` +
  `display: block` on the nearest wrapper; keep the clip low in the tree so
  badges that hang over the edge are not cropped.
  [src: css-for-js/08-animations/02-transitions#photo-zoom] [src: video:594243367@6:08]
- Hover-menu debounce: `transition-delay` on the closing state
  (`opacity 400ms` + `300ms` delay closed, `100ms` + `0ms` open), written as
  the longhand. [src: css-for-js/08-animations/02-transitions#delays]
- A hover lift via transform does not change layout or the hit area; the
  focus outline on the parent stays put. [src: video:580324177@3:34]
- Enter/exit in React without unmounting: keep the node mounted, let state
  (here an IntersectionObserver flag) pick the end `transform`, and keep the
  `transition` on the base rule so both directions animate. Conditional
  rendering (`{isShown && ...}`) removes the node and the exit never plays.
  [src: joy-of-react/03-hooks/05.05-on-mount-exercises#toasty] [src: css-for-js/08-animations/10-action-driven-animation]

```css
.link:hover .thumb, .link:focus-visible .thumb { transform: scale(1.1); transition: transform 200ms; }
.thumb { transition: transform 600ms; will-change: transform; }
.menu { opacity: 0; transition: opacity 400ms; transition-delay: 300ms; }
.nav:hover .menu { opacity: 1; transition: opacity 100ms; transition-delay: 0ms; }
```

```jsx
const [isShown, setIsShown] = React.useState(false);  // set from an IntersectionObserver
const translateX = isShown ? '0%' : '100%';
<div className="wrapper" style={{ transform: `translateX(${translateX})` }} />
// .wrapper { transition: transform 200ms; }   (on the base rule)
```

## Transform semantics (anim-css-4)

- `transform` runs after layout: siblings never notice; it behaves like
  `top/left` on a relative element, not like margin.
  [src: css-for-js/08-animations/01-transforms#translation]
- `translate()` percentages refer to the element's own box (unique in CSS);
  `translateY(-100%)` moves it up by its own height, `calc(100% + 16px)`
  adds a buffer. `scale()` is a multiple of its own size and warps text and
  children with it (scale a wrapper and inverse-scale the child when content
  must not distort, which is what Motion does).
  [src: css-for-js/08-animations/01-transforms#translation]
  [src: css-for-js/08-animations/01-transforms#scale]
- Functions in one `transform` value apply right to left and none of them
  move the origin: `rotate() translateX()` orbits, `translateX() rotate()`
  spins in place at an offset.
  [src: css-for-js/08-animations/01-transforms#combining-multiple-operations]
- `transform-origin` defaults to the geometric centre; set percentages on
  the visual pivot (`75% 80%` for a waving hand). Keywords like `bottom`
  refer to the text box, not the glyph. [src: wham/animation-primer/02.01-transform-origin]
  [src: video:580893250@4:13]
- Inline elements ignore transforms: use `inline-block` or Flex/Grid.
  [src: css-for-js/08-animations/01-transforms#inline-elements]
- Standalone `translate`/`rotate`/`scale` properties: only when two
  animations must drive separate channels. They have no 3D or skew, no
  single-axis forms, and a fixed scale -> rotate -> translate order; two
  keyframes that both set `transform` overwrite each other.
  [src: wham/animation-primer/02.02-standalone-functions#downsides]
- A keyframe that sets `transform` overrides the element's own
  `transform`; an offset that must coexist (an overshoot "overfill") needs
  negative margin instead. [src: video:594295450@8:22]

## Performance (anim-css-3)

- Pixel pipeline: style -> layout -> paint -> composite. `width`, `height`,
  `margin` re-run layout; `background-color` repaints; `transform` and
  `opacity` composite alone. Prefer `scaleY()` over `height`, `translate()`
  over `top`. [src: css-for-js/08-animations/08-animation-performance#the-pixel-pipeline]
- Resolution of the course conflict: WHAM's A/B test found the
  transform-vs-`top/left` threshold at ~600 particles on an M4 but ~55 on a
  budget phone, and that the real win is sub-pixel smoothness (Chromium
  only; Firefox needs a `rotateZ(0.1deg)` nudge). Layout animation is fine
  when tested: absolutely positioned boxes, text that must reflow, a
  button's `::before` growing with `width/height` + `inset`, size changes
  inside a View Transition.
  [src: wham/01-particles/04.02-transform-benefits#smoother-motion]
  [src: wham/animation-design/02.01-button-scaling-trick#symmetrical-growth]
  [src: wham/03-advanced-interactions/07.02-vt-matrix-transforms#changes-in-size]
- `will-change: transform` on the specific element you transition removes
  the CPU/GPU hand-off snap; it costs video memory per layer, so do not
  sprinkle it. `translateZ(0)` is the legacy fallback.
  [src: css-for-js/08-animations/08-animation-performance#hardware-acceleration]
  [src: video:594243367@11:06]
- Profile on cheap hardware in Chromium, outside an iframe, with DevTools
  off the Elements pane: Frames ~16.6 ms, Main row mostly empty, red flags
  are over budget. CPU throttling is a rough scale, not a device.
  [src: wham/01-particles/08-evaluating-performance] [src: video:1079442618@9:53]
- CSS and WAAPI animations run off the main thread; rAF loops and
  timeline libraries (GSAP) run on it, stutter when JS is busy, and fall
  out of sync with the clock. [src: wham/02-svg/05-css-vs-js#comparing-css-keyframes-to-javascript-loops]
- Do not pool DOM nodes for particles: no measurable gain, stale-state
  bugs, hundreds of nodes pinned in memory.
  [src: wham/01-particles/08.01-object-pooling#conclusion]
- Libraries only for what CSS cannot do: layout/shared-element morphs
  (Motion, ~44 kB), springs with real interrupts (Motion, React Spring
  ~19 kB), timeline orchestration (GSAP). Skip libraries that re-package CSS.
  [src: css-for-js/08-animations/16-ecosystem-world-tour#other-libraries]
  [src: css-for-js/08-animations/16-ecosystem-world-tour#motion]

## 3D (anim-css-5)

```css
.outer { overflow: hidden; }                       /* clip here, never on the context */
.grid  { perspective: 500px; transform-style: preserve-3d; }
.card-link { transform-style: inherit; }           /* every wrapper in between */
.card-link:hover .card { transform: rotateX(-35deg); }
```

- `perspective` on the parent gives siblings one vanishing point;
  `preserve-3d` makes z-position decide paint order instead of `z-index`.
  [src: css-for-js/08-animations/13-3d-transforms#applying-perspective]
  [src: css-for-js/08-animations/14-3d-rendering-contexts#3d-rendering-contexts]
- The context is not inherited through wrappers; `transform-style:
  inherit` on each. [src: css-for-js/08-animations/15-gotchas#applying-perspective-to-descendants]
- `overflow`, `clip-path`, `opacity`, `filter`, `mix-blend-mode` on the
  context element flatten it silently; Chrome may grow a scrollbar when a
  rotated card overflows, so clip on an outer wrapper.
  [src: css-for-js/08-animations/15-gotchas#scrollburglars-and-broken-rendering-contexts]
- `perspective` in `cm`/`in` is meaningless (`1cm` = 38px); pick pixels by
  eye. [src: css-for-js/08-animations/13-3d-transforms#isometric-vs-perspective]

## styled-components

Build keyframes with the `keyframes` helper (unique names; vanilla
`@keyframes` names are global) and keep reusable fades/slides in one
helpers file. [src: css-for-js/08-animations/06-with-styled-components]
