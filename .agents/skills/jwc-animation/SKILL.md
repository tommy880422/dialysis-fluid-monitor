---
name: jwc-animation
description: "Web animation rules from Josh W Comeau's courses (CSS for JS Developers, Joy of React, Whimsical Animations): transitions, transforms, keyframes, easing and linear() springs, reduced motion, SVG, scroll-driven effects, View Transitions, Motion (Framer Motion) layout animations, Canvas. Use when writing or reviewing any animation, transition, hover effect, enter or exit animation, micro-interaction, smooth scrolling (`scroll-behavior`, `scrollIntoView`, jump links) or SVG/canvas visual, and when debugging 'animation is janky', 'flickers on hover', 'animation does not play', 'snaps back at the end', 'exit animation never shows', 'transform does nothing', 'text stretches during layout animation', 'spring feels sped up', 'canvas is blurry'. Layout CSS lives in jwc-css-layout, React state and effects in jwc-react-patterns."
---

# jwc-animation

Rules for motion on the web, restated for use while coding. Rule ids
(`anim-<area>-<n>`) come from the full rules index and the course KB, which live in the Josh-W-Comeau harvest project on the author's main machine (not bundled); each rule has a *why* and `[src:]` citations. Where the 2021 CSS course and the 2026
WHAM course disagree, WHAM wins and the rule says so. Load a reference file
only when the task touches that area.

## Always-on rules

1. Motion is opt-in: `transition`/`animation` only inside
   `@media (prefers-reduced-motion: no-preference)`; JS checks
   `matchMedia('(prefers-reduced-motion: no-preference)').matches` on every
   trigger and returns before creating nodes; Motion gets
   `<MotionConfig reducedMotion="user">`. (anim-a11y-1)
2. Under reduced motion remove anything that *looks* like it moves; keep
   fades and colour; never the global `0.01ms !important` reset.
   (anim-a11y-2)
3. Hover effects only on interactive elements, with `:focus-visible` parity
   and a touch/keyboard path; decorative particles `aria-hidden` +
   `pointer-events: none`. (anim-a11y-3)
4. Name transitioned properties, never `transition: all`; base selector =
   exit, `:hover`/open state = enter. (anim-css-1)
5. Trigger on the interactive parent, animate a child, so the hovered box
   never moves out from under the cursor. (anim-css-2)
6. Animate `transform`/`opacity` first, `will-change: transform` only on the
   element you transition; anything else must be profiled on low-end
   hardware. (anim-css-3)
7. Easing by story: `ease-out` in, `ease-in` only when leaving, `linear`
   for spinners, `ease-in-out` with `alternate`; springs via a generated
   `linear()` token stored with its duration behind `@supports`.
   (anim-ease-1, anim-ease-3)
8. Fill modes on purpose: `backwards` with a delay, `forwards` to persist,
   `both` deliberately (a filled value beats later inline styles).
   (anim-keyframes-2)
9. Transition for state changes, keyframes for loops, sequences and
   fresh-node enters; partial keyframes + custom properties for reuse.
   (anim-keyframes-1, anim-keyframes-3)
10. 200-500 ms; blocking UI enters slow/exits fast, feedback the reverse;
    stagger with delays at 30-70% of the duration. (anim-design-2,
    anim-design-3)
11. Motion: `motion.x`, spring `transition` shared by every nested element,
    `initial={false}` for persisted state, `layout="position"` around text,
    `layoutId` = `useId()` + item id = `key`. (anim-motion-1..3)
12. View Transitions: guard `startViewTransition`, unique names, never
    `transform` the group, exits via VT and enters via keyframes.
    (anim-vt-1..3)
13. SVG: inline + `viewBox`, explicit fill, `px` units in CSS,
    `transform-origin` in viewBox pixels, ids prefixed with `useId`.
    (anim-svg-1, anim-svg-4)
14. Canvas: DPR-scaled setup helper, rAF loop with capped delta time,
    data in refs not state. (anim-canvas-1, anim-canvas-2, anim-canvas-4)

## How to apply

Writing: (1) name the purpose and category (anim-design-1); (2) pick the
layer: CSS transition, keyframes, `linear()` spring, Motion, View
Transition, canvas (anim-keyframes-1, anim-motion-4); (3) write the base
and the reduced-motion variant together (anim-a11y-1/2); (4) choose
properties and easing (anim-css-3, anim-ease-1); (5) add the keyboard and
touch path (anim-a11y-3); (6) test on a slow device and with the DevTools
reduced-motion emulation.

Reviewing: grep for `transition: all`, `animation-fill-mode: both` by
habit, `:hover { transition }` without a base transition, `transform` on
inline elements, missing `prefers-reduced-motion`, `layoutId` from a bare
number, `setInterval` draw loops, `top/left` pointer effects without
`clampedNormalize`, scroll-jacking libraries.

## Debug recipes

- Flickers on hover: hovered element moves out from under the cursor
  (anim-css-2); clipped pixels are intangible (anim-pointer-2). Buttons: scale
  a `::before` border, not the text (anim-design-4, design-orchestration.md).
  [src: wham/animation-design/02.01-button-scaling-trick]
- Animation does not play: inline element (anim-css-4), two keyframes both
  setting `transform` or a partial keyframe listed after a full one
  (anim-keyframes-3), Motion step missing (anim-motion-1), `animation`
  shorthand reset `animation-timeline` (anim-scroll-1), SVG `d` command
  lists differ or a Motion 14 `d` target is a bare string instead of
  `path("M ...")` (anim-svg-2), unitless SVG length (anim-svg-1).
- Scroll animation works in dev but does nothing after build: the minifier
  folded `animation` + `animation-timeline` into a shorthand Chromium drops;
  use longhands (anim-scroll-1, catalog finding, not from the course).
- Snaps back / flashes at start: fill mode (anim-keyframes-2); delayed
  fade without `backwards`; timeline animation without `both`
  (anim-scroll-1).
- Exit animation never shows: node was removed by `{isOpen && ...}`. Keep it
  mounted and drive the end state from React state (`translateX(isShown ?
  '0%' : '100%')`, transition on the base rule; anim-css-1), or use View
  Transitions (anim-vt-3) or Motion. A `setTimeout` unmount needs cleanup
  (jwc-react-patterns, hooks-and-effects.md).
  [src: joy-of-react/03-hooks/05.05-on-mount-exercises#toasty]
- Exit snaps while enter is smooth: transition declared only under `:hover`
  (anim-css-1).
- Janky: layout property on an in-flow box, missing `will-change`, rAF
  loop on the main thread; profile on a budget phone (anim-css-3).
- Spring feels sped up or tight: interrupted `linear()` transition
  (anim-ease-4); CSS transition fighting Motion (anim-motion-1).
- Text stretches / slides in from the side / elements teleport or blink
  (Motion): anim-motion-2, anim-motion-3.
- Dialog "flies to the sun" in a View Transition: your `transform` on the
  group (anim-vt-2). Button unclickable mid-transition: anim-vt-4.
- SVG rotates around the wrong point: `transform-origin` must be the
  element's own coordinates in px (anim-svg-1).
- Canvas blurry or drawing tiny in a corner: DPR setup (anim-canvas-1);
  everything spins / speeds up at 120 Hz: anim-canvas-2/3. Trail beads into
  dashes or never fully clears: opaque strokes, periodic full clear
  (anim-canvas-3).
- Pointer effect lopsided or strobing: you measured the element you move
  (anim-pointer-1).
- Motion still moves under reduced motion: `animate()` on a motion value or
  `useSpring` is not gated by `MotionConfig` (anim-a11y-1). Hydration error
  #418 only under reduced motion: `useReducedMotion()` markup rendered
  before mount (anim-motion-4, jwc-react-patterns react-ssr-2).
- Cancel rotation replays on the next open: standalone `rotate`, remove
  `data-action` after the exit (anim-design-2).
- SVG mask or gradient vanishes when the component renders twice:
  hard-coded ids (anim-svg-4). Ring segment flips to a wrong colour: `0ms`
  keyframe from a translucent `color-mix` (anim-svg-3).
- Sliding VT image spills out of its group or brightens over the old one:
  `overflow: clip` on the group, `mix-blend-mode: normal` (anim-vt-2).
- IntersectionObserver fires for every card on load: gate on
  `intersectionRatio >= threshold` (anim-scroll-2).

## References (read on demand)

- `references/accessibility.md`: the reduced-motion contract per layer
  (CSS, JS, Motion, VT, canvas), what to disable, keyboard/touch parity.
- `references/transitions-transforms.md`: transition idioms, doom
  flicker, transform semantics and origin, performance, 3D contexts.
- `references/easing-springs.md`: preset families, custom Beziers, spring
  tuning, `linear()` tokens with fallback, when to go to JS springs.
- `references/keyframes-particles.md`: fill modes, shorthand, partial and
  dynamic keyframes, loops, the particle recipe, React particles.
- `references/design-orchestration.md`: categories, durations,
  action-driven states, staggers, boops, squash/stretch, sound.
- `references/motion-layout.md`: Motion flow, `layout`, `layoutId`,
  `LayoutGroup`, troubleshooting table, Next.js config.
- `references/view-transitions.md`: lifecycle, pseudo-elements, exits,
  stacking, interrupts, cross-document, React `<ViewTransition>`.
- `references/svg.md`: shapes, viewBox, paths and arcs, animating
  attributes and `d`, self-drawing, masks, `<use>`, SVG in React.
- `references/pointer-scroll.md`: distance mapping, springs for per-frame
  targets, SVG cursor mapping, wipes, `animation-timeline`,
  IntersectionObserver, parallax, sticky blocker.
- `references/canvas.md`: setup helper, draw loop, delta time, transforms,
  trails/noise/particles, canvas vs SVG, React and OffscreenCanvas.
- `references/support-notes.md`: dated browser-support notes for
  `linear()`, scroll-driven animations, View Transitions, `d: path()`,
  CSS trig, `sibling-index()`, OffscreenCanvas.

Full notes with exercises (sibling skill `jwc-course-notes`, installed next to this one): `jwc-course-notes/topics/{css-transforms-transitions-and-performance,easing-and-springs,animation-design-and-accessibility,particles-and-keyframe-techniques,svg-fundamentals,svg-animation-masks-and-react,pointer-and-scroll-interactions,view-transitions,canvas-fundamentals-and-techniques,layout-animations-with-motion,animation-challenges}.md`.
Cross-skill: layout, stacking and overflow in `jwc-css-layout`; state,
effects, refs and memo in `jwc-react-patterns`.
