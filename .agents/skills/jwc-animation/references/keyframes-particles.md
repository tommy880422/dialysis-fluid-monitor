# Keyframes and particles reference (jwc-animation)

Rules anim-keyframes-1..5. Sources: css-for-js module 8 lessons 03-05,
07; WHAM animation primer 01, 01.01; WHAM particles 00-13.01; WHAM
challenges 01 (Kirby).

## Transition vs keyframes (anim-keyframes-1)

- `transition` smooths a property change caused by state; `@keyframes`
  runs as soon as a valid `animation` exists and is the only one that can
  loop, have steps or be paused.
  [src: css-for-js/08-animations/05-dynamic-updates#animations-vs-transitions]
- Freshly created nodes: setting start and end values in the same frame
  keeps only the end, so enter animations of new elements are keyframes
  (the `setTimeout(1)`/rAF trick is a hack; `@starting-style` not
  recommended). Fire-and-forget triggers too: a hover transition reverses
  mid-way and misses quick hover-throughs. [src: wham/01-particles/04-dispersion]
  [src: video:1073687233@0:49]
- Stop a loop with `animation-play-state: paused`, not by removing the
  `animation` (which drops the keyframe styles and jumps).
  [src: css-for-js/08-animations/05-dynamic-updates#playing-and-pausing]
- Keyframe declarations are their own cascade origin: they beat author
  styles and inline styles while active (shown crossed out in DevTools);
  only Firefox honours `!important` over them.
  [src: css-for-js/08-animations/04-fill-modes] [src: wham/animation-primer/01.01-fill-modes#tradeoffs]

## Fill modes and shorthand (anim-keyframes-2)

- Keyframe styles apply only while the animation runs: without a fill mode
  a fade-out snaps back; with a delay the element is visible before it
  starts. `backwards` with any delay; `forwards` when the end must persist;
  `both` chosen per animation.
  [src: css-for-js/08-animations/04-fill-modes#filling-backwards]
  [src: wham/animation-primer/01.01-fill-modes#animation-delays]
- Resolution: css-for-js said "add `both` by habit"; WHAM shows a
  `forwards` `opacity: 1` blocks a later slider or toggle. Pick on purpose.
  [src: wham/animation-primer/01.01-fill-modes#tradeoffs]
- Alternative to `forwards`: put the end value on the element's own rule
  (`opacity: 0`). While running, `@keyframes` form their own cascade origin
  applied after author selectors, so they win regardless of specificity;
  afterwards the rule takes over. [src: css-for-js/08-animations/04-fill-modes]
- Shorthand: name, duration, then the rest in any order (unique types);
  write `animation-delay` as a longhand because delay and duration are both
  `<time>`. [src: css-for-js/08-animations/03-keyframe-animations#shorthand-values]
- The shorthand cannot set and *resets* `animation-timeline` and
  `animation-range`; in a media query change only `animation-name`.
  [src: wham/03-advanced-interactions/05.02-animation-timeline-exercises#shapes-entering-on-scroll]

## Reusable keyframes (anim-keyframes-3)

```css
@keyframes fadeToTransparent { to { opacity: 0; } }
@keyframes disperse { to { transform: translate(calc(cos(var(--angle)) * var(--distance)),
                                               calc(sin(var(--angle)) * var(--distance))); } }
.particle { animation: disperse var(--travel-duration) var(--ease-out) forwards,
                       fadeToTransparent var(--fade-duration) var(--fade-delay, 0ms) forwards; }
```

- Partial keyframes: the missing side falls back to the element's own
  current value, so one `fadeToTransparent` serves elements with different
  resting opacities. [src: wham/01-particles/03-partial-keyframes#utility-keyframes]
  [src: wham/01-particles/03-partial-keyframes#omitting-the-destination]
- Custom properties inside keyframes resolve where the animation is
  applied; include the unit when JS sets them (`deg`, `px`, `ms`) and give
  a default (`var(--rotation, 0deg)` or on the class).
  [src: wham/01-particles/06-dynamic-keyframes]
  [src: wham/01-particles/06.01-dynamic-keyframes-exercises#user-controllable-values]
- Stacking: comma-separated list, each keyframe owning its property and
  its own `--*-duration` variable (a positional duration list swaps
  timings when reordered). Two keyframes on the same property: full one
  first, partial after (values multiply; iOS 16 and older ran them in
  sequence, accept it). [src: wham/animation-primer/01-keyframe-animations#stacked-animations]
  [src: wham/01-particles/03-partial-keyframes#animating-to-a-dynamic-value]
  [src: video:1073687233@5:02]
- Split a multi-property entrance into one keyframe per property so each
  gets its own duration and delay; order stages with a shared constant used
  by CSS and a JS timeout (`animationend` was reported unreliable).
  [src: wham/01-particles/12.02-accessories#popping-circle]
- styled-components: `keyframes` helper, reusable fades in one file.
  [src: css-for-js/08-animations/06-with-styled-components]

## Loops (anim-keyframes-4)

- `alternate infinite` + two-step keyframe + symmetric curve; halve the
  duration you had for the three-step version. `alternate` mirrors the
  timing function, so `ease` stalls at one end.
  [src: css-for-js/08-animations/03-keyframe-animations#alternating-animations]
- Bounces: keyframe only the destination with an exaggerated ease-out and
  let `alternate` supply the fall. [src: wham/01-particles/06.01-dynamic-keyframes-exercises#bouncing-balls]
- Pauses between iterations are baked into percentages (`0%, 10%, 100%`
  open, `5%` closed) over a long duration; `animation-delay` delays only the
  first run. [src: wham/02-svg/04.02-animation-exercises]
- The timing function applies per keyframe step; a four-step spin with
  `ease` stalls every 25%. WAAPI `element.animate` eases the whole (defaults
  to `linear`, option named `easing`).
  [src: css-for-js/08-animations/03-keyframe-animations#multi-step-animations]
  [src: css-for-js/08-animations/16-ecosystem-world-tour#the-web-animations-api]
- Falling/looping particles: different non-multiple durations per element,
  `var(--delay, 0ms)` + `backwards`, start at `translateY(-100%)` inside an
  `overflow: hidden` container. [src: wham/01-particles/04.03-dispersion-exercises#solution]

## The particle recipe (anim-keyframes-5)

1. Loop `range(n)`, create a `<span>` (`<div>` is invalid inside a button),
   `position: absolute; inset: 0; margin: auto` + width/height, so it starts
   at the host's centre and moves by transform.
   [src: wham/01-particles/01-initial-structure#particle-generation]
   [src: wham/01-particles/04.01-alternative-approach]
2. Angle from the index plus jitter: `normalize(i, 0, N, 0, 360) +
   random(-JITTER, JITTER)` (JITTER ~30-40deg for five); distance with a
   minimum so the burst is a donut, not a square.
   [src: wham/01-particles/09-particle-distribution] [src: wham/01-particles/07-polar-coordinates]
3. Convert polar to Cartesian in CSS (`calc(cos(var(--angle)) *
   var(--distance))`, angle carries `deg`) or in a JS helper (radians);
   pick one. Directional sprays: centre angle +/- spread.
   [src: wham/01-particles/07.01-trigonometry-101] [src: wham/01-particles/07.02-polar-exercises#magic-wand]
4. Randomise fade duration/delay, travel duration, size, twinkle per
   particle; link timing to distance via `normalize`; exaggerate while
   tuning, then dial back. [src: wham/01-particles/12.01-tweaks#tweaking-dynamics]
5. One `normalize(value, fromMin, fromMax, toMin, toMax)` helper everywhere,
   `clampedNormalize` when the output must stay in range; a `clamp` that
   tolerates reversed bounds (lodash's does not).
   [src: wham/01-particles/10-linear-interpolation] [src: wham/01-particles/10.02-lerp-utils#utility-functions]
6. Colour: `hsl(random hue, 100%, 80%)` pastels; shift over time with
   `filter: hue-rotate()` (hsl-to-hsl interpolates through RGB with a grey
   dead zone; `0deg` to `360deg` does nothing).
   [src: wham/01-particles/12.03-colors#css-filters-to-the-rescue]
7. Cleanup: one `setTimeout` per burst removing the whole array after
   `MAX_FADE + DELAY + 200ms`, the duration coming from one constant passed
   to CSS as a custom property. Per-particle timers are acceptable for
   streams when profiled. [src: wham/01-particles/01.01-cleanup#particle-cleanup]
   [src: video:1078765307@8:21]
8. Inert: `pointer-events: none`, `user-select: none`, `aria-hidden`;
   skip generation under reduced motion.
   [src: wham/01-particles/01.01-cleanup#particle-cleanup]
9. Full-page effects: `position: fixed; inset: 0; overflow: hidden;
   z-index: -1` layer, never `overflow: hidden` on `body`; among siblings
   use DOM order (`prepend`) rather than `z-index`.
   [src: wham/01-particles/01.02-initial-exercises#starry-night] [src: video:1078765307@4:10]
10. Two-stage effects (gather then explode) reuse the particle: keep
    `--angle`/`--distance`, switch from a `from` keyframe to a `to`
    keyframe by class; cap counts (~200). [src: wham/animation-challenges/01-kirby#solution]

```js
const FADE = 1000;
const made = range(N).map((i) => spawn(host, { angle: normalize(i, 0, N, 0, 360) + random(-30, 30), fade: FADE }));
setTimeout(() => made.forEach((p) => p.remove()), FADE + 200);
```

React: particle array in state, spread new bursts in, `key:
crypto.randomUUID()`, `style={{ '--angle': ... }}`, generation in a
`.helpers.js`, cleanup in an effect whose cleanup clears the timeout; read
the pre-click `isLiked` because the setter only schedules a render (state
and effect rules in jwc-react-patterns).
[src: wham/01-particles/13.01-particles-in-react#the-code]
