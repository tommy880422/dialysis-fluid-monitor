# Motion (Framer Motion) layout animations reference (jwc-animation)

Rules anim-motion-1..4. Source: joy-of-react bonus module 07 (mirrored as
WHAM "Motion and React"; citations point at the Joy of React copy, WHAM
only where it diverges). Library renamed from Framer Motion to Motion in
late 2024; import from `motion/react`, API unchanged.
[src: joy-of-react/07-framer-motion/01-framer-motion]

## Why a library

CSS transitions interpolate numbers; they cannot animate a layout-mode
change (`justify-content`, `position` + `inset`) or a DOM change (element
moves to another parent, list reorder). Motion measures boxes before and
after a render and tweens the delta with `translate` + `scale` ("layout
projection", a FLIP successor). The element is treated as a texture.
[src: joy-of-react/07-framer-motion/01-framer-motion]
[src: joy-of-react/07-framer-motion/03-layout-animations]

## The flow (anim-motion-1)

1. `import { motion } from 'motion/react'`; swap `<div>` for `<motion.div>`
   (`styled(motion.button)` or `as={motion.button}` with styled-components).
2. `transition={SPRING}`: keep `type: 'spring'`, tune `stiffness` (speed)
   and `damping` (high damping + high stiffness = quick, no overshoot;
   damping 0 bounces forever); `restDelta: 0.01` if a custom spring snaps
   at the end; use a parameter chooser rather than guessing.
3. `initial={false}` for anything reflecting persisted state (`animate`
   plays *to* its value on mount).
4. `animate={{ ... }}` for explicit values, or `layout` to let CSS drive.
5. Delete the CSS `transition` for migrated properties (otherwise every JS
   frame is re-transitioned: laggy double animation).

[src: joy-of-react/07-framer-motion/02-framer-motion-basics] [src: video:842206820@6:24]
[src: video:842257467@1:46] [src: video:842257467@0:49] [src: video:842313165@5:38]

- Different springs per direction (quick exit, lethargic entrance): compute
  `transition` from state. [src: joy-of-react/07-framer-motion/02.01-basics-exercises#springy-toasty]
- Stagger via physics (`damping: 40 + i * 5`), not `delay: i * 0.1`: delays
  leave coins stuck mid-air on a quick second click.
  [src: joy-of-react/07-framer-motion/04.02-shared-layout-exercises#coin-sorter]
- The element making the big journey gets a slower spring than the ones
  shuffling a few pixels. [src: joy-of-react/07-framer-motion/04.03-reading-list]
- WHAM 2026 note: for a one-shot CSS transition like Toasty, `linear()`
  would now do; Motion is for interruptible, state-driven motion.
  [src: wham/motion-and-react/02.01-basics-exercises#toasty]
- Catalog QA: a Motion 14 motion value can drive a CSS variable
  (`style={{ '--p': mv }}`) and the position stays in CSS
  (`translateX(calc(var(--p) * (100cqi - var(--ball))))`, track as a size
  container). `animate()` on that value is not gated by `MotionConfig`;
  pass `{ duration: 0 }` from `useReducedMotion()` (accessibility.md).

```jsx
const SPRING = { type: 'spring', stiffness: 300, damping: 40, restDelta: 0.01 };
<motion.div initial={false} transition={SPRING} animate={{ y: open ? 0 : 60 }} />
```

## `layout` (anim-motion-2)

- Use `layout` for alignment/layout changes (`justify-content: flex-end`
  toggle, grid placement, `position` swap); a hard-coded `x: '100%'` breaks
  when the track resizes. [src: joy-of-react/07-framer-motion/03.01-layout-exercises#toggle-revisited]
- Values: `layout="position"` translates only, `"size"` scales only, `true`
  both. [src: joy-of-react/07-framer-motion/03-layout-animations]
- Text inside a scaling parent stretches: nest `<motion.p layout="position">`
  (the inverse scale you see in DevTools is the fix, not a bug).
  [src: joy-of-react/07-framer-motion/06-troubleshooting#stretchedwarped-text]
- Text "slides in from the side": the `<p>` spans the container; shrink-wrap
  it (`width: fit-content` or a centring flex parent).
  [src: joy-of-react/07-framer-motion/06-troubleshooting#text-snapping-on-start]
- Children "dance": transitions are not inherited; put the same `SPRING`
  constant on every nested motion element.
  [src: joy-of-react/07-framer-motion/06-troubleshooting#jiggling-elements]
- Siblings snap: anything that must move alongside is a motion element too
  (`layout="position"` on the delete button next to a `layoutId` image).
  [src: joy-of-react/07-framer-motion/04.03-reading-list]
- Drive layout from state as plain CSS (inline style, class) and let
  `layout` observe; a non-motion parent whose height changes still animates
  motion children. [src: joy-of-react/07-framer-motion/03.01-layout-exercises#flex-demo]

```jsx
<motion.div layout transition={SPRING} className={big ? 'box big' : 'box'}>
  <motion.p layout="position" transition={SPRING}>Label</motion.p>
</motion.div>
```

## `layoutId` and `LayoutGroup` (anim-motion-3)

- `layoutId` makes several mounting/unmounting nodes play one element.
  Build it from `React.useId()` + item id; `0` is falsy (no id), bare
  numbers and fixed strings collide across instances.
  [src: joy-of-react/07-framer-motion/04-layout-id]
  [src: joy-of-react/07-framer-motion/06-troubleshooting#invalid-layout-ids]
- `key` must equal `layoutId` or items blink out mid-transition.
  [src: joy-of-react/07-framer-motion/06-troubleshooting#disappearing-elements]
- Several shared elements moving in one render: wrap the return in
  `<LayoutGroup>` so they are measured together (otherwise they bunch up).
  [src: joy-of-react/07-framer-motion/06-troubleshooting#teleporting-elements]
- `border-radius` (and a single `box-shadow`) go in `initial={{
  borderRadius: 8 }}` so Motion counter-animates them; scale otherwise
  turns corners into ovals. [src: joy-of-react/07-framer-motion/06-troubleshooting#twitchy-corners]
- Sliding hover backdrop: lower the hovered item's `z-index` so the
  backdrop steps behind siblings' text. [src: joy-of-react/07-framer-motion/04-layout-id]
- Data model first: fungible (counts + `range(start, end)` so ids stay
  consistent across containers) vs non-fungible (objects with
  `crypto.randomUUID()` ids and a status). On transfer `filter` the item out
  then `unshift`/`push` so it lands at the start/end of its new group.
  [src: joy-of-react/07-framer-motion/04.01-layout-groups#two-different-approaches-fungible-and-non-fungible]
  [src: joy-of-react/07-framer-motion/04.02-shared-layout-exercises#finishing-our-non-fungible-widgetprocessor]
- `layoutId` implies `layout`. A shared id between two components (grid
  and list) may skip `useId` when the pair never renders twice; otherwise
  lift `useId` to the parent. [src: video:843541425@3:32]
  [src: joy-of-react/07-framer-motion/04.03-reading-list]

```jsx
const id = React.useId();
<LayoutGroup>
  {items.map((it) => <motion.div key={`${id}-${it.id}`} layoutId={`${id}-${it.id}`} initial={{ borderRadius: 8 }} />)}
</LayoutGroup>
```

## Config, accessibility, choice (anim-motion-4)

- `<MotionConfig reducedMotion="user">` at the root; Motion ignores the OS
  setting by default. Elements then teleport; the UI must still read
  clearly. `useReducedMotion()` when an alternative (opacity) animation is
  wanted. [src: joy-of-react/07-framer-motion/05-accessibility]
  [src: joy-of-react/07-framer-motion/05-accessibility#going-deeper]
  Catalog QA: `useReducedMotion()` is already true on the first client
  render but the server cannot know it, so text or classes rendered from it
  throw React hydration error #418 (only under reduce); defer that markup
  until after mount (effect + mounted flag; jwc-react-patterns react-ssr-2).
- Next.js App Router: `MotionConfig` in a tiny `'use client'`
  `RespectMotionPreferences` wrapper used from the server `layout.js`; a
  client root layout bloats the bundle and loses the Metadata API (the
  error text changed in 2026, same fix).
  [src: joy-of-react/07-framer-motion/05.01-disabling-in-next-js]
- Motion for complex, interruptible interactions; View Transitions for
  simple and cross-document cases (they teleport on interrupt); React
  Spring for spring-driven numbers, `clamp`, `useTrail`; lazy-load Motion
  (~30-44 kB) when used in few places.
  [src: wham/motion-and-react/01-intro] [src: wham/02-svg/11.03-react-spring#in-conclusion]
  [src: wham/02-svg/11.02-motion-react#additional-features]

## Troubleshooting table

| Symptom | Cause | Rule |
| --- | --- | --- |
| nothing animates | missing flow step; inline element (`span`, `a`) needs `display: block`; hot reload broke it (reload) | anim-motion-1 |
| unrelated DOM change triggers a layout animation | scope with `layoutRoot` | anim-motion-2 |
| stretched text | nest `layout="position"` | anim-motion-2 |
| text slides in from the side | shrink-wrap the block | anim-motion-2 |
| child jiggles | copy the transition | anim-motion-2 |
| elements blink out | `key` differs from `layoutId` | anim-motion-3 |
| elements teleport/bunch | add `LayoutGroup` | anim-motion-3 |
| twitchy corners | radius in `initial` | anim-motion-3 |
| flies to an unrelated element | colliding `layoutId` | anim-motion-3 |

[src: joy-of-react/07-framer-motion/06-troubleshooting#other-issues]
