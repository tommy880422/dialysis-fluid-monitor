# SVG reference (jwc-animation)

Rules anim-svg-1..4. Sources: WHAM svg 00-03.05, 04-07.01, 09-11.03;
WHAM challenges 03-06, 08.

## Setup and styling (anim-svg-1)

- Inline (or JSX) when anything is styled, hovered or animated; `<img>`
  for static pictures. Presentational attributes (`fill`, `stroke`,
  `stroke-dasharray`) are CSS properties and inherit; CSS beats the
  attribute. Attributes for dynamic props in React, CSS whenever
  transitions or media queries are involved.
  [src: wham/02-svg/00-introduction] [src: wham/02-svg/01.01-strokes-and-fills#fills]
- Defaults differ from CSS boxes: black fill unless told otherwise (even
  polylines), stroke centred on the outline (never inside/outside), root
  clips overflow, stacking is DOM order only (`z-index` does nothing).
  [src: wham/02-svg/01.01-strokes-and-fills#preventing-default-fills]
  [src: wham/02-svg/01.04-svg-gotchas#stacking-order]
- `viewBox="minX minY w h"` picks the visible rectangle; size with
  `width`/`height` or CSS. One internal grid per icon set (24x24); do not
  stretch an icon beyond ~1.5-2x. [src: wham/02-svg/02-viewbox]
- Stretchy dividers: `preserveAspectRatio="none"`, fixed height,
  `min-width`, flex-centred `overflow: hidden` wrapper to crop;
  `vector-effect: non-scaling-stroke` when strokes must keep screen width.
  [src: wham/02-svg/02.01-aspect-ratio#cropping-below-a-certain-size]
  [src: wham/02-svg/02.02-scaling-stroke]
- `createElementNS('http://www.w3.org/2000/svg', tag)` in vanilla JS;
  React handles the namespace. [src: wham/02-svg/01.04-svg-gotchas#dynamically-created-elements]
- `px` on SVG lengths in CSS (`r: 4px`, dash offsets, keyframe targets);
  Firefox ignores unitless `r`. [src: wham/02-svg/07-self-drawing]
- `transform-origin`: `center` resolves against the whole viewBox for
  every child; use the element's own coordinates in px (`x + width/2`), or
  wrap in `<g>` and transform the group. [src: wham/02-svg/09-transforms-in-svg#the-fix]
  [src: wham/02-svg/09-transforms-in-svg#groups]

```css
svg { fill: none; stroke: currentColor; stroke-width: 2px;
      stroke-linecap: round; stroke-linejoin: round; overflow: visible; }
```

- Outlined text: `fill` = page background, `stroke` = outline,
  `paint-order: stroke fill`, `stroke-linejoin: round`; HTML gets
  `-webkit-text-stroke` kept thin (~3px). [src: wham/02-svg/01.03-outlined-text]
- Partial strokes from a circle plus one dash (`stroke-dasharray: 90 2000`
  + `stroke-dashoffset`); circle strokes start at 3 o'clock.
  [src: wham/02-svg/01.01-strokes-and-fills#dashes]
- `<text>` never wraps; charts and short labels only; size the `<svg>` in
  `rem` so text follows user font size. [src: wham/02-svg/01-basic-shapes#text]
  [src: wham/02-svg/11-others#curved-text]

## Paths and arcs

- Start with `M`; `Z` closes with a real join; uppercase absolute,
  lowercase relative (a stray `l` shifts everything). Format `d` one
  command per line. [src: wham/02-svg/03.01-path-commands#move] [src: wham/02-svg/03-paths]
- Beziers (`Q` one handle, `C` two) for organic swoops; arcs (`A rx ry
  rotation large-arc sweep x y`) for circular bends; write start and end
  first, placeholders for handles/flags, then fix one at a time; four flag
  combinations, trial and error is fine. [src: wham/02-svg/03.02-arc#large-vs-small-arcs]
  [src: wham/02-svg/03.04-path-exercises#shape-circuit]
- Draw upright and rotate with `transform`; chain curves with `T`/`S` or
  matching tangents to avoid elbows. [src: wham/02-svg/03.05-sugar#chained-curves]
- Rounded *outer* corners: tiny `M 8,0 A 8,8 0 0 1 0,8 L 8,8 Z` quarter
  arc positioned outside with `translateX(-100%)`, `pointer-events: none`.
  [src: wham/animation-challenges/04-svg-outer-corners#solution-1]
- Connect two elements: full-width SVG whose `d` is computed from both
  `getBoundingClientRect()`s with control points aligned to the endpoints,
  recomputed on resize (the stretched-viewBox variant breaks when the
  order flips). [src: wham/animation-challenges/08-connected-paths#solution]

## Animating (anim-svg-2)

- CSS can transition presentational attributes and `r`, `cx`, `cy`, `x`,
  `y`, `rx`, `ry`; not `points` or `x1..y2`. [src: wham/02-svg/04-animated-svgs]
- Path morph: Motion `animate(path, { d: 'path("M ...")' }, { duration, ease |
  type: 'spring' })` or `<motion.path animate={{ d }} initial={false}>`.
  Motion 14.x reads the current `d` as `path("...")`, so write targets as
  `path("M ...")`; a bare `"M ..."` silently does nothing. Verified against
  motion 14.6 in the catalog
  (catalog/src/demos/animation/svg-animation-masks-and-react/icon-morph); the
  lesson shows the older bare-string form. Identical
  command sequences, double up a vertex to match counts (its position
  decides how the shape unfolds); `{ duration: 0 }` under reduced motion.
  [src: wham/02-svg/04.01-motion] [src: wham/02-svg/04.02-animation-exercises]
  [src: wham/02-svg/11.02-motion-react]
- Spring damping per direction (low entering, high leaving) so colliding
  points do not overshoot through a degenerate shape; React Spring
  `clamp`. [src: wham/02-svg/11.03-react-spring#spring-config]
- Multi-stage icon morphs by event choreography (`pointerdown` flattens,
  `click` finishes) with a minimum press guard for taps.
  [src: wham/02-svg/04.02-animation-exercises]
- Read initial geometry from the DOM instead of duplicating numbers in
  HTML and JS. [src: video:1102634958@3:20]
- SMIL `<animate>` flickers on hover; avoid. [src: wham/02-svg/04-animated-svgs]

## Self-drawing (anim-svg-3)

```css
.scribble { stroke-dasharray: 100, 1000; stroke-dashoffset: 100px;
            transition: stroke-dashoffset 1000ms; } /* path has pathLength="100" */
button:hover .scribble { stroke-dashoffset: 0px; }
```

- One dash the length of the path plus a huge gap, slide `dashoffset` to
  0; the growing-dasharray variant leaves a dot with round caps.
  [src: wham/02-svg/07-self-drawing]
- `pathLength="100"` for uniform progress; `getTotalLength()` (viewBox
  units, on the real `<path>`, not `<use>`) when speed must scale with
  length. [src: wham/02-svg/07-self-drawing#setting-a-custom-scale-with-the-pathlength-property]
  [src: wham/02-svg/07.01-self-drawing-exercises#electrical-wiring]
- Positive offset slides back toward the start; `calc(var(--len) * -1)`
  reverses. [src: wham/02-svg/07.01-self-drawing-exercises#self-drawing-swoop]
- Progress ring: offset `100 - progress`, initial offset in CSS, `rotate
  (-90deg)` with `transform-origin: center`.
  [src: wham/02-svg/07.01-self-drawing-exercises#circular-progress-indicator]
- Radial ring of 100 lines: `normalize(i, 0, 99, 180, 360)` to angle,
  polar to Cartesian, colour flip via a `0ms` keyframe whose delay comes
  from an exponential normalize inside the reduced-motion query.
  [src: wham/animation-challenges/03-radial-progress-ring#vanilla-js-solution]
  Catalog QA: a `0ms` keyframe from `color-mix(in srgb, X N%, transparent)`
  to a custom-property colour can interpolate to an out-of-gamut computed
  value; keep colours opaque, dim with `stroke-opacity`, and flip both
  properties in the keyframe.
- Hide the "disappearing circle" of a retracting stroke by masking the
  path with a stroked copy plus a hidden stub.
  [src: wham/02-svg/10.01-mask-exercises#improved-self-drawing]

## `<defs>`, `<use>`, masks (anim-svg-4)

```html
<defs>
  <path id="ring" d="M 20,100 A 40,40 0 0 1 180,100 Z" />
  <mask id="moon"><rect width="32" height="32" fill="white"/><circle cx="24" cy="8" r="12" fill="black"/></mask>
</defs>
<use href="#ring" class="a" />
<circle cx="16" cy="16" r="12" fill="hotpink" mask="url(#moon)"/>
```

- `<use>`: geometry on the template, styling and animation class on the
  clone (Safari). [src: wham/02-svg/06-use]
- Mask lightness = opacity: white shows, black hides, greys partial, empty
  mask hides all; white full rect first, then holes. Prefer masks over
  `<clipPath>` (binary, ignores strokes). [src: wham/02-svg/10-masks]
- Mask applies before the element's own transform: mask the parent `<g>`,
  transform the child. [src: wham/02-svg/10.02-mask-gotchas#masks-and-transforms]
- Thin lines vanish: `maskUnits="userSpaceOnUse"`. Strokes on masked
  shapes are cut; rebuild the outline as a path.
  [src: wham/02-svg/10.02-mask-gotchas#masks-and-lines]
  [src: wham/02-svg/10.02-mask-gotchas#masks-and-strokes]
- Fill effects: white shape in the mask, a coloured rect slid by `y` under
  it, mapped onto the shape's real top/bottom.
  [src: wham/02-svg/10.01-mask-exercises#filling-heart]
- Sun/moon toggle: mask with a moving cutout circle, dots with
  `--index`-derived angles, whole SVG rotated 90deg so the slide reads as
  a spiral. [src: wham/animation-challenges/06-sun-moon-toggle#solution]
- Filters: enlarge the region (`x/y -100%`, `width/height 300%`) when
  blur clips; gradients need `<linearGradient>` + `<stop>`.
  [src: wham/02-svg/11-others#filters] [src: wham/02-svg/11-others#gradients]
- React: generate markup from props; every id-linked resource gets a
  `React.useId()` prefix (`url(#${id}-mask)`); random ids break hydration.
  [src: wham/02-svg/11-svg-in-react] [src: wham/02-svg/11.01-unique-ids]
- Catalog QA: Astro's React integration gives each island its own `useId`
  prefix, so the same island rendered twice keeps ids unique; hard-coded
  mask/gradient ids collide across instances and the first definition wins.
- Catalog QA: React 19.3.1 `useId` values look like `_r2R_1l_` (no colons),
  so they work in `url(#...)` and selectors unescaped; do not rely on the
  format (react-patterns hooks-and-effects.md).
