---
topic: canvas-fundamentals-and-techniques
title: "HTML Canvas: setup, drawing model, animation loop, transforms and generative techniques"
courses: [wham]
lessons:
  - wham/04-canvas/00-introduction
  - wham/04-canvas/01-canvas-basics
  - wham/04-canvas/01.01-raster-vs-vector
  - wham/04-canvas/01.02-pixel-ratio
  - wham/04-canvas/01.03-drawing-commands
  - wham/04-canvas/01.04-loading-images
  - wham/04-canvas/01.05-exercises
  - wham/04-canvas/02-canvas-animation
  - wham/04-canvas/02.01-canvas-animation-exercises
  - wham/04-canvas/02.02-responsive-canvas
  - wham/04-canvas/02.03-delta-time
  - wham/04-canvas/03-canvas-vs-svg
  - wham/04-canvas/04-rocketship
  - wham/04-canvas/04.01-rocketship-exercises
  - wham/04-canvas/05-transforms
  - wham/04-canvas/06-cool-techniques
  - wham/04-canvas/06.01-trails
  - wham/04-canvas/06.02-sine-motion
  - wham/04-canvas/06.03-simplex-noise
  - wham/04-canvas/06.04-connected-dots
  - wham/04-canvas/07-magnetic-shavings
  - wham/04-canvas/08-offscreen-canvas
  - wham/04-canvas/09-fireworks
  - wham/04-canvas/09.01-fireworks-extras
  - wham/04-canvas/10-canvas-in-react
  - wham/04-canvas/11-beyond-the-scope
videos: [1172258058, 1172257824, 1172257303, 1172700805, 1173032649, 1173572586, 1173572689, 1175294721, 1174123309, 1173617453, 1175160516, 1175206495, 1175618735, 1177452799, 1178251313, 1178976415]
related: [particles-and-keyframe-techniques, svg-fundamentals, react-hooks-effects-and-data-fetching, animation-challenges]
skill: jwc-animation
status: draft
---

# HTML Canvas: setup, drawing model, animation loop, transforms and generative techniques

## Mental model

- `<canvas>` is a blank sheet and nothing more; the 2D *context* from
  `getContext('2d')` is the toolbox (brushes, paint, and, later, the hand
  holding them). Drawing is a stateful, object-style API: geometry methods
  build a path, style properties are mutated on the context, and
  `stroke()` / `fill()` commits the result. Settings persist until changed.
  [src: wham/04-canvas/01-canvas-basics] [src: video:1172258058@0:45] [src: video:1172258058@6:26]
- Canvas is a *raster* format and a replaced element, closer to `<img>` than
  to `<svg>`: once pixels are painted there is no shape left to rescale,
  restyle or hover. In exchange it avoids DOM work, which is usually the
  animation bottleneck. [src: wham/04-canvas/01.01-raster-vs-vector] [src: video:1172257824@2:29] [src: video:1172257824@4:08]
- Two coordinate systems: CSS pixels set the layout size of the element,
  while the `width`/`height` attributes set the internal bitmap. On
  high-density screens the bitmap must be larger and the context scaled, or
  the picture is soft. [src: wham/04-canvas/01.02-pixel-ratio] [src: video:1172257303@0:00]
- Animation is *immediate mode*: you cannot move a thing, you erase and
  repaint the whole frame from state held in plain JS objects. There are no
  keyframes or easing curves unless you compute them; motion comes from
  velocities, forces and time. [src: wham/04-canvas/02-canvas-animation] [src: video:1173032649@2:22]
- Frame rate is not fixed (60 to 240 Hz, and variable under load), so any
  per-frame increment makes speed depend on the display. Real-time motion is
  expressed per second and scaled by the time since the last frame (delta
  time). [src: wham/04-canvas/02.03-delta-time] [src: video:1173617453@0:00]
- Transforms act on the context (the "hand"), not on drawn objects: you
  translate and rotate the hand, paint relative to it, then put it back.
  There is no `transform-origin`; the origin is wherever you translated to.
  [src: wham/04-canvas/05-transforms] [src: video:1175618735@3:06]
- Choosing Canvas vs SVG: Canvas wins on how many shapes move at once, SVG
  wins on accessibility and ease of authoring. The measured gap on weak
  devices was roughly 50x. [src: wham/04-canvas/03-canvas-vs-svg#performance]
  [src: wham/04-canvas/03-canvas-vs-svg#conclusion]
- Canvas painting competes with the rest of the app on the main thread;
  `OffscreenCanvas` in a Web Worker removes that competition at a real cost
  in complexity. [src: wham/04-canvas/08-offscreen-canvas]

## Rules of thumb

### Setup, sizing and responsiveness

1. Make CSS the source of truth for canvas size, then in JS read it with
   `getBoundingClientRect()`, set the `width`/`height` attributes to
   `size * devicePixelRatio`, and call `ctx.scale(dpr, dpr)` once so all
   drawing code keeps using CSS-pixel coordinates. Why: hard-coding a 2:1
   ratio breaks on every other display, and duplicating the size in JS and
   CSS drifts; reading it back also lets the canvas use `%`, `vw` or
   flex/grid sizes. `devicePixelRatio` already includes browser zoom.
   [src: wham/04-canvas/01.02-pixel-ratio] [src: video:1172257303@3:09] [src: video:1172257303@4:54]
2. Put that boilerplate in one `setupCanvas(canvas)` helper that returns the
   context plus the measured width and height; every canvas needs identical
   setup and it is easy to forget a step. [src: wham/04-canvas/01.02-pixel-ratio] [src: video:1172257303@6:43]
3. For canvases whose size can change, re-run the setup on `window`
   `resize` and expose the size as a *mutable object*
   (`canvasDimensions.width`), not as destructured numbers. Why: numbers are
   copied once at destructuring and never see later updates, so the draw
   loop keeps the original bounds; an object is read live. Prefer the plain
   `resize` listener over `ResizeObserver`, which caused flicker by
   invalidating the last draw; throttling is normally unnecessary.
   [src: wham/04-canvas/02.02-responsive-canvas] [src: wham/04-canvas/02.02-responsive-canvas#storing-canvasdimensions-as-an-object] [src: video:1174123309@2:21]
4. When something bounces off the edges, flip its velocity *and* clamp its
   position back inside the bounds. Why: after a resize or a large step the
   object may still be outside on the next frame, so a flip-only check
   re-flips every frame and traps it on the edge (or sinks the ball into the
   floor). [src: wham/04-canvas/02.02-responsive-canvas#updating-the-dvd-logo-example]
   [src: wham/04-canvas/02.01-canvas-animation-exercises#gravity-ball] [src: video:1173572689@4:02]

### Drawing model

5. Start every shape with `ctx.beginPath()`, set shared styles once above
   the shapes, and use call order as z-order. Why: without `beginPath` the
   next `stroke()`/`fill()` repaints all earlier geometry with the new
   style (the whole checkmark turned yellow; a grid of circles fused into
   one blob), and with it blocks can be reordered freely because canvas has
   no `z-index`. [src: wham/04-canvas/01-canvas-basics] [src: video:1172258058@4:45] [src: video:1172258058@7:15] [src: video:1172700805@1:45]
6. Do not treat `closePath()` as the end-bracket of `beginPath()`. It only
   draws a straight segment back to the start (SVG's `Z`); use it when you
   want a closed shape and never as "finish this path". Why: adding it to an
   open polyline turns it into a polygon. [src: wham/04-canvas/01-canvas-basics] [src: video:1172258058@8:10]
7. Draw circles with `beginPath()` + `arc(cx, cy, r, 0, Math.PI * 2)` and
   wrap that in a tiny helper (`circle(ctx, x, y, r)`); lay out grids by
   hand: `cellSize = canvasWidth / cols`, `radius = cellSize / 2`, position
   = `normalize(index, 0, count, 0, size) + radius` so shapes sit inside
   their cell. Why: canvas has no layout engine and positions refer to the
   centre of a circle. [src: wham/04-canvas/01.03-drawing-commands#circles]
   [src: wham/04-canvas/01.05-exercises#circle-noise-grid] [src: video:1172700805@2:33] [src: video:1172700805@3:27]
8. Paint pre-made art with `new Image()`: attach the `load` listener
   *before* assigning `src`, draw inside the listener, and embed tiny assets
   as data URIs to skip a network round trip. For SVG sources use
   `encodeURIComponent` and keep the `xmlns` attribute. Why: a cached image
   may never fire `load` if the listener is added after `src` is set; an
   SVG without the namespace leaves the image "broken" and `drawImage`
   throws. Inside an already running draw loop the listener is optional,
   since the image is ready a frame later.
   [src: wham/04-canvas/01.04-loading-images] [src: wham/04-canvas/01.04-loading-images#svg-data-uris] [src: wham/04-canvas/02.01-canvas-animation-exercises#dvd-logo]
9. Do not put meaningful text in a canvas. It is pixels, so screen readers
   skip it, and `fillText` has no wrapping. Use DOM or SVG text, or hide the
   graphic with `aria-hidden` and add a visually hidden description of its
   takeaway. [src: wham/04-canvas/01.03-drawing-commands#text] [src: wham/04-canvas/03-canvas-vs-svg#accessibility]

### The animation loop and time

10. Run animation with a recursive `requestAnimationFrame(draw)` loop that
    begins with `clearRect` over the whole canvas, then redraws everything
    from state. Do not use `setInterval(…, 16)`. Why: rAF follows the real
    refresh rate and paints only when the browser is ready, whereas
    `setInterval` assumes 60 Hz and queues callbacks if a frame is slow;
    erasing and repainting everything is cheap, far cheaper than DOM updates.
    [src: wham/04-canvas/02-canvas-animation] [src: video:1173032649@2:22] [src: video:1173032649@3:19]
11. Model motion as state plus signed velocity and forces, not as A to B
    tweens: flip direction with `velocity *= -1`, add friction with
    `velocity *= factor`, gravity with `velocity += g`, energy loss on a
    bounce with a factor below 1. Why: this gives believable physics for
    free where a Bézier curve would have to imitate it, and the
    multiplier form survives changing the initial speed.
    [src: wham/04-canvas/02-canvas-animation] [src: video:1173032649@5:02] [src: video:1173032649@7:30] [src: video:1173572689@5:01]
12. Make movement frame-rate independent: store velocity in px per second,
    keep `lastTimestamp = performance.now()`, compute
    `deltaTime = (now - last) / 1000`, and advance by `velocity * deltaTime`.
    Cap the delta (`Math.min(ms, 250) / 1000`). Why: otherwise a 120 Hz
    screen runs everything twice as fast, and after the tab was hidden
    (rAF pauses) the first delta can be huge, which teleports objects or
    spawns millions of particles and crashes the tab. A delta-based loop
    also snaps to the right place after a busy main thread instead of
    pausing. [src: wham/04-canvas/02.03-delta-time] [src: video:1173617453@0:45] [src: wham/04-canvas/04-rocketship]
13. Apply decay per second, not per frame: `v *= 1 - k * deltaTime`. Do not
    multiply by `0.97 * deltaTime`. Why: that collapses velocity to near zero
    on frame one; the `1 - k*dt` form gives similar drag at 60 and 120 Hz.
    It is only an approximation (breaks for large deltas), so keep
    deltaTime capped, or use `Math.exp(-k * deltaTime)` for the exact
    version. [src: wham/04-canvas/04-rocketship] [src: video:1175160516@11:50] [src: video:1175160516@13:40]
14. Create random per-object data once, outside the loop, and read it inside
    the loop. Why: a `random()` in `draw` re-rolls every frame, which looks
    like TV static and can flash fast enough to be a photosensitivity risk.
    [src: wham/04-canvas/02.01-canvas-animation-exercises#circle-grid-spotlight] [src: video:1175294721@0:00]
15. Gate every animated canvas on `prefers-reduced-motion`: check at the top
    of `draw`, return early, and paint a calm static state (for example the
    logo centred, or the grid without the pointer effect). Why: the early
    return also never reschedules the loop, so a mid-session preference
    change needs a reload, which the course accepts. For very heavy loops the
    check can move out of the frame into a media-query/resize listener.
    [src: wham/04-canvas/02.01-canvas-animation-exercises#dvd-logo] [src: video:1173572586@3:08] [src: video:1175206495@9:15]
16. Build particle systems from plain objects in an array: spawn
    `ratePerSecond * deltaTime` per frame, give each particle `createdAt`
    and `lifespan`, derive opacity or scale from its age with
    `clampedNormalize(age, 0, lifespan, 1, 0)`, set opacity with
    `ctx.globalAlpha`, and prune dead ones on a timer (`filter` into a `let`
    array). Why: age-derived values stay frame-rate independent, and
    without pruning the array grows forever (a memory leak). Use
    `clampedNormalize`; the unclamped version overshoots to negative sizes.
    [src: wham/04-canvas/04-rocketship] [src: wham/04-canvas/04.01-rocketship-exercises#squiggle-drop-animation] [src: video:1175160516@7:34] [src: video:1175206495@6:07] [src: video:1175206495@7:06]
17. Convert a random *angle + speed* into `xVelocity`/`yVelocity` with the
    same polar-to-cartesian helper used for positions, instead of picking
    end points. Why: canvas has no keyframes, so you describe launch
    vectors; angles run clockwise from 3 o'clock, so upward is 270 degrees.
    Slowing x and y by different amounts gives a flare. [src: wham/04-canvas/04-rocketship] [src: video:1175160516@5:07] [src: video:1175206495@2:17]
18. For pointer effects, store the pointer in canvas space
    (`event.clientX - bb.x`) from a `pointermove` listener, and compute
    distance with `Math.sqrt(dx**2 + dy**2)` inside the loop. Prefer a
    continuous response (normalize the distance onto the property range,
    clamped) over an on/off threshold. Why: smooth fades read as more
    natural and a missing clamp makes far-away items overshoot.
    [src: wham/04-canvas/02.01-canvas-animation-exercises#circle-grid-spotlight] [src: wham/04-canvas/07-magnetic-shavings#exercise-scaled-line-length] [src: video:1175294721@2:43]

### Transforms

19. To draw something rotated about its own centre: `ctx.save()`,
    `ctx.translate(x, y)`, `ctx.rotate(angle)`, draw at
    `(-w/2, -h/2)`, `ctx.restore()`. Why: `rotate` pivots around the
    current origin (top-left by default); `save/restore` stops transforms
    accumulating across particles and frames; once translated, coordinates
    are relative, so drawing at the old `x, y` doubles the offset. Angles
    are radians. For spin, keep `rotation` and `angularVelocity` per
    particle, integrate with `deltaTime`, and optionally decay the angular
    velocity like air resistance. [src: wham/04-canvas/05-transforms] [src: video:1175618735@6:33] [src: video:1175618735@7:35] [src: video:1175618735@8:22] [src: video:1175618735@10:14]
20. To aim a shape at a target, compute `angle = Math.atan2(dy, dx)` (y
    first) from centre to target, then rotate about the shape's centre as in
    rule 19. Initialise the pointer sensibly: a (0,0) default makes every
    shape snap on the first move. Shrinking length to a point when the
    cursor is far hides that snap, because a dot has no direction.
    [src: wham/04-canvas/07-magnetic-shavings] [src: video:1178251313@3:29] [src: video:1178251313@4:25] [src: video:1178251313@7:54]

### Techniques

21. For motion trails, replace `clearRect` with a `fillRect` of the
    background colour at low alpha, and drive the alpha from deltaTime
    (`FADE_SPEED * deltaTime`) so trails last equally at every refresh rate.
    Accept faint permanent residue, or draw the last N positions with
    decreasing lightness when you need clean trails or per-shape trails.
    [src: wham/04-canvas/06.01-trails] [src: wham/04-canvas/06.01-trails#alternative-trails-implementation]
22. Use `Math.sin(time)` / `Math.cos(time)` for smooth organic oscillation:
    keep time in seconds since start, map the -1..1 result with `normalize`
    to the pixel range, multiply time by `2π` for one cycle per second,
    offset each item's phase for a staggered group, and use asymmetric speeds
    on x and y for a worm-like path. [src: wham/04-canvas/06.02-sine-motion]
23. For organic curves use simplex noise sampled at closely spaced inputs
    (divide x by roughly 50 to 200), about 100 points joined by straight
    segments, never per-point `random()`. Vary the shape over time via the
    second argument (slow `time / 10`) or by adding time to x. Why:
    random values are independent so lines spike; noise is deterministic and
    smooth for nearby inputs. Vendor a single-file library such as noisejs,
    prefer simplex over Perlin, and use `simplex3` when a 2D field needs a
    time axis. [src: wham/04-canvas/06.03-simplex-noise] [src: wham/04-canvas/06.03-simplex-noise#using-perlinsimplex-noise-in-your-own-projects] [src: wham/04-canvas/06.03-simplex-noise#3d-simplex-noise] [src: video:1177452799@4:02] [src: video:1177452799@9:33]
24. For fast-moving dots, draw a round-capped line from the previous
    position to the current one instead of a circle. Why: a screen only
    shows discrete frames, so a quick circle looks like separate stamps; a
    zero-length round line is a circle, so slow motion looks unchanged. Add
    `0.01` to one endpoint for Safari, which skips zero-length caps.
    [src: wham/04-canvas/06.04-connected-dots] [src: video:1178976415@3:43]
25. Compose big effects from the small techniques. For fireworks: each
    firework is a *comet* until an `explodedAt` timestamp appears, then it
    spawns particles that share the same draw code; explode with a per-frame
    probability proportional to deltaTime after a minimum age; fade by age;
    define `MAX_LIFESPAN` once and reuse it in the cleanup. Extras: a second
    canvas, drawn identically and blurred with CSS `filter: blur()`, gives
    per-particle glows; `clamp(sin(t * speed), 0, 1)` makes twinkle; variants
    (e.g. a strobe type) keep the effect from looking generic.
    [src: wham/04-canvas/09-fireworks] [src: wham/04-canvas/09.01-fireworks-extras#firework-glows] [src: wham/04-canvas/09.01-fireworks-extras#twinkly-fireworks] [src: video:1178976415@2:47] [src: video:1178976415@7:36] [src: video:1178976415@8:25]
26. When you need a fixed-duration A to B move, compute linear progress with
    `clampedNormalize(elapsed, 0, duration)`, pass it through an easing
    function (easings.net has the formulas), then map to position. Reserve
    this for UI-style tweens; physics gives better realism.
    [src: wham/04-canvas/11-beyond-the-scope#timing-functions-in-canvas]

### Choosing and scoping

27. Pick the technology by three questions: heavy per-frame work or
    thousands of moving shapes means Canvas; text that should be announced
    means SVG; otherwise use SVG for its ergonomics (hover styling, no DPR
    chores). Canvas handled about 25,600 `arc` calls before choppiness
    versus about 3,600 SVG circles on average, and about 14,000 versus 256 on
    the weakest devices. [src: wham/04-canvas/03-canvas-vs-svg#conclusion] [src: wham/04-canvas/03-canvas-vs-svg#performance]
28. Skip the exotic API surface for simple shapes. `arcTo`, Béziers and
    `Path2D` are rarely worth it (Path2D was 30%+ slower for many simple
    shapes); reach for `Path2D` only for complex repeated geometry or to
    reuse an SVG path string. Use a library for physics (Matter.js) and 3D
    (Three.js / R3F). [src: wham/04-canvas/11-beyond-the-scope#path2d] [src: wham/04-canvas/01.03-drawing-commands#arcto] [src: wham/04-canvas/11-beyond-the-scope#physics-engines] [src: wham/04-canvas/11-beyond-the-scope#3d]

### React and off-thread canvas

29. In React, wrap the plumbing (DPR, resize, delta time, rAF loop with
    cleanup via `cancelAnimationFrame`) in a reusable `Canvas` component
    that calls a `draw({ ctx, width, height, deltaTime, ... })` prop every
    frame. Keep animated data in `useRef` and mutate it directly; do not
    use state. Why: React's render loop is not designed to run hundreds of
    times a second and the canvas element itself never changes. Memoize
    `draw` with `useCallback` unless the React Compiler is on.
    [src: wham/04-canvas/10-canvas-in-react#sidestepping-the-render-loop] [src: wham/04-canvas/10-canvas-in-react#canvas-and-userequestanimationframeloop]
30. Use `OffscreenCanvas` only when measured main-thread contention exists.
    Move the draw loop into a `.worker.js` module, call
    `canvas.transferControlToOffscreen()`, and pass it in the
    `postMessage` transfer list (two different "transfers": control, then
    ownership). The worker cannot see the DOM, so the main thread must
    send width, height and dpr on load and on each resize. Feature-detect
    with `'OffscreenCanvas' in window` or accept a blank canvas on old
    browsers, and build a separate component rather than overloading the
    simple one. [src: wham/04-canvas/08-offscreen-canvas#transferring-ownership] [src: wham/04-canvas/08-offscreen-canvas#handling-responsive-canvas-elements] [src: wham/04-canvas/10-canvas-in-react#offscreencanvas]

## Patterns

Rule 1 and 2, setup helper:

```js
function setupCanvas(canvas) {
  const ctx = canvas.getContext('2d');
  const dims = {};
  function update() {
    const dpr = window.devicePixelRatio;
    const { width, height } = canvas.getBoundingClientRect();
    canvas.width = width * dpr;  canvas.height = height * dpr;
    ctx.scale(dpr, dpr);
    dims.width = width;  dims.height = height;
  }
  window.addEventListener('resize', update);  update();
  return { ctx, dims };
}
```

Rules 10, 12, 15, delta-time loop skeleton:

```js
let last = performance.now();
function draw() {
  if (prefersReducedMotion()) return;
  ctx.clearRect(0, 0, dims.width, dims.height);
  const now = performance.now();
  const dt = Math.min(now - last, 250) / 1000;
  last = now;
  // update with `velocity * dt`, then paint
  requestAnimationFrame(draw);
}
draw();
```

Rule 19, rotate about the centre:

```js
ctx.save();
ctx.translate(p.x, p.y);
ctx.rotate(p.rotation);
ctx.drawImage(img, -w / 2, -h / 2, w, h);
ctx.restore();
```

Rule 24, connected dots:

```js
ctx.beginPath();
ctx.moveTo(prev.x, prev.y);
ctx.lineTo(cur.x, cur.y + 0.01);
ctx.lineCap = 'round';
ctx.stroke();
```

## Gotchas

- Setting a style on the context affects every later shape, because the
  state belongs to the context, not to the path. [src: video:1172258058@6:26]
- Without the DPR setup, the checkmark is blurrier than the SVG twin, and a
  10x CSS scale makes the gap obvious. [src: wham/04-canvas/01.01-raster-vs-vector] [src: video:1172257824@4:08]
- Changing only the `width`/`height` attributes without scaling the context
  paints a tiny drawing in the top-left corner. [src: wham/04-canvas/01.02-pixel-ratio]
- `image-rendering: pixelated` is the knob for crisp scaled-up bitmaps
  (retro art), since the default smooths upscaling. [src: wham/04-canvas/01.02-pixel-ratio]
- `clearRect` erases pixels to transparent (the page shows through);
  erasing a path is possible via `globalCompositeOperation =
  'destination-out'` but rarely needed. [src: wham/04-canvas/01.03-drawing-commands#clearrect] [src: wham/04-canvas/01.03-drawing-commands#lines]
- `arc()` does not chain from the previous point like SVG's `A`, and
  `arcTo` behaves oddly with large radii; the course itself avoids it.
  [src: wham/04-canvas/01.03-drawing-commands#circles] [src: wham/04-canvas/01.03-drawing-commands#arcto]
- Safari throttles rAF inside cross-origin iframes (the course
  playgrounds), so demos look choppy there while real pages are fine.
  [src: wham/04-canvas/02-canvas-animation]
- The first frame has `deltaTime` of zero when `lastTimestamp` is set just
  before the first `draw()`, so nothing moves yet. [src: video:1173617453@3:12] [src: video:1173617453@4:16]
- Do not round positions to whole pixels: canvas anti-aliases sub-pixel
  positions, and rounding makes slow motion jerky. [src: wham/04-canvas/02.03-delta-time]
- A rotation applied without `save()/restore()` compounds for every particle
  on every frame, spinning the whole context. [src: wham/04-canvas/05-transforms] [src: video:1175618735@4:01]
- Once an offscreen canvas is transferred, the main thread can no longer call
  `getContext` on it (it is "detached"). [src: wham/04-canvas/08-offscreen-canvas#transferring-ownership]
- Unclamped `normalize` produces negative line lengths when the cursor is
  far away, creating a "halo" artefact. [src: wham/04-canvas/07-magnetic-shavings#exercise-scaled-line-length]
- The fireworks solution falls at constant speed rather than accelerating:
  a deliberate aesthetic choice, not correct gravity. [src: video:1178976415@5:49]

## Exercises worth redoing

- Circle noise grid and variants. [src: wham/04-canvas/01.05-exercises#circle-noise-grid]
- DVD logo (reduced-motion fallback, then responsive). [src: wham/04-canvas/02.01-canvas-animation-exercises#dvd-logo] [src: wham/04-canvas/02.02-responsive-canvas#updating-the-dvd-logo-example]
- Gravity ball. [src: wham/04-canvas/02.01-canvas-animation-exercises#gravity-ball]
- Circle grid spotlight plus fade-by-distance stretch. [src: wham/04-canvas/02.01-canvas-animation-exercises#circle-grid-spotlight]
- Squiggle Drop and rocketship expansion. [src: wham/04-canvas/04.01-rocketship-exercises#squiggle-drop-animation] [src: wham/04-canvas/04.01-rocketship-exercises#rocketship-expansion]
- Magnetic shavings scaled length. [src: wham/04-canvas/07-magnetic-shavings#exercise-scaled-line-length]
- Fireworks and extras (glow, twinkle, strobe). [src: wham/04-canvas/09-fireworks] [src: wham/04-canvas/09.01-fireworks-extras]

## Sources

- kb/courses/wham/04-canvas/ (26 lessons in front matter; overview pages
  cited for scope: [src: wham/04-canvas/00-introduction] [src: wham/04-canvas/06-cool-techniques]).
- kb/videos/: the 16 ids in the front matter.
