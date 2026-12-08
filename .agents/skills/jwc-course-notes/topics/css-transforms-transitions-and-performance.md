---
topic: css-transforms-transitions-and-performance
title: "Transforms, transitions, keyframes, fill modes, animation performance, 3D and rendering contexts, ecosystem"
courses: [css-for-js, wham]
lessons:
  - css-for-js/08-animations/00-introduction
  - css-for-js/08-animations/01-transforms
  - css-for-js/08-animations/02-transitions
  - css-for-js/08-animations/03-keyframe-animations
  - css-for-js/08-animations/04-fill-modes
  - css-for-js/08-animations/05-dynamic-updates
  - css-for-js/08-animations/06-with-styled-components
  - css-for-js/08-animations/07-exercises
  - css-for-js/08-animations/08-animation-performance
  - css-for-js/08-animations/13-3d-transforms
  - css-for-js/08-animations/14-3d-rendering-contexts
  - css-for-js/08-animations/15-gotchas
  - css-for-js/08-animations/16-ecosystem-world-tour
  - css-for-js/08-animations/17-workshop
  - css-for-js/08-animations/18-workshop-solution
  - wham/animation-primer/01-keyframe-animations
  - wham/animation-primer/01.01-fill-modes
  - wham/animation-primer/02-transform-functions
  - wham/animation-primer/02.01-transform-origin
  - wham/animation-primer/02.02-standalone-functions
  - wham/01-particles/04.02-transform-benefits
  - wham/01-particles/08-evaluating-performance
  - wham/01-particles/08.01-object-pooling
videos: [580324693, 580324177, 580398586, 580323852, 580893403, 580893250, 594243367, 594242920, 594242338, 594295450, 1079442618]
related: [easing-and-springs, animation-design-and-accessibility, particles-and-keyframe-techniques, css-components-and-styled-components]
skill: jwc-animation
status: draft
---

# Transforms, transitions, keyframes, fill modes, animation performance, 3D and rendering contexts, ecosystem

## Mental model

- The module's stance: motion exists to help the brain follow state changes
  (nothing in the physical world teleports), and the goal is principles
  (transforms, transitions, keyframes, performance) rather than a property
  list. [src: css-for-js/08-animations/00-introduction]
- `transform` is applied *after* layout: the layout algorithm (Flow, Flexbox,
  Grid) places the element, then the transform moves, scales, rotates or
  skews the finished picture without any sibling noticing. It behaves like
  `top`/`left` on a relatively positioned element, not like margin.
  [src: css-for-js/08-animations/01-transforms#translation]
  [src: wham/animation-primer/02-transform-functions#translation]
- Percentages inside `translate()` are relative to the element's *own* box,
  which is unique in CSS; `translateY(-100%)` moves a box up by exactly its
  height. `scale()` is likewise a multiple of the element's own size.
  [src: css-for-js/08-animations/01-transforms#translation]
  [src: wham/animation-primer/02-transform-functions#scale]
- A transformed element is flattened into a texture: text and children are
  warped with the box rather than re-laid-out. That is both why `scale()`
  squashes text and why transforms are cheap to animate.
  [src: css-for-js/08-animations/01-transforms#scale]
  [src: wham/01-particles/04.02-transform-benefits]
- Transform functions in one `transform` value run right to left, and none of
  them move the `transform-origin`; a translate followed (in source order) by
  a rotate orbits around the original pivot.
  [src: css-for-js/08-animations/01-transforms#combining-multiple-operations]
  [src: wham/animation-primer/02.01-transform-origin#combining-multiple-transform-operations]
- Two animation tools: `transition` smooths a property change caused by
  state (hover, class toggle); `@keyframes` + `animation` runs on its own as
  soon as a valid `animation` value exists, and is the only one that can
  loop, have multiple steps, or be paused.
  [src: css-for-js/08-animations/05-dynamic-updates#animations-vs-transitions]
  [src: wham/animation-primer/01-keyframe-animations]
- Keyframe declarations are a separate cascade origin applied after author
  styles, so they win regardless of selector specificity, but they only exist
  *while the animation runs*; fill modes extend them forwards or backwards in
  time. [src: css-for-js/08-animations/04-fill-modes]
  [src: wham/animation-primer/01.01-fill-modes]
- The pixel pipeline is style -> layout -> paint -> composite. Animating
  `width`/`height`/`margin` re-runs layout; `background-color` repaints;
  `transform` and `opacity` can be composited alone, and a GPU-promoted
  layer can render between physical pixels.
  [src: css-for-js/08-animations/08-animation-performance#the-pixel-pipeline]
  [src: wham/01-particles/04.02-transform-benefits#smoother-motion]
- 3D has two independent switches: `perspective` (visual projection, set on
  the parent) and `transform-style: preserve-3d` (a 3D rendering context
  where children's z-position decides paint order instead of `z-index`).
  [src: css-for-js/08-animations/14-3d-rendering-contexts#3d-rendering-contexts]

## Rules of thumb

### Transforms

1. Position an element relative to its own size with `translate()`
   percentages, mixing in a buffer via `calc(100% + 16px)` when needed (close
   button perched on a dialog, off-screen start positions). Why: it is the
   only CSS value that knows the element's own dimensions, so it keeps working
   when the box changes size.
   [src: css-for-js/08-animations/01-transforms#translation]
   [src: video:580324693@2:31] [src: wham/animation-primer/02-transform-functions#translation]
2. Order transform functions deliberately and keep `transform-origin` in
   mind: write `rotate() translateX()` for an orbit, `translateX() rotate()`
   for a spin-in-place that is offset. Why: functions compose right to left
   around a fixed origin, so swapping them changes the path, not just the
   end state. [src: css-for-js/08-animations/01-transforms#combining-multiple-operations]
   [src: wham/animation-primer/02.01-transform-origin#combining-multiple-transform-operations]
3. Set `transform-origin` with percentages to pivot or zoom from the visual
   subject, not the box centre (wrist of a waving emoji at `75% 80%`, a shoe
   at `50% 75%`). Why: the default origin is the element's geometric centre,
   which is rarely the centre of the artwork, and keywords like `bottom`
   refer to the text box, not the glyph.
   [src: video:580893250@4:13] [src: video:594243367@9:57]
   [src: wham/animation-primer/02.01-transform-origin]
4. Default to the `transform` property; use the standalone `translate`,
   `rotate`, `scale` properties only when two independent animations must
   touch different transform channels (a ball that bounces with `translate`
   while squashing with `scale`). Why: standalone properties cannot do 3D or
   skew, have no single-axis forms, and apply in a fixed scale -> rotate ->
   translate order you cannot change; two keyframes that both set
   `transform` overwrite each other.
   [src: wham/animation-primer/02.02-standalone-functions#downsides]
   [src: wham/animation-primer/02.02-standalone-functions#conclusion]

### Transitions

5. Name the properties you transition (`transition: transform 250ms, opacity
   400ms`); never `transition: all`. Why: a later unrelated declaration would
   start animating by surprise; animation is seasoning, not the dish.
   [src: css-for-js/08-animations/02-transitions]
6. Put the `transition` on the element's base selector, not inside
   `:hover`; for asymmetric timing set the base (exit) transition and
   override it in `:hover` (enter, usually faster). Why: a transition
   declared only under `:hover` vanishes the moment the pointer leaves, so
   the exit snaps. [src: video:580398586@0:59] [src: video:594243367@7:23]
7. Separate the trigger from the effect: listen for `:hover`/`:focus` on the
   interactive parent (`<a>`, `<button>`) and transform a child. Why: if the
   hovered element itself moves out from under the cursor it flips between
   states ("doom flicker"); hover bubbles, so the parent stays hovered while
   the child moves. Inside a `<button>` use a `<span>` child, not a `<div>`.
   [src: css-for-js/08-animations/02-transitions#doom-flicker]
   [src: video:580324177@1:00] [src: video:580323852@0:00]
8. Use `transition-delay` on the *closing* state to debounce hover menus
   (e.g. `opacity 400ms` with `300ms` delay closed, `100ms` and `0ms` open),
   written as the longhand. Why: a diagonal mouse path leaves the hit area
   briefly and the delay keeps the menu open without JavaScript; the
   shorthand's second time value is easy to confuse with duration.
   [src: css-for-js/08-animations/02-transitions#delays]
9. For zoom-on-hover images, scale the `<img>` and put `overflow: hidden`
   on the nearest wrapper (with `border-radius` and `display: block` there).
   Why: the scaled image spills over siblings otherwise; keeping the clip
   low in the tree avoids cropping badges that should hang over the edge.
   [src: css-for-js/08-animations/02-transitions#photo-zoom]
   [src: video:594243367@3:38] [src: video:594243367@6:08]

### Keyframes and fill modes

10. Write the `animation` shorthand as name, duration, then the rest in any
    order, but set `animation-delay` as its own longhand and add
    `backwards` whenever there is a delay. Why: the other sub-values have
    unique types the browser sorts out, while delay and duration are both
    `<time>`; and keyframe CSS does not apply during the delay, so a delayed
    fade-in shows the element at full opacity first.
    [src: css-for-js/08-animations/03-keyframe-animations#shorthand-values]
    [src: css-for-js/08-animations/04-fill-modes#filling-backwards]
    [src: wham/animation-primer/01.01-fill-modes#animation-delays]
11. Use `forwards` when the end state must persist, and choose `both` per
    animation rather than by habit. Why: without a fill mode a fade-out
    snaps back to opacity 1 when it ends, but a filled value outranks later
    inline/JS changes to that property, so a persisted `opacity: 1` blocks
    a slider or toggle. (The two courses disagree on the default; see
    Conflicts.) [src: css-for-js/08-animations/04-fill-modes#filling-forwards]
    [src: wham/animation-primer/01.01-fill-modes#tradeoffs]
12. Use `animation-direction: alternate` with a two-step keyframe for
    breathing, twinkling or waving, halve the duration you had for the
    three-step version, and pair it with a symmetric curve (`ease-in-out`).
    Why: each iteration does half the work, and the timing function is
    mirrored on the way back, so the lopsided default `ease` stalls at one
    end. [src: css-for-js/08-animations/03-keyframe-animations#alternating-animations]
    [src: video:580893250@1:56] [src: wham/animation-primer/01-keyframe-animations#alternating-animations]
13. Stack independent keyframes on one element with a comma-separated
    `animation` list (fade once over 3 s, bounce forever every 500 ms), each
    with its own timing. Why: that is the only way to give parts of one
    effect different durations, iteration counts and easings; just keep each
    keyframe on its own property (see rule 4).
    [src: wham/animation-primer/01-keyframe-animations#stacked-animations]
14. Make keyframes reusable: read CSS custom properties inside them
    (`translateY(calc(100% + var(--spacing)))`) and set the variable on the
    animated element; in styled-components build them with the `keyframes`
    helper and keep the fades/slides you reuse in one helpers file. Why:
    variables resolve where the animation is applied, so one `slide-in`
    serves many spacings; the helper generates unique names where vanilla
    `@keyframes` names are global and collide.
    [src: video:580893403@3:51] [src: css-for-js/08-animations/07-exercises#pop-up-help-circle]
    [src: video:594242338@7:14] [src: css-for-js/08-animations/06-with-styled-components]
    [src: video:594295450@1:17]
15. Toggle `animation-play-state: paused | running` from JS instead of
    adding and removing the `animation` property when a loop must stop. Why:
    removing the property drops the keyframe styles instantly and the
    element jumps; pausing freezes in place and resumes.
    [src: css-for-js/08-animations/05-dynamic-updates#playing-and-pausing]

### Performance

16. Animate `transform` and `opacity` first, and prefer `scaleY()` /
    `translate()` over `height` / `top` even when the frame rate is fine;
    treat `filter`, colours and absolutely positioned size changes as
    "probably fine" and avoid `width`/`height`/`margin`/`padding` on in-flow
    boxes. Why: layout properties re-run layout for siblings inside a 16 ms
    budget, and composited transforms fade pixel rows in (sub-pixel
    rendering, Chromium; Firefox wants a tiny `rotateZ(0.1deg)`) where
    layout properties snap to whole pixels and look steppy on 1x displays.
    [src: css-for-js/08-animations/08-animation-performance#the-pixel-pipeline]
    [src: wham/01-particles/04.02-transform-benefits#smoother-motion]
17. Add `will-change: transform` to the specific element you transition on
    hover; do not sprinkle it everywhere. Why: it keeps the layer on the GPU
    so the CPU/GPU hand-off "snap" at the start and end disappears, at the
    cost of video memory per promoted layer. `translateZ(0)` is the older
    fallback if `will-change` misbehaves.
    [src: css-for-js/08-animations/08-animation-performance#hardware-acceleration]
    [src: video:594243367@9:57] [src: video:580323852@2:22]
18. Judge performance by profiling on low-end hardware (cheap Windows
    laptop, budget Android) in a Chromium browser, outside an iframe, with
    DevTools off the Elements pane: Frames should average ~16.6 ms, the Main
    row (purple style/layout, green paint, yellow script) mostly empty, red
    flags mean over budget; CPU throttling is a rough scale, not a device.
    Why: the transform-vs-top/left threshold was ~600 particles on an M4 but
    ~55 on a budget phone, and Firefox's WebRender hides costs other engines
    pay. [src: wham/01-particles/04.02-transform-benefits]
    [src: wham/01-particles/08-evaluating-performance]
    [src: video:1079442618@1:42] [src: video:1079442618@9:53] [src: video:594295450@7:05]
19. Do not pool and recycle DOM nodes for particle effects; create them,
    `remove()` them, and let the garbage collector work. Why: profiles show
    no user-visible difference, the GC is chunked across frames, and a pool
    adds stale-state bugs and can pin hundreds of nodes in memory after the
    effect ends. [src: wham/01-particles/08.01-object-pooling#conclusion]
    [src: wham/01-particles/08.01-object-pooling#object-pooling-tradeoffs]

### 3D and libraries

20. Build 3D effects as: `perspective: <px>` + `transform-style:
    preserve-3d` on one shared parent; `transform-style: inherit` on every
    element between that parent and the transformed descendant; and no
    `overflow`, `clip-path`, `opacity`, `filter` or `mix-blend-mode` on the
    context element (clip on an outer wrapper instead). Why: the property
    groups siblings into one vanishing point, `preserve-3d` makes z-position
    decide paint order instead of `z-index`, the context is not inherited
    through trigger wrappers (rule 7), and any of those five properties
    silently flattens it.
    [src: css-for-js/08-animations/13-3d-transforms#applying-perspective]
    [src: css-for-js/08-animations/14-3d-rendering-contexts]
    [src: css-for-js/08-animations/15-gotchas#applying-perspective-to-descendants]
    [src: css-for-js/08-animations/15-gotchas#scrollburglars-and-broken-rendering-contexts]
21. Stay with CSS transitions/keyframes for small UI motion; add a library
    only for what CSS cannot do: layout/FLIP animations and cross-component
    morphs (Motion), spring physics with real interruption handling (React
    Spring, Motion), or timeline orchestration (GSAP). Why: CSS animations
    run off the main thread for free, whereas Motion costs ~44 kB and React
    Spring ~19 kB, and most other libraries only re-package what CSS already
    does. [src: css-for-js/08-animations/16-ecosystem-world-tour#other-libraries]
    [src: css-for-js/08-animations/16-ecosystem-world-tour#motion]
    [src: css-for-js/08-animations/16-ecosystem-world-tour#react-spring]

## Patterns

```css
/* 1. Button perched on a dialog's top edge */
.dialog { position: relative; }
.dialog .close { position: absolute; top: 0; right: 0; transform: translateY(-100%); }

/* 7 + 17. Doom-flicker-safe hover lift */
.card-link:hover .card, .card-link:focus .card { transform: translateY(-8px); }
.card { transition: transform 250ms; will-change: transform; }
```

```css
/* 6. Asymmetric enter/exit */
.thumb { transition: transform 600ms; }
.link:hover .thumb { transform: scale(1.1); transition: transform 200ms; }

/* 8. Hover-menu debounce */
.menu { opacity: 0; transition: opacity 400ms; transition-delay: 300ms; }
.nav:hover .menu { opacity: 1; transition: opacity 100ms; transition-delay: 0ms; }
```

```css
/* 10 + 14. Reusable delayed slide-in */
@keyframes slide-in { from { transform: translateY(calc(100% + var(--gap))); } to { transform: none; } }
.help { --gap: 32px; animation: slide-in 500ms ease-out backwards; animation-delay: 1000ms; }

/* 12. Breathe */
@keyframes grow { to { transform: scale(1.5); } }
.dot { animation: grow 2000ms ease-in-out infinite alternate; }
```

```css
/* 16. Underline that rises smoothly */
a::after { height: 2px; transform: scaleY(0); transform-origin: bottom; transition: transform 300ms; }
a:hover::after { transform: scaleY(1); }

/* 20. Tilt cards */
.outer { overflow: hidden; }
.grid { perspective: 500px; transform-style: preserve-3d; }
.card-link { transform-style: inherit; }
.card-link:hover .card { transform: rotateX(-35deg); }
```

## Gotchas

- Transforms do nothing on inline elements in Flow layout; make the element
  `inline-block` or lay it out with Flexbox/Grid.
  [src: css-for-js/08-animations/01-transforms#inline-elements]
  [src: wham/animation-primer/02-transform-functions#skew] [src: video:580893250@1:16]
- `scale()` warps text and children with the box; when content must not
  distort, scale a wrapper and inverse-scale the child (what Motion does).
  [src: css-for-js/08-animations/01-transforms#scale]
- A hover lift via transform grows the box visually but not in layout, so a
  focus outline on the parent stays put and the hit area is unchanged.
  [src: video:580324177@3:34]
- The timing function applies to each keyframe step, not once across the
  animation; a 4-step spin with `ease` stalls at every 25%. The Web
  Animations API (`element.animate`) is the way to ease the whole thing.
  [src: css-for-js/08-animations/03-keyframe-animations#multi-step-animations]
  [src: css-for-js/08-animations/16-ecosystem-world-tour#the-web-animations-api]
- Keyframe styles beat inline styles: with `forwards`/`both`, a slider that
  sets `element.style.opacity` has no visible effect, shown crossed out in
  DevTools. [src: wham/animation-primer/01.01-fill-modes#tradeoffs]
- Only Firefox honours `!important` over keyframe declarations as the spec
  describes; do not rely on it. [src: css-for-js/08-animations/04-fill-modes]
- A keyframe that sets `transform` overrides any `transform` on the element,
  so an offset that must coexist with it (an overshoot "overfill" on a
  drawer) has to use negative margin instead. [src: video:594295450@8:22]
- WAAPI defaults to `linear` easing and names the option `easing`, not
  `animationTimingFunction`. [src: css-for-js/08-animations/16-ecosystem-world-tour#the-web-animations-api]
- `perspective` in `cm`/`in` is meaningless: `1cm` is always 38px, so pick
  pixels by eye. [src: css-for-js/08-animations/13-3d-transforms#isometric-vs-perspective]
- Chrome may grow a scrollbar when a 3D-rotated card overflows; clipping on
  the context element breaks 3D, so clip on an outer wrapper.
  [src: css-for-js/08-animations/15-gotchas#scrollburglars-and-broken-rendering-contexts]
- Layout-property animations are not forbidden: an absolutely positioned box
  changing height has no siblings to shift, and text that must reflow cannot
  be scaled anyway. Test rather than go "transforms or bust".
  [src: css-for-js/08-animations/08-animation-performance#the-pixel-pipeline]
  [src: wham/01-particles/04.02-transform-benefits#smoother-motion]
- Hover animations also fire on tap on touch devices; gate them with
  `@media (hover: hover) and (prefers-reduced-motion: no-preference)`.
  [src: video:594243367@12:55]
- Duplicating link text for a slide-up effect must `aria-hidden` the copy
  or screen readers announce it twice.
  [src: css-for-js/08-animations/18-workshop-solution#exercise-2-navigation-link-flip-up]

## Exercises worth redoing

- Dialog close button with `translateY(-100%)`. [src: css-for-js/08-animations/01-transforms#dialog-layout]
- Translated cards and photo zoom (no doom flicker, overflow clip).
  [src: css-for-js/08-animations/02-transitions#translated-cards]
  [src: css-for-js/08-animations/02-transitions#photo-zoom]
- Pop-up help circle (delay + `backwards` + variable in keyframe) and
  waving hand (`inline-block`, `alternate`, origin).
  [src: css-for-js/08-animations/07-exercises#pop-up-help-circle]
  [src: css-for-js/08-animations/07-exercises#waving-hand]
- Sole&Ankle workshop: sneaker zoom (+ brightness filter stretch goal), nav
  link flip-up, orchestrated drawer (backdrop fade, slide with overshoot,
  delayed content fade); each has an open stretch goal.
  [src: css-for-js/08-animations/17-workshop] [src: video:594242920@1:16]
  [src: css-for-js/08-animations/18-workshop-solution#exercise-3-modal-enter-animation]
- Transforms vs top/left A/B demo on your worst device, then profile the
  rocketship with and without cleanup.
  [src: wham/01-particles/04.02-transform-benefits]
  [src: wham/01-particles/08-evaluating-performance#getting-hands-on-practice]

## Sources

- kb/courses/css-for-js/08-animations/00-introduction.md through 08-animation-performance.md
- kb/courses/css-for-js/08-animations/13-3d-transforms.md, 14-3d-rendering-contexts.md, 15-gotchas.md, 16-ecosystem-world-tour.md, 17-workshop.md, 18-workshop-solution.md
- kb/courses/wham/animation-primer/01-keyframe-animations.md, 01.01-fill-modes.md, 02-transform-functions.md, 02.01-transform-origin.md, 02.02-standalone-functions.md
- kb/courses/wham/01-particles/04.02-transform-benefits.md, 08-evaluating-performance.md, 08.01-object-pooling.md
- kb/extras/css-for-js/treasure-trove/009-framer-motion.md (context only)
- kb/videos/580324693.md, 580324177.md, 580398586.md, 580323852.md, 580893403.md, 580893250.md, 594243367.md, 594242920.md, 594242338.md, 594295450.md, 1079442618.md
