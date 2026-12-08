# Motion accessibility reference (jwc-animation)

Rules anim-a11y-1..3. Sources: css-for-js module 8 lesson 12, WHAM
particles 11 and 11.01, Motion accessibility lesson, plus the per-area
reduced-motion notes scattered through WHAM.

## The contract, per layer

| Layer | Do this | Citation |
| --- | --- | --- |
| CSS | Put `transition`/`animation` inside `@media (prefers-reduced-motion: no-preference)`. The base rule is the motionless state. | [src: css-for-js/08-animations/12-accessibility#accessing-in-css] |
| Vanilla JS | `matchMedia('(prefers-reduced-motion: no-preference)').matches`; check on *every* trigger (or listen for `change`); return before creating DOM nodes. | [src: wham/01-particles/11-motion-accessibility#motion-free-by-default] [src: wham/01-particles/11.01-accessibility-exercises#shimmer-revisited] |
| Motion `animate()` | Read the query and pass `{ duration: 0 }` (a separate options object when the normal options are a spring), do not skip the call. | [src: wham/02-svg/04.01-motion] [src: video:1102649125@4:48] |
| Motion in React | `<MotionConfig reducedMotion="user">` at the root (Next.js: tiny `'use client'` wrapper used from the server layout); `useReducedMotion()` only when an *alternative* animation is wanted. | [src: joy-of-react/07-framer-motion/05-accessibility] [src: joy-of-react/07-framer-motion/05.01-disabling-in-next-js] |
| View Transitions | If the default cross-fade is motion-free, keep it and gate only the custom slide keyframes; if the default moves things (list reorder), skip `startViewTransition` entirely. | [src: wham/03-advanced-interactions/07.01-vt-syntax#motion-preferences] [src: video:1160865933@7:19] |
| Scroll-driven | Change only `animation-name` inside the media query (the shorthand would reset `animation-timeline`); parallax is always gated. | [src: wham/03-advanced-interactions/05.02-animation-timeline-exercises#shapes-entering-on-scroll] [src: wham/03-advanced-interactions/05.05-parallax#implementation] |
| Canvas | Check at the top of `draw()`, return early and paint a static frame; the loop simply never reschedules. | [src: wham/04-canvas/02.01-canvas-animation-exercises#dvd-logo] |

Why `no-preference` and not `reduce`: an unknown media query is ignored in
CSS and `matchMedia` returns `false` for it, so testing the positive
feature lands the unknown case on "no motion".
[src: wham/01-particles/11.01-accessibility-exercises#shimmer-revisited]

- Catalog QA: `MotionConfig reducedMotion="user"` does not cover `animate()`
  on a motion value or `useSpring` values; pass `{ duration: 0 }` from
  `useReducedMotion()` to the former and skip the pointer listener under
  reduce for the latter.
- Catalog QA: `useReducedMotion()` is true on the first client render while
  the server cannot know it, so markup rendered from it throws hydration
  error #418 only under reduce; defer it until after mount (effect + mounted
  flag; jwc-react-patterns react-ssr-2).
- Catalog QA: `useReducedMotion()` and `MotionConfig reducedMotion="user"` log a
  dev-only console notice "You have Reduced Motion enabled on your device"
  whenever the OS reduce setting is on. It is absent from production builds
  and expected, not a bug; do not remove the check to silence it.

## What to disable, what to keep (anim-a11y-2)

- Disable: slides, translations, springs, parallax, scroll-linked travel,
  sequenced fades that read as movement ("casino lights"), zooms, View
  Transition slides. Keep: colour changes, plain opacity fades, instant
  state flips. Offer a fade as the fallback (help circle fades in by
  default, slides only under `no-preference`; magic wand sets the disperse
  duration to `0ms` and spawns fewer particles).
  [src: wham/01-particles/11-motion-accessibility#what-should-be-disabled]
  [src: css-for-js/08-animations/12-accessibility#solution]
  [src: wham/01-particles/11.01-accessibility-exercises#magic-wand-revisited]
- Conflict resolved: css-for-js allowed a few-pixel hover nudge to stay;
  WHAM (newer) says anything that appears to move goes. Follow WHAM; treat a
  nudge as a deliberate exception you can justify.
  [src: css-for-js/08-animations/12-accessibility#motion-vs-animation]
- Catalog QA: keep a plain `opacity` transition outside the
  `no-preference` block (hide with `opacity: 0` + `inert`) and gate every
  transform and keyframe inside it, so the fallback is a fade with no
  movement. Hover growth under reduce keeps only the colour change; the
  transform or `inset` end state lives inside `no-preference`, not as an
  instant jump.
- `0ms` is fine; `0.01ms` was a workaround for old browsers. A `0ms`
  animation paints only its final frame, a legitimate "teleport".
  [src: video:1080945709@3:18]
- Never ship `* { animation-duration: 0.01ms !important; transition-duration:
  0.01ms !important }`: it does nothing in browsers without the query, can
  backfire with JS spring libraries and kills harmless fades.
  [src: css-for-js/08-animations/12-accessibility#opting-out-of-animations]
- Photosensitivity: no fast infinite loops (blink keyframes get long
  durations with baked pauses), no per-frame `random()` in draw loops, no
  effect that can strobe above ~3 Hz (measuring the element you move can
  do this). [src: video:1100864198@1:35]
  [src: wham/04-canvas/02.01-canvas-animation-exercises#circle-grid-spotlight]
  [src: wham/03-advanced-interactions/01-cursor-interactions#dont-change-what-you-measure]

## Keyboard, touch, screen readers (anim-a11y-3)

- Hover transitions belong on links, buttons and fields; a hover effect on
  a logo grid promises a click that never comes. Hover does not exist for
  touch or keyboard users. [src: wham/animation-design/02-hover-transitions]
- Gate hover-only motion with `@media (hover: hover) and
  (prefers-reduced-motion: no-preference)`; touch devices fire hover on tap.
  [src: video:594243367@12:55]
- Pointer-distance reveals: `:focus-visible` (and `@media not (pointer:
  fine)`) must show the final state; route the dynamic values through
  custom properties so the focus rule wins over the inline style.
  [src: wham/03-advanced-interactions/01.01-cursor-exercises#solution]
- Motion-only hover handlers on a non-interactive `<li>` need `onFocus` on
  its button and `onBlur` on the wrapper.
  [src: joy-of-react/07-framer-motion/04.03-reading-list]
- Decorative particles: `aria-hidden="true"`, `pointer-events: none`,
  `user-select: none` on the container (an `opacity: 0` particle still
  triggers the parent's hover). [src: wham/01-particles/01.01-cleanup#particle-cleanup]
- Text duplicated for a slide-up link effect: `aria-hidden` on the copy.
  [src: css-for-js/08-animations/18-workshop-solution#exercise-2-navigation-link-flip-up]
- Hidden menus: `tabIndex={-1}` while invisible, `pointer-events: none`
  on the wrapper, close on Escape and when tabbing past the ends,
  `draggable={false}` on clickable images; `ev.detail === 0` tells a
  keyboard activation from a pointer one.
  [src: wham/animation-challenges/07-pinterest#solution]
- An animation is never the only explanation; keep static content that
  says the same thing (Stripe swaps in a diagram).
  [src: wham/animation-design/01-categories#2-informative-animations]
- Canvas content is invisible to assistive tech: `aria-hidden` plus a
  visually hidden description, no meaningful text in the canvas.
  [src: wham/04-canvas/03-canvas-vs-svg#accessibility]

## Testing and user control

- DevTools > Rendering > "Emulate CSS prefers-reduced-motion"; it only
  applies while DevTools is open, and in a Motion sandbox reload the frame
  after toggling. [src: wham/01-particles/11-motion-accessibility#testing-prefers-reduced-motion]
  [src: joy-of-react/07-framer-motion/05-accessibility#emulating-prefers-reduced-motion]
- When motion is the core of a page, add an in-app toggle so users can opt
  back in without changing the OS setting.
  [src: wham/01-particles/11-motion-accessibility#giving-users-control]

## Idioms

```css
.card { transform: scale(1); }
.card:hover { transform: scale(1.02); }
@media (prefers-reduced-motion: no-preference) {
  .card { transition: transform 200ms; }
}
```

```js
const motionOK = () => matchMedia('(prefers-reduced-motion: no-preference)').matches;
btn.addEventListener('click', () => { if (!motionOK()) return; spawnParticles(); });
animate(path, { d: `path("${d}")` }, motionOK() ? { type: 'spring', stiffness: 300, damping: 15 } : { duration: 0 });
```
