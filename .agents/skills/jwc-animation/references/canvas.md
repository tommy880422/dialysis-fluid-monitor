# Canvas reference (jwc-animation)

Rules anim-canvas-1..4. Source: WHAM canvas 00-11; WHAM challenges 10, 11.
Advanced area: everyday UI motion rarely needs it.

## Model

- `<canvas>` is a blank raster sheet; the 2D context is the stateful
  toolbox (style properties persist until changed, geometry builds a path,
  `fill()`/`stroke()` commits). Closer to `<img>` than `<svg>`: no shapes to
  restyle or hover afterwards, no DOM cost.
  [src: wham/04-canvas/01-canvas-basics] [src: wham/04-canvas/01.01-raster-vs-vector]
- Immediate mode: erase and repaint every frame from plain JS state;
  motion comes from velocities, forces and time, not keyframes.
  [src: wham/04-canvas/02-canvas-animation]
- Transforms act on the "hand", not on objects; no `transform-origin`.
  [src: wham/04-canvas/05-transforms]

## Setup (anim-canvas-1)

```js
function setupCanvas(canvas) {
  const ctx = canvas.getContext('2d');
  const dims = {};
  function update() {
    const dpr = window.devicePixelRatio;
    const { width, height } = canvas.getBoundingClientRect();
    canvas.width = width * dpr; canvas.height = height * dpr;
    ctx.scale(dpr, dpr);
    dims.width = width; dims.height = height;
  }
  window.addEventListener('resize', update); update();
  return { ctx, dims };
}
```

- CSS pixels size the element, attributes size the bitmap; without the
  DPR step the picture is soft, and changing only the attributes paints a
  tiny drawing in the corner. `devicePixelRatio` includes browser zoom.
  [src: wham/04-canvas/01.02-pixel-ratio]
- Upscaled content (`<canvas>` or `<img>`) is smoothed by default;
  `image-rendering: pixelated` turns that off. Use it for deliberate
  retro/pixel-art upscaling; blur from a missing DPR step is cured by the
  setup above, not by this property.
  [src: wham/04-canvas/01.02-pixel-ratio]
- Dimensions as a mutable object (destructured numbers never see the
  resize); plain `resize` listener, not `ResizeObserver` (flicker).
  [src: wham/04-canvas/02.02-responsive-canvas#storing-canvasdimensions-as-an-object]
- `beginPath()` per shape (else the next `stroke()` repaints earlier
  geometry with the new style); `closePath()` only draws the closing
  segment (SVG `Z`). Call order is z-order. [src: wham/04-canvas/01-canvas-basics]
- Circles: `arc(cx, cy, r, 0, Math.PI * 2)` in a helper; grids by hand
  (`cellSize = width / cols`). [src: wham/04-canvas/01.03-drawing-commands#circles]
- Images: add the `load` listener *before* setting `src`; data URIs for
  tiny assets; SVG sources need `encodeURIComponent` and `xmlns`.
  [src: wham/04-canvas/01.04-loading-images] [src: wham/04-canvas/01.04-loading-images#svg-data-uris]
- No meaningful text in canvas; `aria-hidden` + hidden description.
  [src: wham/04-canvas/01.03-drawing-commands#text]

## Loop and time (anim-canvas-2)

```js
let last = performance.now();
function draw() {
  if (!matchMedia('(prefers-reduced-motion: no-preference)').matches) return drawStatic();
  ctx.clearRect(0, 0, dims.width, dims.height);
  const now = performance.now();
  const dt = Math.min(now - last, 250) / 1000;
  last = now;
  for (const p of particles) { p.vx *= 1 - DRAG * dt; p.x += p.vx * dt; }
  requestAnimationFrame(draw);
}
draw();
```

- rAF follows the real refresh rate; `setInterval(16)` assumes 60 Hz and
  queues callbacks. [src: wham/04-canvas/02-canvas-animation]
- Velocity per second x delta time, capped: a 120 Hz screen would run
  per-frame code twice as fast; after a hidden tab the first delta is huge.
  The first frame has `dt = 0`. Do not round positions to whole pixels.
  [src: wham/04-canvas/02.03-delta-time]
- Decay per second (`1 - k*dt`, or exact `Math.exp(-k*dt)`); never
  `0.97 * dt`. [src: wham/04-canvas/04-rocketship]
- Physics as state + signed velocity: `v *= -1` to bounce, `v += g` for
  gravity, factor below 1 for energy loss; flip *and* clamp on edges or the
  object sticks after a resize. [src: wham/04-canvas/02.02-responsive-canvas#updating-the-dvd-logo-example]
- Random per-object data once, outside the loop (per-frame `random()` is
  static and a flash risk). [src: wham/04-canvas/02.01-canvas-animation-exercises#circle-grid-spotlight]
- Reduced motion checked at the top of `draw()`; the loop never
  reschedules, a mid-session change needs a reload (accepted).
  [src: wham/04-canvas/02.01-canvas-animation-exercises#dvd-logo]
- Safari throttles rAF in cross-origin iframes; real pages are fine.
  [src: wham/04-canvas/02-canvas-animation]

## Transforms and techniques (anim-canvas-3)

```js
ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rotation);
ctx.drawImage(img, -w / 2, -h / 2, w, h); ctx.restore();
```

- Angles in radians; keep `rotation` + `angularVelocity` per particle;
  without `save/restore` rotations compound every frame.
  [src: wham/04-canvas/05-transforms]
- Aim with `Math.atan2(dy, dx)`; initialise the pointer sensibly (a 0,0
  default snaps everything on the first move). [src: wham/04-canvas/07-magnetic-shavings]
- Particles: spawn `ratePerSecond * dt`, `createdAt` + `lifespan`,
  opacity via `clampedNormalize(age, 0, lifespan, 1, 0)` and
  `ctx.globalAlpha`, prune with `filter` on a timer; launch vectors from
  angle + speed via the polar helper (270deg is up). [src: wham/04-canvas/04-rocketship]
- Trails: `fillRect` with background colour at `FADE_SPEED * dt` alpha
  instead of `clearRect`; or redraw the last N positions.
  [src: wham/04-canvas/06.01-trails]
  Catalog QA: draw exhaust strokes opaque and let the background fade make
  the trail; translucent per-segment strokes bead into a dashed trail where
  the round caps overlap. The translucent fade also leaves ghost pixels
  (8-bit rounding stops it before the background is reached): add a
  periodic full clear or a minimum alpha step.
- `Math.sin(time)` mapped with `normalize`, `2π` per second, phase offsets
  per item. [src: wham/04-canvas/06.02-sine-motion]
- Simplex noise (vendored single file, `simplex3` for a time axis) sampled
  at close inputs (`x / 50..200`) for organic curves; never per-point
  random. [src: wham/04-canvas/06.03-simplex-noise]
- Fast dots: round-capped line from previous to current position (+0.01
  for Safari). [src: wham/04-canvas/06.04-connected-dots]
- Fireworks: comet until `explodedAt`, then particles sharing draw code;
  glow via a second blurred canvas; twinkle `clamp(sin(t * speed), 0, 1)`.
  [src: wham/04-canvas/09-fireworks] [src: wham/04-canvas/09.01-fireworks-extras#firework-glows]
- Fixed-duration tweens: `clampedNormalize(elapsed, 0, duration)` through
  an easing function (easings.net); physics usually looks better.
  [src: wham/04-canvas/11-beyond-the-scope#timing-functions-in-canvas]
- Game of Life: alive cells in a `Set` of `"col,row"`, count neighbours of
  alive cells only, fresh set per tick. [src: wham/animation-challenges/10-conways-game-of-life#solution]
- Ripple: per-cell `simplex3(x/10, y/10, t)` lightness, ring radius from
  hover time, chained `clampedNormalize` for reveal and glowing edge.
  [src: wham/animation-challenges/11-advanced-canvas-ripple#solution]

## Choosing, React, workers (anim-canvas-4)

- Canvas: heavy per-frame work or thousands of shapes (about 25,600 arcs
  vs 3,600 SVG circles on average; 14,000 vs 256 on the weakest). SVG:
  announced text, hover styling, no DPR chores.
  [src: wham/04-canvas/03-canvas-vs-svg#conclusion] [src: wham/04-canvas/03-canvas-vs-svg#performance]
- Skip `arcTo`, Beziers and `Path2D` for simple shapes (Path2D 30%+ slower
  for many simple shapes); Matter.js for physics, Three.js/R3F for 3D.
  [src: wham/04-canvas/11-beyond-the-scope#path2d]
- React: a `Canvas` component owning DPR, resize, delta time and the rAF
  loop (cleanup with `cancelAnimationFrame`) calls a `draw({ ctx, width,
  height, deltaTime })` prop; animated data in `useRef`, mutated directly;
  memoise `draw` with `useCallback` unless the compiler is on.
  [src: wham/04-canvas/10-canvas-in-react#sidestepping-the-render-loop]
- `OffscreenCanvas` only after measuring contention: draw loop in a
  worker module, `transferControlToOffscreen()` passed in the `postMessage`
  transfer list, main thread posts width/height/dpr on load and resize;
  the main thread can no longer `getContext` on a transferred canvas.
  [src: wham/04-canvas/08-offscreen-canvas#transferring-ownership]
  [src: wham/04-canvas/08-offscreen-canvas#handling-responsive-canvas-elements]
