---
topic: animation-challenges
title: "Animation challenges: reusable techniques from the eleven WHAM capstone solutions"
courses: [wham]
lessons:
  - wham/animation-challenges/01-kirby
  - wham/animation-challenges/02-typewriter-effect
  - wham/animation-challenges/03-radial-progress-ring
  - wham/animation-challenges/04-svg-outer-corners
  - wham/animation-challenges/05-goopy-tip
  - wham/animation-challenges/06-sun-moon-toggle
  - wham/animation-challenges/07-pinterest
  - wham/animation-challenges/08-connected-paths
  - wham/animation-challenges/09-exploding-clicks
  - wham/animation-challenges/10-conways-game-of-life
  - wham/animation-challenges/11-advanced-canvas-ripple
videos: []
related: [svg-animation-masks-and-react, particles-and-keyframe-techniques, canvas-fundamentals-and-techniques, filters-shadows-and-radius, animation-design-and-accessibility]
skill: jwc-animation
status: draft
---

# Animation challenges: reusable techniques from the eleven WHAM capstone solutions

## Mental model

- The challenges are capstones that recombine a small toolkit: polar
  coordinates fed through `calc(cos() * d)`, `normalize` /
  `clampedNormalize` / `exponentialNormalize` for mapping ranges, partial
  keyframes parameterised by CSS custom properties, `requestAnimationFrame`
  loops with delta time, SVG paths and masks, and the boop timeout.
  [src: wham/animation-challenges/01-kirby] [src: wham/animation-challenges/03-radial-progress-ring]
  [src: wham/animation-challenges/09-exploding-clicks]
- Every hint chain follows the same method: reach a modest, verifiable
  sub-goal first (a straight line, every word sliding right, a linear
  bottom-to-top fade), then layer the detail. [src: wham/animation-challenges/08-connected-paths]
  [src: wham/animation-challenges/09-exploding-clicks] [src: wham/animation-challenges/11-advanced-canvas-ripple]
- Accessibility is an acceptance criterion, not polish: every challenge
  must skip or flatten motion for reduced-motion users, and interactive
  ones must handle keyboard focus, Escape and tab order.
  [src: wham/animation-challenges/01-kirby] [src: wham/animation-challenges/07-pinterest]
- Pick the layer by the problem: CSS transitions for one-shot state flips
  (sun/moon), keyframes with per-element delays for waves (radial ring),
  rAF physics when interrupts must compose (exploding clicks, canvas).
  [src: wham/animation-challenges/06-sun-moon-toggle] [src: wham/animation-challenges/09-exploding-clicks]
- Difficulty ramps: outer corners is an afternoon, Game of Life "several
  hours", the canvas ripple is the "final boss" and CPU-bound.
  [src: wham/animation-challenges/10-conways-game-of-life] [src: wham/animation-challenges/11-advanced-canvas-ripple]

## Rules of thumb

### DOM particle effects

1. For a two-stage particle effect (gather, then explode), reuse each
   particle: keep its `--angle`/`--distance`, and flip from a `from`
   keyframe to a `to` keyframe by adding a class. Generate on a
   `setInterval` gated by an `isRunning` flag, ignore the release if fewer
   than ~10 particles gathered, remove anything beyond ~200, and exclude
   `.exploded` particles from the next gather. *Why*: regenerating
   coordinates is wasted work, the caps protect frame rate, and the
   `:not()` guard survives rapid press/release.
   [src: wham/animation-challenges/01-kirby#solution]
2. Randomise per-particle durations, delays, sizes and fade timings via
   inline custom properties. *Why*: small randomness is what makes a
   burst feel organic instead of mechanical. [src: wham/animation-challenges/01-kirby#solution]
3. Build "fill" indicators with `transform: scaleY()` and
   `transform-origin: bottom center`, a long delayed enter transition and
   a short exit; under reduced motion transition `opacity` instead.
   *Why*: scale is cheap and interruptible; the opacity fallback keeps the
   feedback without motion. [src: wham/animation-challenges/01-kirby#solution]
4. Typewriter loops: recursive `setTimeout` with a random delay (about
   50-350 ms), pass the remaining characters as a parameter, store the
   timeout id and on retrigger clear it and wipe the text. Wrap the final
   cursor in a span that fades. Play a random sprite id per keystroke.
   *Why*: `setInterval` cannot vary the gap; clearing the timeout is what
   makes interrupts restart cleanly. [src: wham/animation-challenges/02-typewriter-effect#solution]

### SVG techniques

5. Radial progress ring: create 100 `<line>`s with `createElementNS`, map
   index to an angle with `normalize(i, 0, 99, 180, 360)`, convert polar
   to Cartesian for both ends, then offset to the bottom-centre of the
   viewBox. Flip colour with a `0ms` keyframe animation whose
   `animation-delay` comes from `exponentialNormalize` (ease-out wave) and
   scales with the score; put the delay inside the reduced-motion query.
   *Why*: a zero-duration animation plus per-line delay gives a staggered
   snap without 100 transitions; scaling by score keeps small and large
   scores from feeling too fast or slow; without the query the flip is
   instant. [src: wham/animation-challenges/03-radial-progress-ring#vanilla-js-solution]
6. Rounded *outer* corners: a tiny SVG `M 8,0 A 8,8 0 0 1 0,8 L 8,8 Z`,
   sized to the radius, absolutely positioned and pushed outside with
   `translateX(-100%)`, with `pointer-events: none`; rotate the path for
   other orientations and use `preserveAspectRatio="none"` so it can be
   resized. *Why*: `border-radius` only rounds inner corners; the quarter
   arc fills the elbow. [src: wham/animation-challenges/04-svg-outer-corners#solution-1]
   [src: wham/animation-challenges/04-svg-outer-corners#bonus-react-component]
7. Goopy tip: draw the tip as two cubic Béziers, write the squashed
   variant by hand, transition `d` with a spring `linear()` inside the
   reduced-motion query, and boop it (add `.squashed`, remove after
   150 ms). Set `overflow: visible` on the SVG. Use Motion's `animate(path,
   { d })` for Safari. *Why*: hand-written paths are easier to morph than
   Figma output; the overshoot needs room beyond the viewBox.
   [src: wham/animation-challenges/05-goopy-tip#solution]
8. Sun/moon toggle: a `<mask>` with a moving cutout circle turns a disc
   into a crescent; eight `.sun-dot` circles get `--index`, derive
   `--angle: calc(var(--index) * 45deg)` and a staggered delay; rotate the
   whole SVG 90deg so the cutout travels a spiral; make dark-to-light slow
   and springy, light-to-dark fast; use a checkbox for a11y. Under reduced
   motion omit the transitions so it flips. *Why*: the rotation hides the
   mechanical horizontal slide; asymmetry reads as "rays retract".
   [src: wham/animation-challenges/06-sun-moon-toggle#solution]
9. Connect two elements with a path: either a static `0 0 100 100` swoop
   stretched with `preserveAspectRatio="none"`, `vector-effect:
   non-scaling-stroke`, `overflow: visible`, width `Math.max(1, dx)` and a
   `translateX` to the first centre; or a full-width SVG whose `d` is
   computed from both `getBoundingClientRect()`s. Keep control points
   horizontally aligned with their endpoints. Recompute on `resize`.
   *Why*: aligned control points make the S straighten as the columns
   align; the JS-path version also handles reversed order.
   [src: wham/animation-challenges/08-connected-paths#solution]

### Interaction and physics

10. Pinterest tap menu: record the tap as `{ x: clientX, y: scrollY +
    clientY }` (or the button's bounding-box centre when `ev.detail ===
    0`), fan buttons out with polar `--angle` and a `--current-distance`
    variable, and layer with z-index image 1, backdrop 2, highlighted
    image 3, menu 4. Default `--current-distance` to the end distance so
    reduced-motion users see the buttons in place. *Why*: `ev.detail` is
    the only reliable keyboard-vs-pointer signal; the distance variable
    lets one transform serve both modes. [src: wham/animation-challenges/07-pinterest#solution]
11. Hidden menus must not be focusable: `tabIndex={-1}` while invisible,
    `pointer-events: none` on the wrapper, close on Escape, on Shift+Tab
    from the trigger and on Tab past the last button; add
    `draggable={false}` to clickable images. *Why*: keyboard users
    otherwise land on elements behind the backdrop; drag ghosts eat clicks.
    [src: wham/animation-challenges/07-pinterest#solution]
12. Exploding words: give each word `position` and `velocity`, run a rAF
    loop with delta time, on click compute `atan2` angle and distance to
    the cursor, derive speed with `clampedNormalize(distance, 0, 200, 500,
    0)`, *add* to velocity, and apply drag as `Math.exp(-k * dt)`. *Why*:
    additive velocity lets rapid clicks stack; exponential drag is
    frame-rate independent; rAF physics interrupts better than keyframes.
    [src: wham/animation-challenges/09-exploding-clicks#solution]
13. Game of Life: store alive cells in a `Set` of `"col,row"` keys, compute
    the next generation by counting neighbours of *alive* cells only, never
    mutate the current set mid-tick, tick every ~100 ms by comparing
    `performance.now()` inside the draw loop, and decide paint-vs-erase
    once at `pointerdown` for drag painting. *Why*: neighbour counting
    skips the empty board; a fresh set avoids corrupting the tick; drag
    should not flip each cell individually.
    [src: wham/animation-challenges/10-conways-game-of-life#solution]
14. Canvas ripple: per cell, `simplex3(x/10, y/10, t)` to lightness, a
    vertical gradient via `normalize(rowIndex, 0, rows-1, light, 0)`, a
    ring radius in grid units from time since hover, distance to the ring
    by Pythagoras, `clampedNormalize(distanceToRing, 0, 10, base, 0)` to
    reveal and a second `clampedNormalize(abs(distance), 0, 6, 2*base,
    base)` for the glowing edge; fade everything over 1 s on leave; return
    from `draw()` under reduced motion; enlarge cells if the CPU chokes.
    *Why*: chained normalizes replace trig-heavy per-pixel math; the real
    Clerk effect is a GPU shader. [src: wham/animation-challenges/11-advanced-canvas-ripple#solution]

## Patterns

```css
/* 1. Reused particle, two stages */
@keyframes suckIn { from { transform: translate(calc(cos(var(--angle)) * var(--distance)),
                                               calc(sin(var(--angle)) * var(--distance))); } }
@keyframes explode { to { transform: translate(calc(cos(var(--angle)) * var(--distance)),
                                               calc(sin(var(--angle)) * var(--distance))); } }
.particle { animation: suckIn 800ms forwards; }
.particle.exploded { animation: explode var(--explode-duration) forwards; }
```

```css
/* 5. Zero-duration flip with per-element delay */
line[data-is-filled="true"] { animation: fadeToYellow 0ms forwards; }
@media (prefers-reduced-motion: no-preference) {
  line[data-is-filled="true"] { animation-delay: var(--delay); }
}
```

```js
// 12. Additive velocity + exponential drag
velocity.x += Math.cos(angle) * speed;
const drag = Math.exp(-AIR_RESISTANCE * dt);
velocity.x *= drag; position.x += velocity.x * dt;
```

```js
// 4. Interruptible recursive loop
function typeChar(el, rest) {
  const c = rest.shift();
  if (!c) return finish(el);
  el.append(c);
  timeoutId = setTimeout(() => typeChar(el, rest), random(50, 350));
}
trigger.onclick = () => { clearTimeout(timeoutId); el.innerText = ''; typeChar(el, [...text]); };
```

```css
/* 10. One transform, two distances */
.iconButton { --current-distance: var(--end-distance);
  transform: translate(calc(cos(var(--angle)) * var(--current-distance)),
                       calc(sin(var(--angle)) * var(--current-distance))); }
@media (prefers-reduced-motion: no-preference) {
  .iconButton { --current-distance: 0px; transition: transform 800ms; }
  [data-is-highlighted='true'] .iconButton { --current-distance: var(--end-distance); }
}
```

## Gotchas

- A 0 px-wide SVG is not painted; clamp the bridge width to at least 1 px
  when the two anchors align. [src: wham/animation-challenges/08-connected-paths#solution]
- The stretched-viewBox approach breaks when the lower element sits to the
  left of the upper one; the JS-computed path does not.
  [src: wham/animation-challenges/08-connected-paths#solution]
- `path()` transitions on `d` still fail in Safari; the Motion version is
  the universal one. [src: wham/animation-challenges/05-goopy-tip]
- `sibling-index()` is not in Firefox yet, so sun dots carry a manual
  `--index`. [src: wham/animation-challenges/06-sun-moon-toggle#solution]
- The absolutely positioned menu appears above the tap when the page is
  scrolled unless `window.scrollY` is added (or `position: fixed` used).
  [src: wham/animation-challenges/07-pinterest]
- A 48x48 menu wrapper is a dead click zone; `pointer-events: none` on it,
  re-enabled on its buttons. [src: wham/animation-challenges/07-pinterest#solution]
- Vanilla reconstruction of the Pinterest markup was abandoned as too
  hacky; the reference solution is React only. [src: wham/animation-challenges/07-pinterest#solution]
- The canvas challenge can lock a tab with an infinite loop; the platform's
  "delete snippets" page restores access. [src: wham/animation-challenges/11-advanced-canvas-ripple]
- Game of Life is one of the rare cases where scripting, not painting, is
  the bottleneck; only neighbours of live cells need checking.
  [src: wham/animation-challenges/10-conways-game-of-life#extension-ideas]
- The ripple does not handle leave-before-complete gracefully (cells
  flicker to full lightness); retracting the ring is the suggested fix.
  [src: wham/animation-challenges/11-advanced-canvas-ripple#extension-ideas]

## Exercises worth redoing

- Inhale and Explode (two-stage particles, pop circle sized by count).
  [src: wham/animation-challenges/01-kirby]
- Typewriter Effect with sound sprite. [src: wham/animation-challenges/02-typewriter-effect]
- Radial Progress Ring, vanilla and React. [src: wham/animation-challenges/03-radial-progress-ring]
- Outer Corners (small, path-command practice). [src: wham/animation-challenges/04-svg-outer-corners]
- Goopy Tip (path morph + boop). [src: wham/animation-challenges/05-goopy-tip]
- Sun/Moon Toggle (CSS-only, masks, stagger). [src: wham/animation-challenges/06-sun-moon-toggle]
- Pinterest Micro-interaction (accessibility-heavy). [src: wham/animation-challenges/07-pinterest]
- Connected Paths (responsive SVG bridge). [src: wham/animation-challenges/08-connected-paths]
- Exploding Clicks (rAF physics on DOM). [src: wham/animation-challenges/09-exploding-clicks]
- Conway's Game of Life (canvas editor + solver). [src: wham/animation-challenges/10-conways-game-of-life]
- Advanced Canvas Ripple (simplex noise, growing ring). [src: wham/animation-challenges/11-advanced-canvas-ripple]

## Sources

- kb/courses/wham/animation-challenges/01-kirby.md through
  11-advanced-canvas-ripple.md (11 lessons; no videos exist for this
  module, solutions are code-only sandboxes)
