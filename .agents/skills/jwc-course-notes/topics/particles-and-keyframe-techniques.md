---
topic: particles-and-keyframe-techniques
title: "Particle effects and keyframe techniques: generation and cleanup, containment, partial/dynamic keyframes, polar dispersion, distribution, lerp, juice, React"
courses: [wham]
lessons:
  - wham/01-particles/00-introduction
  - wham/01-particles/01-initial-structure
  - wham/01-particles/01.01-cleanup
  - wham/01-particles/01.02-initial-exercises
  - wham/01-particles/02-containment-strategies
  - wham/01-particles/03-partial-keyframes
  - wham/01-particles/04-dispersion
  - wham/01-particles/04.01-alternative-approach
  - wham/01-particles/04.03-dispersion-exercises
  - wham/01-particles/06-dynamic-keyframes
  - wham/01-particles/06.01-dynamic-keyframes-exercises
  - wham/01-particles/07-polar-coordinates
  - wham/01-particles/07.01-trigonometry-101
  - wham/01-particles/07.02-polar-exercises
  - wham/01-particles/09-particle-distribution
  - wham/01-particles/10-linear-interpolation
  - wham/01-particles/10.01-lerp-exercises
  - wham/01-particles/10.02-lerp-utils
  - wham/01-particles/12-juice
  - wham/01-particles/12.01-tweaks
  - wham/01-particles/12.02-accessories
  - wham/01-particles/12.03-colors
  - wham/01-particles/13-final
  - wham/01-particles/13.01-particles-in-react
videos: [1072975697, 1073225787, 1073006414, 1073369968, 1073687233, 1075132969, 1075322166, 1120425467, 1120443288, 1076501081, 1076796768, 1077372474, 1078765307, 1077682951, 1078063221, 1077303557, 1081265781, 1083198885, 1083297878, 1085333448]
related: [css-transforms-transitions-and-performance, easing-and-springs, css-units-variables-and-fluid-values, canvas-fundamentals-and-techniques]
skill: jwc-animation
status: draft
---

# Particle effects and keyframe techniques

The module builds one "Like" button burst, but the real payload is a toolbox:
procedural DOM particles, keyframes that read CSS variables, polar maths,
even angle spacing, linear interpolation, and per-particle variation.

## Mental model

- The effect is *procedural*: particles are created on demand in JS, each
  with its own random parameters, rather than being pre-authored. The
  parameters flow into CSS as custom properties and a small set of shared
  keyframes does the visual work. [src: wham/01-particles/00-introduction] [src: video:1072975697@4:17]
- A particle is a throw-away absolutely positioned `span`. Positioned
  layout takes it out of the flow, so inline/block sizing quirks stop
  mattering and particles cannot push siblings around.
  [src: video:1072975697@5:11]
- Keyframes only apply while the animation runs. Anything that must outlive
  it needs a fill mode (`forwards` after, `backwards` during a delay), or the
  element snaps back to its normal styles. [src: wham/01-particles/01-initial-structure] [src: video:1072975697@9:54]
- A keyframe block may be partial: with no `from` (or no `to`), the browser
  uses the element's own current value for the missing end. This makes one
  keyframe definition serve many elements with different values.
  [src: wham/01-particles/03-partial-keyframes#partial-keyframes]
- Keyframes can read custom properties (`var(--x)`), so per-element values set
  by JS or inline style make a keyframe "dynamic". This replaces both many
  near-duplicate keyframes and transition-plus-interval hacks.
  [src: wham/01-particles/06-dynamic-keyframes]
- Percentages mean different things: in `top`/`left` they refer to the
  container; inside `transform: translate()` they refer to the element's own
  size. Containment and centering tricks lean on that difference.
  [src: wham/01-particles/02-containment-strategies#adjusting-the-anchor-point]
- Polar coordinates (angle + distance) are the natural way to describe
  radial scatter; CSS only accepts x/y, so convert at the last moment. Angle
  0 points right and grows clockwise (90 is down). [src: video:1076501081@2:27] [src: wham/01-particles/07-polar-coordinates]
- Truly random values clump. Realistic-looking variety is "structured
  randomness": derive a base value from the index, then jitter it. [src: wham/01-particles/09-particle-distribution]
- Polish comes from many small per-particle variations (durations, delays,
  size, twinkle), not from one big effect. [src: video:1081265781@9:04]

## Rules of thumb

### Generating and cleaning up

1. Create particles with a small loop (`range(n).forEach`), make each a
   `span` (not a `div`, which the HTML spec does not allow inside a
   `button`), and give the class `position: absolute`. Why: in-flow
   particles stack up and deform the host; absolute positioning also lifts
   the inline-element width/height limits.
   [src: wham/01-particles/01-initial-structure#particle-generation] [src: video:1072975697@3:24] [src: video:1072975697@5:11]
2. Persist the final keyframe state with `animation-fill-mode: forwards`
   (via the shorthand keyword) instead of duplicating the end value on the
   base rule. Add `backwards` whenever an `animation-delay` exists and the
   `from` look must apply during the wait. Why: otherwise the particle
   flashes back to full opacity at the end, or is visible before it starts.
   [src: wham/01-particles/01-initial-structure#particle-generation] [src: video:1072975697@9:54] [src: video:1075322166@4:04] [src: video:1083198885@4:03]
3. Remove particle nodes once their animation is over. Collect the
   particles of one burst in an array and schedule one `setTimeout` that
   removes them all, not one timeout per particle. Why: invisible nodes
   leak memory (a user can mash the button until the tab dies), and many
   parallel timeouts get measurably costly at ~100 particles.
   [src: wham/01-particles/01.01-cleanup#particle-cleanup] [src: video:1073225787@0:00] [src: video:1073225787@2:25]
4. Keep one constant (`FADE_DURATION`) as the source of truth for both the
   JS cleanup delay and the CSS animation duration (pass it via inline
   style or a custom property, and delete the hard-coded CSS value), and add
   a ~200ms cushion to the cleanup. Why: a later edit to one number must not
   delete particles mid-fade; the cushion costs nothing.
   [src: wham/01-particles/01.01-cleanup#particle-cleanup] [src: video:1073225787@4:18] [src: video:1073225787@5:10]
5. Make decorative particles inert: `pointer-events: none`,
   `user-select: none` on the container, and `aria-hidden="true"`. Skip
   generating them when `prefers-reduced-motion` is not `no-preference`.
   Why: `opacity: 0` does not stop hover, so spilled particles trigger the
   button's hover state; selection and screen readers would otherwise meet
   dozens of stray emoji.
   [src: wham/01-particles/01.01-cleanup#particle-cleanup] [src: video:1073225787@1:39] [src: video:1073006414@4:01] [src: video:1073006414@4:50] [src: video:1077372474@7:05] [src: wham/01-particles/12.01-tweaks]
6. For an effect that spans the page (stars, confetti), put the particles in
   a dedicated layer: `position: fixed; inset: 0; overflow: hidden;
   z-index: -1`, not `overflow: hidden` on `body`. Lower the opacity if the
   particles clash with text. Why: hiding overflow on the body can disable
   legitimate page scrolling; `fixed` avoids stars being sliced at the
   viewport boundary and stops them scrolling; the negative z-index keeps
   them behind content. [src: video:1073006414@3:13] [src: video:1073006414@5:39] [src: video:1073006414@6:28] [src: wham/01-particles/01.02-initial-exercises#starry-night]
7. Use keyframes, not transitions, for enter animations of freshly created
   elements and for "fire and forget" triggers. Why: setting the start and
   end values in the same frame makes the browser keep only the end value
   (the `setTimeout(1)`/`requestAnimationFrame` workaround is a hack); a
   hover-driven transition also reverses mid-way and misses quick
   hover-throughs, while creating a short-lived shimmer element plays the
   whole effect every time. `@starting-style` is not recommended.
   [src: wham/01-particles/04-dispersion] [src: video:1073687233@0:49] [src: video:1073687233@2:34] [src: video:1073369968@4:11] [src: video:1073369968@5:05]

### Positioning, origin and containment

8. Randomising `top`/`left` in 0-100% overflows right and bottom because it
   positions the element's top-left corner. Anchor on the centre instead
   with `transform: translate(-50%, -50%)`. Why: transform percentages use
   the element's own size, so it works for any size, even mixed sizes.
   [src: wham/01-particles/02-containment-strategies#understanding-the-problem] [src: wham/01-particles/02-containment-strategies#adjusting-the-anchor-point]
9. Only pay for strict containment when the design needs it. If so, drive
   `top`/`left` from `--top`/`--left` percentages and translate by the same
   percentages negated, so 0% hugs one edge and 100% the other. Prefer this
   over a nested inset wrapper, which works only for a known element size.
   For particles, spilling over the edge usually looks more natural; just
   make sure (50%, 50%) really is the centre. [src: wham/01-particles/02-containment-strategies#perfect-containment] [src: wham/01-particles/02-containment-strategies#updating-our-like-button]
10. Think of particles as starting at the container centre and moving by a
    pixel offset. Centre them in CSS with `position: absolute; inset: 0;
    margin: auto` plus a width and height, then apply
    `translate(x, y)` with `x, y` random in `±MAGNITUDE` (one named
    constant). Why: no translate(-50%) hack, a clearer mental model, and
    the offset animates with transforms. A grid-centred container works but
    changes the layout mode of every child, including the SVG.
    [src: wham/01-particles/04.01-alternative-approach] [src: video:1075132969@0:00] [src: video:1075132969@1:39] [src: video:1075132969@2:33]
11. Control front/back order with DOM order, not `z-index`: `prepend` the
    particles so they render beneath a positioned sibling. Why: stacking
    contexts are easy to get wrong; positioned siblings already paint in
    source order. [src: video:1078765307@3:21] [src: video:1078765307@4:10]

### Keyframe tricks

12. Write one-sided keyframes: `@keyframes fadeToTransparent { to {
    opacity: 0 } }`, `fadeFromTransparent`, `fromCenter`, and keep them as
    global utilities. Why: the missing side falls back to the element's own
    value, so they work on elements with a non-default resting opacity or
    position, and each particle can end somewhere different via an inline
    style. [src: wham/01-particles/03-partial-keyframes#utility-keyframes] [src: wham/01-particles/03-partial-keyframes#omitting-the-destination] [src: video:1073687233@4:16]
13. When two keyframes touch the same property (twinkle plus a fade),
    list the fully specified one first and the partial one after it. Why:
    the browser merges animations in order and a partial keyframe cannot
    overwrite what a later full one defines. The values multiply, so the
    twinkle fades in smoothly. iOS Safari 16 and older ran them in sequence;
    the fallback is a wrapper element (doubling DOM nodes) or accepting a
    cosmetic glitch for under 1% of users.
    [src: wham/01-particles/03-partial-keyframes#animating-to-a-dynamic-value] [src: video:1081265781@6:29] [src: wham/01-particles/12.01-tweaks]
14. Read custom properties inside keyframes (`translate(var(--x),
    var(--y))`, `translateX(calc(var(--amount) * -1))`) and set them per
    element from JS or inline style. Why: one keyframe now serves any
    number of elements with different amounts, and users (a slider) can
    drive the values live. [src: wham/01-particles/06-dynamic-keyframes] [src: wham/01-particles/06.01-dynamic-keyframes-exercises#user-controllable-values]
15. When JS sets a variable, include the unit (`deg`, `px`, `ms`; opacity is
    unitless), and give the variable a default on the class or a fallback
    in `var(--rotation, 0deg)`. Why: without a unit the declaration is
    invalid, and before the first JS write an undefined variable leaves an
    invalid keyframe in DevTools.
    [src: wham/01-particles/06.01-dynamic-keyframes-exercises#user-controllable-values] [src: video:1120425467@3:03] [src: video:1076501081@5:07]
16. Give each stacked animation its own duration variable
    (`--fade-duration`, `--pop-duration`) rather than a comma list of
    durations that relies on keyword order. Why: reordering the animation
    list would silently swap the timings. [src: video:1073687233@5:02] [src: video:1073687233@6:05]
17. For oscillation use `alternate infinite` and a symmetrical easing
    (`ease-in-out`), because `alternate` also mirrors the timing function.
    For bounces, keyframe only the destination (`to`: up by `--distance`)
    and give it an exaggerated ease-out with some hang time; let `alternate`
    supply the fall. Why: a full up-and-down keyframe cannot have a curve
    that feels natural in both directions. [src: video:1120425467@2:10] [src: wham/01-particles/06.01-dynamic-keyframes-exercises#bouncing-balls] [src: video:1120443288@1:36] [src: video:1120443288@3:09]
18. For falling or looping particles: give each element a different,
    non-multiple duration so they drift out of sync, a delay (default
    `0ms` via `var(--delay, 0ms)`) plus `backwards` for the first pass, and
    start at `translateY(-100%)` inside an `overflow: hidden` container so
    they enter from outside. Why: one fixed duration looks like a conveyor
    belt; mixed units across keyframe steps are legal. Prefer percentage
    offsets for motion that should scale with the element's size.
    [src: wham/01-particles/04.03-dispersion-exercises#solution] [src: video:1075322166@1:38] [src: video:1075322166@2:25] [src: video:1075322166@4:04] [src: video:1078765307@4:57]

### Polar coordinates and trigonometry

19. Pick an angle (0-360) and a distance (min to max) per particle, not
    random x/y. Why: x/y fills a square; angle plus a minimum distance gives
    a circular "donut" field and keeps particles off the host element.
    [src: wham/01-particles/07-polar-coordinates] [src: video:1076501081@3:16]
20. Convert polar to Cartesian as `x = cos(angle) * distance`, `y = sin(angle)
    * distance`. Do it in the keyframe with `calc(cos(var(--angle)) *
    var(--distance))` (the angle variable must carry `deg`), or in a JS
    helper (JS trig uses radians: convert degrees first). Pick one and keep
    it consistent. Why: CSS trig has shipped in all major browsers since
    March 2023, but cannot be wrapped in a reusable function (CSS
    `@function` was Chromium-only in April 2026); the JS helper abstracts
    it. [src: wham/01-particles/07-polar-coordinates] [src: video:1076501081@6:01] [src: video:1076501081@7:35] [src: video:1076501081@8:22] [src: wham/01-particles/07.01-trigonometry-101]
21. For a directional spray, use a centre angle plus or minus a spread
    (`225 +/- 20`, `90 +/- 30`) and write it as centre-and-variance so the
    intent stays readable. Spawn from event coordinates (`clientX/Y`) set as
    `top/left` on a positioned particle. [src: wham/01-particles/07.02-polar-exercises#magic-wand] [src: video:1077372474@0:00] [src: video:1077372474@3:20] [src: video:1078765307@0:49]
22. Make a burst feel physical by using a strong ease-out *and* a longer
    duration (a softly exaggerated curve settles awkwardly when short), and
    delay the fade so particles stay opaque while they travel. Keep spawn
    points static when a parent oscillates; check by eye whether a
    shortcut convinces before engineering it. [src: video:1077372474@4:09] [src: video:1077372474@5:32] [src: video:1078765307@6:39]

### Distribution and linear interpolation

23. Do not use raw `random(0, 360)` for angles. Derive the angle from the
    index (`360 / N * index`) and add `random(-JITTER, JITTER)`, with
    `JITTER` around 30-40 degrees for 5 particles, and keep `N` in a
    constant. Why: pure randomness puts all five in one half-circle about 30%
    of the time; this stays organic yet never lopsided.
    [src: wham/01-particles/09-particle-distribution] [src: video:1077682951@2:28]
24. Replace cryptic scale-conversion arithmetic with a `normalize(value,
    fromMin, fromMax, toMin, toMax)` (lerp) utility used consistently across
    the codebase; pass `NUM_OF_PARTICLES` (not the last index) as the upper
    bound for angles. Why: the intent reads at a glance months later, and the
    same helper maps a 0-100 slider onto many parameters.
    [src: wham/01-particles/10-linear-interpolation] [src: video:1078063221@4:00] [src: video:1078063221@4:45] [src: video:1078063221@3:09]
25. `normalize` extrapolates beyond its input range. When a parameter should
    only change over part of a slider, either branch on the value, or clamp
    the result to the target range (a `clampedNormalize` helper avoids
    repeating bounds). Write your own `clamp` that swaps min/max when they
    are reversed. Why: inverse mappings (100 down to 0) are common and
    lodash's `clamp` returns the wrong end for them.
    [src: wham/01-particles/10.01-lerp-exercises#scaling-a-slider] [src: wham/01-particles/10.02-lerp-utils#utility-functions] [src: video:1077303557@0:50] [src: video:1077303557@2:25]

### Juice and variation

26. Randomise fade duration, fade delay, travel duration, size, twinkle
    amount and twinkle duration per particle; base the cleanup timeout on
    the *maximum* fade plus delay. While tuning, use exaggerated values so
    the change is visible, then dial back. Why: identical timings read as one
    layer fading; small variations sell individual objects.
    [src: wham/01-particles/12.01-tweaks#tweaking-dynamics] [src: video:1081265781@0:00] [src: video:1081265781@0:51] [src: video:1081265781@9:04]
27. Link timing to distance with `normalize` (near particles stop and fade
    sooner), optionally adding a small random jitter, and never a negative
    delay. Decide per effect whether truly random or distance-based reads
    better. [src: video:1081265781@3:09] [src: video:1081265781@4:48]
28. When an entrance changes several properties (scale, colour, opacity),
    split it into one keyframe per property so each gets its own duration
    and delay (`fromShrunken 150ms, colorShift 150ms, fadeFromOpaque 300ms
    150ms backwards`). Order dependent stages with a shared constant
    (`--pop-circle-duration`) used by CSS and a JS `setTimeout` that
    injects the particles late; this beats stacking more opacity keyframes
    on particles. Why: `animationend` was reported unreliable, and loose
    coupling lets you offset stages by feel.
    [src: wham/01-particles/12.02-accessories#popping-circle] [src: video:1083198885@2:26] [src: video:1083198885@6:29] [src: video:1083297878@0:00] [src: wham/01-particles/12.02-accessories]
29. For springy or overshooting motion (a swelling heart) use a `linear()`
    spring with a long duration, not a cubic Bezier dragged beyond its
    bounds. Why: Bezier overshoot looks stilted; a spring easing is
    fluid. Reuse `fromShrunken` and delay it by the earlier stage.
    [src: wham/01-particles/12.02-accessories#swelling-heart] [src: video:1083297878@1:49] [src: video:1083297878@3:28] [src: video:1083297878@4:15]
30. Randomise colour as `hsl(random hue, 100%, 80%)` for cohesive pastels.
    To shift colour over time, animate `filter: hue-rotate()` from a plain
    background colour instead of interpolating two `hsl()` values. Why:
    browsers interpolate through RGB, producing a grey dead zone, and
    0deg to 360deg resolve to the same colour and do nothing; the filter
    is also cheaper because it reuses the painted pixels. Use lighter,
    less saturated bases since hue-rotate darkens.
    [src: wham/01-particles/12.03-colors#color-shifting-1] [src: wham/01-particles/12.03-colors#css-filters-to-the-rescue]
31. Build bespoke effects; do not import a popular confetti package for
    delight, and treat messy code as normal for polished effects. Why:
    a familiar effect no longer surprises anyone. [src: wham/01-particles/12-juice#avoiding-generic-effects] [src: wham/01-particles/13-final#our-final-effect]

### In a component framework (React)

32. Keep the particle array in state as the single source of truth; add new
    bursts with spread so earlier particles survive rapid clicks; give each
    a unique `key` (`crypto.randomUUID()`); render them as `span`s whose
    style object sets the custom properties; put generation logic in a
    `.helpers.js`; and render the pop circle conditionally. Check the
    pre-click `isLiked` value because the state setter only schedules a
    re-render. Clean up in an effect that sets a timeout and clears it in
    its cleanup function, which debounces repeated clicks.
    [src: wham/01-particles/13.01-particles-in-react#the-code] [src: video:1085333448@0:45] [src: video:1085333448@2:22] [src: video:1085333448@3:12] [src: video:1085333448@5:43] [src: video:1085333448@7:24] [src: video:1085333448@9:52]

## Patterns

```css
/* 2, 12. Utility keyframes (partial) and a layered animation */
@keyframes fadeToTransparent { to { opacity: 0; } }
.particle {
  animation: fadeToTransparent var(--fade-duration) var(--fade-delay, 0ms) forwards;
}
```

```css
/* 10. Centre in CSS, move with transform */
.particle { position: absolute; inset: 0; margin: auto; width: 12px; height: 12px; }
```

```css
/* 14, 20. Dynamic polar keyframe; set --angle (deg) and --distance (px) from JS */
@keyframes disperse {
  to { transform: translate(calc(cos(var(--angle)) * var(--distance)),
                            calc(sin(var(--angle)) * var(--distance))); }
}
```

```js
// 3, 4. Batch cleanup with one timeout and a shared constant
const FADE = 1000;
const made = range(N).map(() => spawn(btn, FADE));
setTimeout(() => made.forEach((p) => p.remove()), FADE + 200);
```

```js
// 23, 24. Even angles plus jitter via normalize
const angle = normalize(index, 0, NUM_OF_PARTICLES, 0, 360) + random(-JITTER, JITTER);
particle.style.setProperty('--angle', angle + 'deg');
```

```js
// 25. Partial-range mapping that stays inside its target range
const scaleY = clampedNormalize(value, 0, 50, 0.01, 1);
```

```css
/* 17. Bounce: keyframe the destination only, mirror with alternate */
@keyframes bounce { to { transform: translateY(calc(var(--distance) * -1)); } }
.ball { animation: bounce var(--duration) alternate infinite cubic-bezier(0.15, 0.68, 0.65, 1); }
```

```css
/* 30. Colour drift without the grey dead zone */
@keyframes hueRotate { to { filter: hue-rotate(var(--hue-rotation)); } }
```

## Gotchas

- `opacity: 0` hides an element visually but not from the pointer; hover on
  an invisible particle still reaches the parent button.
  [src: video:1073225787@1:39]
- A keyframe `to` value applies only while the animation runs; at the end the
  element returns to its base styles. [src: video:1072975697@9:54]
- With `alternate` the timing function runs in reverse on the return trip, so
  an asymmetric curve like the default `ease` looks lopsided.
  [src: video:1120425467@2:10]
- Lodash `random(0.5, 1)` returns integers unless the third argument is
  `true`. [src: video:1081265781@8:16]
- The `to` keyframe order bug: a partial keyframe listed before the full one
  has no effect. [src: wham/01-particles/03-partial-keyframes#animating-to-a-dynamic-value]
- In React, `setIsLiked(!isLiked)` does not change `isLiked` inside the same
  handler. [src: video:1085333448@2:22]
- Hue values over 360deg or negative are valid in `hsl()`. [src: wham/01-particles/12.03-colors#color-shifting-1]
- A flex parent stretched each emoji to container height, so they fell from
  far above until `align-items: flex-start` was added.
  [src: wham/01-particles/04.03-dispersion-exercises#solution]
- Two circles used as a pseudo-mask only work on solid backgrounds and can
  leave an anti-aliased outline. [src: wham/01-particles/12.02-accessories]
- Calling `setTimeout` in a loop 20 times a second creates ~25 parallel timers;
  Josh measured it fine on low-end hardware. [src: video:1078765307@8:21]

## Exercises worth redoing

- Starry Night and Shimmer Particle. [src: wham/01-particles/01.02-initial-exercises#starry-night] [src: wham/01-particles/01.02-initial-exercises#shimmer-particle]
- Falling Emoji (hard-coded then generated). [src: wham/01-particles/04.03-dispersion-exercises#falling-emoji]
- User Controllable Values and Bouncing Balls. [src: wham/01-particles/06.01-dynamic-keyframes-exercises#user-controllable-values] [src: wham/01-particles/06.01-dynamic-keyframes-exercises#bouncing-balls]
- Magic Wand and Rocketship (the second in JS or CSS, whichever you did not use). [src: wham/01-particles/07.02-polar-exercises#magic-wand] [src: wham/01-particles/07.02-polar-exercises#rocketship]
- Pixels To Percentages, Shifting Background, Scaling a Slider. [src: wham/01-particles/10.01-lerp-exercises#pixels-to-percentages] [src: wham/01-particles/10.01-lerp-exercises#shifting-background] [src: wham/01-particles/10.01-lerp-exercises#scaling-a-slider]
- Experiment prompts: rectangular particles, scale/rotate in `disperse`, themed palettes. [src: wham/01-particles/12.03-colors#experiment]

## Sources

- kb/courses/wham/01-particles/ lessons 00, 01, 01.01, 01.02, 02, 03, 04, 04.01, 04.03, 06, 06.01, 07, 07.01, 07.02, 09, 10, 10.01, 10.02, 12, 12.01, 12.02, 12.03, 13, 13.01 (.md)
- kb/videos/1072975697, 1073225787, 1073006414, 1073369968, 1073687233, 1075132969, 1075322166, 1120425467, 1120443288, 1076501081, 1076796768, 1077372474, 1078765307, 1077682951, 1078063221, 1077303557, 1081265781, 1083198885, 1083297878, 1085333448 (.md)
