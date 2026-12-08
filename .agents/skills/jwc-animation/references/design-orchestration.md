# Animation design and orchestration reference (jwc-animation)

Rules anim-design-1..5. Sources: css-for-js module 8 lessons 09-11; WHAM
Animation Design 00-06; WHAM particles 12 (juice).

## Purpose (anim-design-1)

- Four categories: tangible (things feel physical), informative (show,
  don't tell), attention-focusing (feedback, nudges), joyful (delight). An
  animation that fits none is a candidate for removal. css-for-js's five
  (transitions, supplements, feedback, demonstrations, decorations) map onto
  them; use the four as vocabulary.
  [src: wham/animation-design/01-categories#making-use-of-animation-categories]
  [src: css-for-js/08-animations/09-animation-design#types-of-animation]
- The biggest mistake is no intent: write one or two animation concepts
  derived from the design (Linear: "interactive things get lighter") and
  reference them everywhere with *different* code, never one shared
  component. [src: wham/animation-design/01.01-biggest-mistake]
- Attention-grabbing motion sparingly and as feedback to a user action
  (head-shake on invalid submit), not ambient bouncing.
  [src: wham/animation-design/01-categories#3-attention-focusing-animations]
- No stock effects (particles.js, npm confetti) unless the design language
  is built around them; procedural, randomised, input-responsive effects
  beat sprites and videos. [src: wham/01-particles/12-juice#avoiding-generic-effects]
  [src: wham/animation-design/06-conclusion]

## Durations and actions (anim-design-2)

| Situation | Enter | Exit |
| --- | --- | --- |
| Blocking UI (modal, drawer) | ~500 ms `ease-out` | ~250 ms `ease-in` |
| Non-blocking feedback (button, tooltip) | fast, eager | slow, quiet |
| Press | ~50 ms | |

[src: css-for-js/08-animations/09-animation-design#animation-duration]
[src: css-for-js/08-animations/10-action-driven-animation] [src: video:582281795@2:34]

- CSS is state-driven, good motion is action-driven: entering vs leaving,
  confirm vs cancel, press vs release each get their own timing. CSS fakes
  it by overriding `transition` per state; JS events give true actions.
  [src: wham/animation-design/03.03-action-driven-animations]
- Shared destination states: set `data-action="open|cancel|confirm"` from
  JS and style per action; in React track the last event (`hovering`,
  `depressed`, `released`, `exited`).
  [src: wham/animation-design/03.03-action-driven-animations#implementation]
- Reset transient actions after the exit with a `setTimeout` slightly
  longer than the duration, guarded against interrupts (clear it, or
  re-check the attribute). [src: wham/animation-design/03.03-action-driven-animations#resetting-actions]
- Catalog QA: use the standalone `rotate`/`translate` properties so only
  the cancel rule transitions `rotate`; removing `data-action` after the
  exit then resets instantly. Guard the cleanup timeout with
  `dataset.action === action`. Park the hidden dialog far enough off-screen
  (`translate: 0 calc(100% + 2rem)`) that its shadow is hidden too.
- `:hover` and `:active` have equal specificity; the press style wins only
  by source order. [src: video:582281795@6:16]
- Durations over 500 ms are fine for steep ease-outs and springs when the
  perceived speed is fast (see easing-springs.md).

```css
.dialog { transform: translateY(100%); }
.dialog[data-action="open"]   { transform: none; transition: transform 300ms; }
.dialog[data-action="cancel"] { opacity: 0; filter: blur(10px); transition: 500ms; }
```

## Orchestration (anim-design-3)

- Stagger container and content with `transition-delay` at 30-70% of the
  duration; 100% feels like two animations or a bug. Reverse the order and
  halve timings on exit; keep the total under ~500 ms.
  [src: wham/animation-design/03.05-staggered-animations#implementation]
  [src: css-for-js/08-animations/11-orchestration#implementing-orchestration]
- Delays over `transitionend` (which cannot overlap parts); arbitrary
  timeouts are legitimate tuning tools (the bomb example).
  [src: wham/animation-design/03.04-nested-transforms#the-bomb-svg]
- Keep orchestration out of JSX: a `getTransitionStyles(isOpen)` helper
  returns per-element style objects.
  [src: css-for-js/08-animations/11-orchestration#implementing-orchestration]
- Keyframe staggers survive conditional rendering but lose the exit once
  the node is gone (View Transitions fix this).
  [src: wham/animation-design/03.05-staggered-animations#alternative-implementation-for-js-frameworks]

```css
.dropdown.is-open { opacity: 1; transition: opacity 250ms; }
.dropdown.is-open .content { opacity: 1; transition: opacity 250ms 125ms; }
.dropdown { opacity: 0; transition: opacity 150ms 75ms; }
.dropdown .content { opacity: 0; transition: opacity 150ms; }
```

## Tangible tricks (anim-design-4)

- Boop: on `mouseenter` add a class, remove it after ~150 ms, transition
  the transform with a stiff spring `linear()` (stiffness 250+); small
  magnitude; skip under reduced motion. Hover-bound keyframes snap back
  when the cursor leaves early; the timeout plus spring runs to completion.
  [src: wham/animation-design/02.02-boop#using-timeouts-and-springs]
- Squash and stretch at 25-50%: arrows thin as they lengthen, a ball
  flattens with `transform-origin: center bottom`; 16 px icons need more
  exaggeration. [src: wham/animation-design/03.01-squash-and-stretch#dynamic-arrows]
- Nested transforms: rotate parent and child separately, each with its own
  origin at the joint and its own spring; delay the child ~100 ms so it
  follows instead of leads. [src: wham/animation-design/03.04-nested-transforms#transform-origins]
  [src: wham/animation-design/03.04-nested-transforms#different-transition-settings]
- Button growth: scale an absolutely positioned `::before` carrying the
  border, or `width/height: calc(100% + 10px)` + `inset: -5px` for
  symmetrical growth; with a background add `z-index: -1` on it and
  `isolation: isolate` on the button. Unequal `scale(x, y)` turns corners
  into ovals. [src: wham/animation-design/02.01-button-scaling-trick#symmetrical-growth]
  [src: wham/animation-design/02.01-button-scaling-trick#avoiding-issues-with-backgrounds]
- Hover asymmetry: base = exit (slower), `:hover` = enter (fast or springy);
  if lingering exits confuse (several yellow underlines) give the colour a
  short exit transition. [src: wham/animation-design/03.02-asymmetrical-animations]
- `d: path()` transitions fail in Safari; use Motion for path morphs.
  [src: wham/animation-design/03.01-squash-and-stretch#implementing-stretchy-arrows]

```js
el.addEventListener('mouseenter', () => {
  if (!matchMedia('(prefers-reduced-motion: no-preference)').matches) return;
  el.classList.add('is-booped');
  setTimeout(() => el.classList.remove('is-booped'), 150);
});
```

## Personalisation and sound (anim-design-5)

- Show the full flourish on the first visit (visit counter in
  localStorage or on the user record) and skip the artificial wait after;
  localStorage counters are per device, purgeable, and raise GDPR questions.
  [src: wham/animation-design/03.06-personalized-animations#implementation]
- Sound: < 1 s, never looped, start at 25% volume (must sit under a
  YouTube video), only on user actions, always a mute control, first play
  synchronously inside a `click`/`keydown`/`input` handler (autoplay
  policy); cross-origin iframes may block it.
  [src: wham/animation-design/04-sound#tangible-animations-for-the-ears]
  [src: wham/animation-design/04.03-sound-design-tips#things-to-note]
  [src: wham/animation-design/04.02-using-sounds#playing-audio-on-the-web]
- Create `Audio`/`Howl` at module scope so it preloads; Howler or
  `use-sound` for overlapping plays and sprites; 3-5 variations plus
  separate press/release sounds in one MP3 sprite, random pick, `rate()`
  nudges for pitch. [src: wham/animation-design/04.02-using-sounds#using-howlerjs]
  [src: wham/animation-design/04.03-sound-design-tips#multiple-samples]
- Sources: freesound.org (check licence), Splice, your own recordings.
  [src: wham/animation-design/04.01-finding-sounds#free-sound-sources]

## Figma swoops

Pen-tool zigzag, Cmd-click points to curve them, close and fill with the
page colour, frame to clip with the stroke "outside", duplicate the path
with a thick background-coloured stroke for a gap, "Copy as SVG"; oversize
full-width swoops (~6000 px) and crop rather than stretch. Figma layer
order is the inverse of SVG paint order.
[src: wham/animation-design/05-figma] [src: video:1117852676@7:13]
