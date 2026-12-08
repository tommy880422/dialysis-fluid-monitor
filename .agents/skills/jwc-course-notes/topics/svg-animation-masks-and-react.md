---
topic: svg-animation-masks-and-react
title: "Animating SVG: CSS vs JS vs Motion, <use>, self-drawing strokes, masks, the wider SVG world, SVG in React"
courses: [wham]
lessons:
  - wham/02-svg/04-animated-svgs
  - wham/02-svg/04.01-motion
  - wham/02-svg/04.02-animation-exercises
  - wham/02-svg/05-css-vs-js
  - wham/02-svg/06-use
  - wham/02-svg/07-self-drawing
  - wham/02-svg/07.01-self-drawing-exercises
  - wham/02-svg/10-masks
  - wham/02-svg/10.01-mask-exercises
  - wham/02-svg/10.02-mask-gotchas
  - wham/02-svg/11-others
  - wham/02-svg/11-svg-in-react
  - wham/02-svg/11.01-unique-ids
  - wham/02-svg/11.02-motion-react
  - wham/02-svg/11.03-react-spring
videos: [1100742202, 1100864198, 1102634958, 1102649125, 1097692501, 1103573831, 1100366462, 1102262939, 1101855651, 1102966333, 1103251708, 1104599563]
related: [svg-fundamentals, easing-and-springs, layout-animations-with-motion, animation-challenges]
skill: jwc-animation
status: draft
---

# Animating SVG: CSS vs JS vs Motion, `<use>`, self-drawing strokes, masks, SVG in React

## Mental model

- Anything that is a presentational attribute can be transitioned or
  keyframed with plain CSS. Single-value geometry that has a CSS property
  (`r`, `cx`, `cy`, `x`, `y`, `rx`, `ry`) works too. Geometry with no CSS
  property (`x1..y2` on `<line>`, `points`) cannot be animated by CSS at
  all. [src: wham/02-svg/04-animated-svgs]
- The `<path>` `d` attribute is the awkward one: CSS can transition it via
  `d: path("...")`, but that is missing in Safari (about 79% coverage when
  the course was written), so cross-browser morphing needs a JS library. The
  two paths must have exactly the same command sequence. [src: wham/02-svg/04-animated-svgs]
- CSS and WAAPI animations run off the main thread; hand-rolled
  `requestAnimationFrame` loops and most JS libraries (GSAP) run on it and
  stutter whenever the main thread is busy. Motion is JS but uses WAAPI.
  [src: wham/02-svg/05-css-vs-js#comparing-css-keyframes-to-javascript-loops]
  [src: wham/02-svg/05-css-vs-js#comparing-animation-libraries]
- Self-drawing is `stroke-dasharray` + `stroke-dashoffset`: one dash as long
  as the path, followed by a huge gap, slid along the path. The dash
  pattern lives in path-length units (the real length unless `pathLength`
  rescales it). [src: wham/02-svg/07-self-drawing] [src: video:1097692501@0:51]
- A `<mask>` is a drawing whose per-pixel lightness becomes the opacity of
  the shape it is applied to: white shows, black hides, greys are
  semi-transparent, and an empty mask hides everything. The shapes inside
  can be animated like any others. [src: wham/02-svg/10-masks]
  [src: video:1102262939@0:57] [src: video:1102262939@3:29]
- `<defs>` is the SVG's `<head>`: nothing in it is painted, but it holds
  things other nodes reference by `id` (`<use>` templates, masks,
  clip paths, filters, gradients, patterns). [src: wham/02-svg/06-use]
- In React, JSX makes SVG generation natural (loops, computed dash sizes),
  but anything linked by `id` is global to the document, so instances of the
  same component collide unless ids are unique. [src: wham/02-svg/11-svg-in-react]
  [src: wham/02-svg/11.01-unique-ids]

## Rules of thumb

### Choosing how to animate

1. Prefer native CSS transitions and keyframes; reach for a library only
   to animate something CSS cannot (path `d`, `points`, layout changes,
   numbers). Why: CSS animations run off the main thread and always finish
   on schedule. Skip libraries that merely wrap CSS transitions.
   [src: wham/02-svg/05-css-vs-js#the-main-takeaway]
   [src: wham/02-svg/05-css-vs-js#comparing-animation-libraries]
2. When you animate a path in JS use Motion's `animate(node, { d }, opts)`
   and keep the same command sequence in the start and end `d`. Why:
   different sequences give unpredictable results (CSS: no animation at
   all). Pass `duration` in seconds, `ease` as a four-number Bezier array,
   or `type: 'spring'` with `stiffness` and `damping`.
   [src: wham/02-svg/04.01-motion] [src: video:1100742202@1:34]
   [src: video:1100742202@2:22]
3. When two shapes have different point counts, "double up" a point in the
   simpler shape (repeat a `L` with the same coordinates) so both share a
   command sequence; where you place the duplicate decides how the shape
   unfolds, and reordering the start corner produces a rotating morph.
   Update the HTML's initial `d` as well. [src: wham/02-svg/04.02-animation-exercises]
   [src: video:1102649125@0:50] [src: video:1102649125@2:28]
4. Remember `prefers-reduced-motion` yourself in Motion code: read the media
   query in JS and pass `duration: 0` instead of returning early. Why:
   Motion does not do it, and bailing out would leave the UI stuck in the old
   state. For springs, pass a separate options object (`{ duration: 0 }`)
   rather than mixing `duration: 0` into spring settings.
   [src: wham/02-svg/04.01-motion] [src: video:1100742202@3:14]
   [src: video:1100742202@4:07] [src: video:1102649125@4:48]
5. For CSS-driven SVG animation, wrap keyframes in
   `@media (prefers-reduced-motion: no-preference)`, and give motion-sensitive
   users a sensible static state (e.g. dashes parked at fixed positions).
   Add `animation-fill-mode: backwards` if a delayed animation would flash
   the parked state first. [src: video:1100864198@2:21] [src: video:1100366462@6:36]
   [src: video:1100366462@7:22] [src: video:1100366462@8:13]
6. Repeating animations with a pause between iterations (blinking) need the
   pause baked into the keyframes: use percentages (open at 0%, closed at
   5%, open at 10%) over a long duration. Why: `animation-delay` only
   delays the first run. Avoid fast infinite loops (photosensitivity).
   [src: wham/02-svg/04.02-animation-exercises] [src: video:1100864198@0:47]
   [src: video:1100864198@1:35]
7. Use event choreography instead of timers for multi-stage icon morphs:
   flatten on `pointerdown`, finish on `click`; guard fast taps with a
   minimum press duration and `setTimeout`. Why: the release event is the
   natural "go" signal, but touch taps can skip the intermediate stage.
   [src: wham/02-svg/04.02-animation-exercises]
8. Change spring damping based on direction (low when entering, higher when
   leaving) so shapes whose points collide do not overshoot. Why: a springy
   exit can overshoot through a degenerate shape; in React Spring use
   `clamp` to stop at the target. [src: video:1102649125@4:00]
   [src: wham/02-svg/11.03-react-spring#spring-config]
9. In a production codebase, read initial geometry and viewBox from the
   DOM (or generate markup and animation from one source) instead of
   duplicating numbers in HTML and JS. Why: designers editing the markup
   would otherwise be silently overridden. In React this comes for free.
   [src: video:1102634958@3:20] [src: video:1102634958@4:09]

### Reusing and extending shapes

10. Put shared path data in `<defs>` once and clone it with
    `<use href="#id">`. Why: one source of truth, smaller HTML (especially
    with SSR output from Figma-size paths). Geometry attributes (`d`, `cx`,
    `cy`, `r`) must live on the template; styling attributes and classes go
    on each `<use>`; vary clones with transforms. Put the animation class on
    the clone, not the template (Safari). [src: wham/02-svg/06-use]
11. Call `getTotalLength()` on the real `<path>` element, not on a `<use>`.
    Why: `<use>` is not a shape and has no such method.
    [src: wham/02-svg/07.01-self-drawing-exercises#electrical-wiring]

### Self-drawing strokes

12. Implement self-drawing with a single dash the full length of the path
    and animate `stroke-dashoffset` from the length to 0; keep the
    "growing dasharray" version only for butt-capped, non-looping uses. Why:
    with round caps a zero-length dash still renders a dot, so the growing
    version leaves a speck at the start. [src: wham/02-svg/07-self-drawing]
    [src: video:1097692501@3:19] [src: video:1097692501@4:54]
13. Get the length from `path.getTotalLength()` (in viewBox units, not
    screen pixels) or declare `pathLength="100"` and use 0-100 values
    directly; set the dasharray gap (`1000`) larger than any path. Why:
    guessing wastes time, `pathLength` lets one animation fit every path or
    maps a progress value 1:1 - but when you want animation proportional to
    real length (speed per path), use the true length.
    [src: wham/02-svg/07-self-drawing#getting-the-path-length-programmatically]
    [src: wham/02-svg/07-self-drawing#setting-a-custom-scale-with-the-pathlength-property]
    [src: video:1103573831@0:00] [src: video:1100366462@0:00]
14. Remember the sign: positive `stroke-dashoffset` slides the dash back
    toward the path start, negative slides it forward; to reverse the draw
    direction use `calc(var(--len) * -1)`. [src: wham/02-svg/07.01-self-drawing-exercises#self-drawing-swoop]
    [src: video:1100366462@1:40]
15. Always write the `px` unit for SVG values in CSS (`r`, dash offsets,
    keyframe targets). Why: unitless lengths are not accepted everywhere
    (Firefox ignores a unitless `r`). [src: wham/02-svg/07-self-drawing]
    [src: wham/02-svg/10.01-mask-exercises#popping-circle-revisited]
16. For a circular progress ring: `pathLength="100"`, a fixed 100-long dash,
    `stroke-dashoffset = 100 - progress` (use `normalize` for readability),
    initial offset in CSS so first paint is correct, and rotate -90deg with
    `transform-origin: center` because circle strokes start at 3 o'clock.
    [src: wham/02-svg/07.01-self-drawing-exercises#circular-progress-indicator]
    [src: video:1103573831@1:37] [src: video:1103573831@3:57] [src: video:1103573831@4:49]
17. Make many looping dashes feel organic: run one fixed-size dash along each
    path with a duration proportional to path length (equal speed), add
    random plus index-based delays, and separate randomised "wiggle"
    keyframes on `stroke-dasharray`; stop when extra tweaks cost more code
    than they add. Pass lengths and random values to CSS with custom
    properties. [src: wham/02-svg/07.01-self-drawing-exercises#electrical-wiring]
    [src: video:1100366462@2:26] [src: video:1100366462@4:06] [src: video:1100366462@5:47]

### Masks

18. Build "everything except" cutouts with a mask: first a full-viewBox
    white `<rect>`, then black shapes for the holes, in that order (stacking
    is DOM order). Why: no fake background-coloured circle, so it survives
    gradients, patterns and theme transitions. Greys give partial
    transparency; animate the mask shapes (`fill`, `cx`) with CSS.
    [src: wham/02-svg/10-masks] [src: video:1102262939@1:47] [src: video:1102262939@2:33]
    [src: video:1102262939@4:15]
19. Fill-level effects (liquid heart, progress): put the shape in a mask as
    white, then slide a coloured full-size rect under that mask by changing
    its `y`, mapping the ratio onto the shape's real top/bottom (measure
    them, don't use the whole viewBox), and use a grouped mask plus a CSS
    transition on `y`. Reduced motion: wrap the transition in the
    `no-preference` media query. Use exponential interpolation if early
    steps should feel bigger. [src: wham/02-svg/10.01-mask-exercises#filling-heart]
    [src: video:1101855651@2:41] [src: video:1101855651@3:48] [src: video:1101855651@5:31]
    [src: video:1101855651@6:20] [src: video:1101855651@7:08]
20. "Pop" an expanding shape by masking it with a black circle that runs the
    same keyframes but later (delay or longer duration); hide the leftover
    anti-aliasing ring with a delayed fade-out of the original rather than
    enlarging the mask radius (or enlarge it by 0.5 px if smoothness does
    not matter). Why: equal sizes feel better but leave fuzzy edge pixels.
    Provide a reduced-motion variant with `grow` at 0 ms plus a fade.
    [src: wham/02-svg/10.01-mask-exercises#popping-circle-revisited]
    [src: video:1102966333@0:46] [src: video:1102966333@2:37] [src: video:1102966333@3:33]
21. To hide a "disappearing circle" at the end of a retracting stroke, mask
    the path with a stroked copy of itself and prepend a short hidden
    straight stub outside the mask; lengthen the dash by the stub length.
    [src: wham/02-svg/10.01-mask-exercises#improved-self-drawing]
    [src: video:1103251708@0:00] [src: video:1103251708@1:36]
22. Prefer masks to `<clipPath>` in SVG; clip paths are binary, cannot
    express "everything except", and ignore strokes (use clip-path in
    CSS instead). Keep masks in `<defs>` so you do not have to remember
    which non-visual elements need it. [src: wham/02-svg/10-masks]
23. If a transform has to happen before the mask, put the mask on a parent
    `<g>` and transform the child. Why: mask is applied before the element's
    own transform, per element, so a masked polygon slid with `translate`
    drags its mask along. [src: wham/02-svg/10.02-mask-gotchas#masks-and-transforms]
    [src: video:1104599563@1:40] [src: video:1104599563@3:16]
24. If a mask makes horizontal/vertical lines vanish or clip oddly, add
    `maskUnits="userSpaceOnUse"`; harmless otherwise. Don't try to
    stroke a masked shape (stroke is applied before the mask): rebuild the
    outline as a path with arcs or mask a pair of outlined circles.
    [src: wham/02-svg/10.02-mask-gotchas#masks-and-lines]
    [src: wham/02-svg/10.02-mask-gotchas#masks-and-strokes]

### The wider SVG toolbox

25. Use SVG `<filter>` primitives only when CSS `filter` shortcuts are not
    enough; enlarge the filter region (`x`, `y`, `width`, `height` to e.g.
    -100% / 300%) when blur or shadows get clipped, and prefer
    `feDropShadow`. Gradients require `<linearGradient>` plus `<stop>`
    (CSS gradients do not apply), patterns tile via `<pattern>`, and
    `<textPath>` is the only way to curve live text. For curved or any
    SVG text size the `<svg>` in `rem` so it follows user font size.
    [src: wham/02-svg/11-others#filters] [src: wham/02-svg/11-others#gradients]
    [src: wham/02-svg/11-others#patterns] [src: wham/02-svg/11-others#curved-text]

### SVG in React

26. Generate SVG from props in JSX (loops, computed dash sizes) rather than
    patching DOM in JS. Dashes that must tile seamlessly: divide the
    circumference by dashes x 2. [src: wham/02-svg/11-svg-in-react]
27. Give every id-linked SVG resource a `React.useId()` prefix
    (`${id}-moon-mask`) and reference it as `url(#${maskId})`. Why: ids are
    global, so two instances otherwise share the first mask. Use `useId`
    rather than `crypto.randomUUID()` in state because random values
    cause hydration mismatches under SSR.
    [src: wham/02-svg/11.01-unique-ids]
28. In React use `<motion.path animate={{ d }} />`; set `initial={false}`
    to skip the on-mount animation. Motion is broad (gestures, layout
    animations, scroll) at about 30 kB, so lazy-load it where it is used
    in only a few spots. [src: wham/02-svg/11.02-motion-react]
    [src: wham/02-svg/11.02-motion-react#additional-features]
29. Pick React Spring when you need spring-driven numbers (interpolate any
    number or string like `scale(0)`), `clamp`, `precision`, graceful
    interrupts, or `useTrail` staggering; pick Motion for general work and
    layout animation. Translate the vocabulary (tension = stiffness,
    friction = damping), render animated values with `animated.*` and
    `.to()`, not state. [src: wham/02-svg/11.03-react-spring#in-conclusion]
    [src: wham/02-svg/11.03-react-spring#intro-to-react-spring]
    [src: wham/02-svg/11.03-react-spring#a-sophisticated-number-generator]
    [src: wham/02-svg/11.03-react-spring#orchestration]

## Patterns

Rule 5 and 6, a periodic blink that respects reduced motion:

```css
@keyframes blink { 0%, 10%, 100% { ry: 20px } 5% { ry: 2px } }
@media (prefers-reduced-motion: no-preference) {
  .eye { animation: blink 2s infinite; }
}
```

Rule 2 and 4, Motion path morph with reduced-motion duration:

```js
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
animate(path, { d: nextD }, reduce ? { duration: 0 } : { type: 'spring', stiffness: 300, damping: 15 });
```

Rule 3, morphing a triangle into a square (duplicate a vertex):

```text
M 5,3  L 19,12  L 19,12  L 5,21  Z    ->    M 4,4  L 20,4  L 20,20  L 4,20  Z
```

Rule 10, template and clones:

```html
<defs><path id="ring" d="M 20,100 A 40,40 0 0 1 180,100 Z" /></defs>
<use href="#ring" class="a" /> <use href="#ring" class="b" />
```

Rule 12 and 13, self-drawing on hover with a normalized length:

```css
.scribble { stroke-dasharray: 100, 1000; stroke-dashoffset: 100px;
            transition: stroke-dashoffset 1000ms; } /* path has pathLength="100" */
button:hover .scribble { stroke-dashoffset: 0px; }
```

Rule 16, progress ring set from JS:

```js
ring.style.strokeDashoffset = normalize(progress, 0, 100, 100, 0);
/* css: .ring { stroke-dasharray: 100, 1000; transform: rotate(-90deg); transform-origin: center } */
```

Rule 18, crescent cutout:

```html
<mask id="moon"><rect width="32" height="32" fill="white"/>
  <circle class="cutout" cx="24" cy="8" r="12" fill="black"/></mask>
<circle cx="16" cy="16" r="12" fill="hotpink" mask="url(#moon)"/>
```

Rule 23, transform before mask:

```html
<g mask="url(#m)"><polygon class="slider" points="..." /></g>
```

Rule 27, unique ids in React:

```jsx
const id = React.useId(); const maskId = `${id}-moon-mask`;
<mask id={maskId}>...</mask> <circle mask={`url(#${maskId})`} />
```

## Gotchas

- `d: path("...")` multi-line strings need a trailing backslash on each
  line, and mismatched command lists silently skip the animation.
  [src: wham/02-svg/04-animated-svgs]
- SMIL (`<animate>`) can approximate path morphs but events do not bubble and
  the hover flickers; course avoids it. [src: wham/02-svg/04-animated-svgs]
- GSAP-style animations are not tied to the clock: after a main-thread stall
  they continue from where they were and fall out of sync, so code that
  removes elements "after 1000 ms" is unsafe. [src: wham/02-svg/05-css-vs-js#comparing-animation-libraries]
- Animating non-compositor properties (e.g. `margin-left`) on the main
  thread jams behind JS work; stick with `transform`, `opacity`, `filter`.
  [src: wham/02-svg/05-css-vs-js#comparing-css-keyframes-to-javascript-loops]
- `<use>` does not blindly merge attributes: a template circle lacking `r`
  breaks every clone. [src: wham/02-svg/06-use]
- Sliding a masked shape with a transform "breaks" the mask because masks
  apply first. [src: wham/02-svg/10.02-mask-gotchas#masks-and-transforms]
- Stroked masked shapes: the stroke is painted before the mask, producing
  a cut outline. [src: wham/02-svg/10.02-mask-gotchas#masks-and-strokes]
- SVG filters clip to a default region of -10% / 120% around the element.
  [src: wham/02-svg/11-others#filters]
- React Spring values are no longer loggable numbers; use `.to()`.
  [src: wham/02-svg/11.03-react-spring#a-sophisticated-number-generator]
- Unitless `r:` keyframes fail in Firefox. [src: wham/02-svg/10.01-mask-exercises#popping-circle-revisited]

## Exercises worth redoing

- Blinking budget emoji (keyframes with baked delay, reduced motion).
  [src: wham/02-svg/04.02-animation-exercises#blinking-budget-emoji]
- Hamburger to X (Motion on `<line>` attributes, two-step flatten on
  `pointerdown`) and Play to Stop (vertex doubling, spring damping).
  [src: wham/02-svg/04.02-animation-exercises] [src: video:1102634958@0:49]
- Self-drawing swoop, circular progress, electrical wiring.
  [src: wham/02-svg/07.01-self-drawing-exercises#self-drawing-swoop]
  [src: wham/02-svg/07.01-self-drawing-exercises#circular-progress-indicator]
  [src: wham/02-svg/07.01-self-drawing-exercises#electrical-wiring]
- Filling heart, popping circle revisited, improved self-drawing.
  [src: wham/02-svg/10.01-mask-exercises#filling-heart]
  [src: wham/02-svg/10.01-mask-exercises#popping-circle-revisited]
  [src: wham/02-svg/10.01-mask-exercises#improved-self-drawing]

## Sources

- `kb/courses/wham/02-svg/` lessons listed in the front matter.
- `kb/videos/`: 1100742202, 1100864198, 1102634958, 1102649125,
  1097692501, 1103573831, 1100366462, 1102262939, 1101855651, 1102966333,
  1103251708, 1104599563.
