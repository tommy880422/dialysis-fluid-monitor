---
topic: animation-design-and-accessibility
title: "Designing animations: purpose, hover and boops, asymmetry, actions, stagger, sound, motion accessibility"
courses: [css-for-js, wham]
lessons:
  - css-for-js/08-animations/09-animation-design
  - css-for-js/08-animations/10-action-driven-animation
  - css-for-js/08-animations/11-orchestration
  - css-for-js/08-animations/12-accessibility
  - wham/animation-design/00-introduction
  - wham/animation-design/01-categories
  - wham/animation-design/01.01-biggest-mistake
  - wham/animation-design/02-hover-transitions
  - wham/animation-design/02.01-button-scaling-trick
  - wham/animation-design/02.02-boop
  - wham/animation-design/03-design-tricks
  - wham/animation-design/03.01-squash-and-stretch
  - wham/animation-design/03.02-asymmetrical-animations
  - wham/animation-design/03.03-action-driven-animations
  - wham/animation-design/03.04-nested-transforms
  - wham/animation-design/03.05-staggered-animations
  - wham/animation-design/03.06-personalized-animations
  - wham/animation-design/04-sound
  - wham/animation-design/04.01-finding-sounds
  - wham/animation-design/04.02-using-sounds
  - wham/animation-design/04.03-sound-design-tips
  - wham/animation-design/05-figma
  - wham/animation-design/06-conclusion
  - wham/01-particles/11-motion-accessibility
  - wham/01-particles/11.01-accessibility-exercises
videos: [582281795, 582557016, 1118235881, 1115573582, 1116398457, 1118416195, 1116785368, 1117852676, 1077402374, 1080945709]
related: [css-transforms-transitions-and-performance, easing-and-springs, layout-animations-with-motion, scrolling-focus-and-ux-details]
skill: jwc-animation
status: draft
---

# Designing animations: purpose, hover and boops, asymmetry, actions, stagger, sound, motion accessibility

## Mental model

- Animation is a solution to a *specific* problem, "salt, not the whole
  recipe". Four categories (WHAM): **tangible** (things feel physical),
  **informative** (show, don't tell), **attention-focusing** (feedback,
  nudges) and **joyful** (delight, memorability). They overlap; an
  animation that fits none is a candidate for removal. Rachel Nabors'
  five (transitions, supplements, feedback, demonstrations, decorations)
  are an equally valid alternative taxonomy used in the CSS course.
  [src: wham/animation-design/01-categories#making-use-of-animation-categories]
  [src: css-for-js/08-animations/09-animation-design#types-of-animation]
  [src: video:1118235881@2:24]
- The most common failure is *no intent*: a portfolio of unrelated
  effects. Good products derive one or two animation concepts from the
  design concept (Linear: "interactive things get lighter") and reference
  them everywhere with varied code, never one shared component.
  [src: wham/animation-design/01.01-biggest-mistake] [src: video:1115573582@1:53]
- CSS transitions are *state*-driven (`:hover`, a class) but good motion
  is *action*-driven: entering vs leaving, confirming vs cancelling, press
  vs release each deserve their own duration and curve. CSS fakes this by
  overriding `transition` per state; JS events give true actions.
  [src: css-for-js/08-animations/10-action-driven-animation] [src: video:582281795@7:10]
  [src: wham/animation-design/03.03-action-driven-animations]
- Orchestration (delays, staggers, sequenced parts) is the "secret sauce"
  that separates OK from polished; the budget is still ~500 ms total. The
  WHAM "design tricks" (squash/stretch, asymmetry, actions, nested
  transforms, stagger, personalisation) are each one such epiphany.
  [src: css-for-js/08-animations/11-orchestration]
  [src: wham/animation-design/03.05-staggered-animations#implementation]
  [src: wham/animation-design/03-design-tricks]
- Not everyone experiences motion the same way (vestibular disorders,
  ADHD, epilepsy, TBI...). The OS "reduce motion" switch only changes a
  media query value; honouring it is the developer's job, and the safe
  default is *no motion unless the user is known to accept it*.
  [src: wham/01-particles/11-motion-accessibility#detecting-motion-preferences]
  [src: css-for-js/08-animations/12-accessibility#vestibular-disorders]
- Sound is a tangible animation for the ears: tiny, quiet, user-triggered
  clicks make UI feel real, but the web has a bad history with audio, so
  constraints are strict. [src: wham/animation-design/04-sound#tangible-animations-for-the-ears]
- Interactivity is the browser's extra medium. A pre-recorded sprite is a
  "dead fish"; procedural, parameter-randomised motion responds to the
  user and is never seen twice. [src: wham/animation-design/06-conclusion]

## Rules of thumb

### Purpose and cohesion

1. Before adding motion, name its category and the user problem it solves;
   if it fits none, cut it. *Why*: purposeless flourishes feel generic and
   annoy on the 70th viewing.
   [src: wham/animation-design/01-categories#making-use-of-animation-categories]
   [src: css-for-js/08-animations/09-animation-design#types-of-animation]
2. Write down one or two core animation concepts derived from the design
   (a few words describing the aesthetic), then apply them consistently
   with *different implementations*. Do not drop in stock effects
   (particles.js, npm confetti) unless the design language is built around
   them. *Why*: tangible animations only work when every element feels
   like it comes from the same world; a single reused component goes
   stale; stock effects read as "installed".
   [src: wham/animation-design/01.01-biggest-mistake] [src: video:1115573582@4:27]
   [src: wham/animation-design/00-introduction] [src: video:1118235881@1:37]
3. Never let an animation be the *only* explanation; keep static content
   that says the same thing. *Why*: reduced-motion users never see it
   (Stripe swaps in a diagram). [src: wham/animation-design/01-categories#2-informative-animations]
4. Use attention-grabbing motion sparingly and mostly as feedback to a
   user action (head-shake on invalid submit), not ambient bouncing.
   *Why*: humans cannot ignore motion; it taxes focus like old banner ads.
   [src: wham/animation-design/01-categories#3-attention-focusing-animations]

### Hover and tangible transitions

5. Put hover transitions only on interactive elements (links, buttons,
   fields); a hover effect on a logo grid promises a click that never
   comes. Exception: when the hover also *informs*. Remember hover does
   not exist for touch or keyboard users. *Why*: hover is a signal of
   interactivity. [src: wham/animation-design/02-hover-transitions]
6. To grow a button on hover, scale an absolutely positioned `::before`
   that carries the border, not the button itself; prefer `width/height:
   calc(100% + 10px)` with `inset: -5px` for symmetrical growth. If the
   pseudo-element gets a background, add `z-index: -1` on it and
   `isolation: isolate` on the button. *Why*: scaling text blurs or snaps
   it; `scale()` is ratio-based so wide buttons grow lopsidedly and corners
   distort; an absolute pseudo-element paints above the text.
   [src: wham/animation-design/02.01-button-scaling-trick#symmetrical-growth]
   [src: wham/animation-design/02.01-button-scaling-trick#avoiding-issues-with-backgrounds]
7. Build "boops" (nudge, wobble, settle) with JS: on `mouseenter` add a
   class, remove it after ~150 ms, and transition the transform with a
   stiff spring `linear()` (stiffness 250+). Keep the magnitude small and
   skip the whole thing under reduced motion. *Why*: hover-bound keyframes
   snap back when the cursor leaves early; the timeout plus spring runs to
   completion like wind chimes. [src: wham/animation-design/02.02-boop#using-timeouts-and-springs]
   [src: wham/animation-design/02.02-boop#accessibility]
   [src: wham/animation-design/03.04-nested-transforms#boops]
8. Make hover transitions asymmetrical: the base selector holds the *exit*
   transition (slower, `ease-in` or long default), the `:hover` block holds
   the *enter* transition (fast or springy). If a lingering exit confuses
   (several yellow underlines), swap the default colour to a neutral and
   give the colour a short exit transition. *Why*: eager in, relaxed out
   reads as personality; the eye has already left the element.
   [src: wham/animation-design/03.02-asymmetrical-animations] [src: video:1116398457@1:36]
   [src: video:1116398457@3:59]
9. Vary *spring parameters* between states: high damping on the way in,
   low damping on release gives a slingshot; use the Motion library when
   `linear()` interrupts look sped-up. *Why*: `linear()` is a baked curve
   and cannot adapt to a mid-flight reversal.
   [src: wham/animation-design/03.02-asymmetrical-animations#asymmetrical-spring-settings]
10. Apply squash and stretch subtly (25-50%): arrows get thinner as they
    lengthen, a bouncing ball flattens on contact with
    `transform-origin: center bottom`. *Why*: Disney's first principle
    sells mass; exaggerated values look cartoonish at UI scale, though
    16 px icons need more exaggeration to register.
    [src: wham/animation-design/03.01-squash-and-stretch#dynamic-arrows]
11. For compound shapes, rotate the parent and the child separately with
    their own `transform-origin` (pivot at the joint) and their own spring
    (child looser or stiffer, slightly longer or delayed). *Why*: compounded
    rotations and a pinned origin fake rope physics cheaply; delaying the
    child by ~100 ms makes it follow instead of lead.
    [src: wham/animation-design/03.04-nested-transforms#transform-origins]
    [src: wham/animation-design/03.04-nested-transforms#different-transition-settings]
    [src: wham/animation-design/03.04-nested-transforms#the-bomb-svg]

### Timing, actions and orchestration

12. Default to 200-500 ms. Blocking transitions (modal) enter ~500 ms
    `ease-out` and exit ~250 ms `ease-in`; non-blocking feedback (button)
    flips it: fast eager enter, slow quiet exit, and a near-instant
    (~50 ms) press. *Why*: users want dismissed things out of the way;
    a slow click animation finishes after the click is over.
    [src: css-for-js/08-animations/09-animation-design#animation-duration]
    [src: css-for-js/08-animations/10-action-driven-animation] [src: video:582281795@2:34]
13. When two actions share a destination state (confirm vs cancel both
    close), tag the element with `data-action="..."` from JS and style per
    action; in React track the last event (`hovering`, `depressed`,
    `released`, `exited`) in state. *Why*: CSS states cannot distinguish
    release from enter; the exit motion tells the user which button they
    hit. [src: wham/animation-design/03.03-action-driven-animations#implementation]
    [src: css-for-js/08-animations/10-action-driven-animation#solution]
    [src: video:582281795@7:10]
14. Reset transient actions once their exit transition ends: a
    `setTimeout` slightly longer than the duration removes `data-action`,
    guarded against interrupts (clear the timeout, or re-check the
    attribute before removing). *Why*: a persisted `cancel` rotation
    replays on the next open; a naive timeout can wipe a newer `open`.
    [src: wham/animation-design/03.03-action-driven-animations#resetting-actions]
    [src: video:1118416195@3:18] [src: video:1118416195@4:52]
15. Stagger a container and its content with `transition-delay` of 30-70%
    of the duration (not 100%), reverse the order and halve the timings
    on exit, and keep the whole sequence under ~500 ms. Prefer delays to
    `transitionend` for sequencing. *Why*: it avoids the mid-fade
    "text on text" chaos; a full-length wait feels like two animations or
    a bug; `transitionend` cannot overlap parts.
    [src: wham/animation-design/03.05-staggered-animations#implementation]
    [src: css-for-js/08-animations/11-orchestration#implementing-orchestration]
16. Keep orchestration ternaries out of the JSX by returning per-element
    style objects from a helper (`getTransitionStyles(isOpen)`). *Why*:
    three elements times four timing props hides the component's logic.
    [src: css-for-js/08-animations/11-orchestration#implementing-orchestration]
17. Personalise long flourishes: show the 4 s loader or cut-scene in full
    on the first visit (visit counter in localStorage, or on the user
    record when accounts exist) and skip the artificial wait afterwards.
    *Why*: charming once, infuriating ten times a day; the game-industry
    pattern keeps both. [src: wham/animation-design/03.06-personalized-animations#implementation]
    [src: css-for-js/08-animations/09-animation-design#animation-duration]

### Motion accessibility

18. Opt *in* to motion: declare `transition`/`animation` only inside
    `@media (prefers-reduced-motion: no-preference)`; in JS test
    `window.matchMedia('(prefers-reduced-motion: no-preference)').matches`
    and bail when false, re-checking on every trigger (or listen for
    `change`). *Why*: unsupported media queries are ignored in CSS and
    return `false` in JS, so the unknown case lands on the safe side; the
    user may toggle the setting mid-session and the check costs nothing.
    [src: css-for-js/08-animations/12-accessibility#accessing-in-css]
    [src: wham/01-particles/11-motion-accessibility#motion-free-by-default]
    [src: wham/01-particles/11.01-accessibility-exercises#shimmer-revisited]
    [src: video:1077402374@2:01] [src: video:582557016@1:16]
19. Disable anything that *appears* to move, including sequenced fades
    ("casino lights") and parallax; keep colour changes and plain fades,
    and offer a fade as the fallback (help circle fades in by default,
    slides only under `no-preference`; magic wand sets the disperse
    duration to 0 ms and spawns fewer particles). *Why*: perceived motion,
    not transform math, triggers symptoms; a fade still captures attention.
    [src: wham/01-particles/11-motion-accessibility#what-should-be-disabled]
    [src: css-for-js/08-animations/12-accessibility#motion-vs-animation]
    [src: css-for-js/08-animations/12-accessibility#solution] [src: video:582557016@3:49]
    [src: wham/01-particles/11.01-accessibility-exercises#magic-wand-revisited]
    [src: video:1080945709@2:25]
20. For JS-generated effects (particles, boops, canvas), return early
    *before* creating DOM nodes rather than hiding the result in CSS.
    *Why*: a motionless shimmer still appears, and the work is wasted.
    [src: video:1077402374@0:00] [src: wham/animation-design/02.02-boop#accessibility]
21. Do not ship the global `* { animation-duration: 0.01ms !important }`
    reset. *Why*: it fails on browsers without the query, can backfire
    with JS spring libraries, and removes harmless fades too.
    [src: css-for-js/08-animations/12-accessibility#opting-out-of-animations]
22. Test with DevTools "Emulate CSS prefers-reduced-motion" (stays active
    only while DevTools is open), and when motion is the core of a page,
    add an in-app override so users can opt back in. *Why*: the OS setting
    is global; some users want exceptions without digging into settings.
    [src: wham/01-particles/11-motion-accessibility#testing-prefers-reduced-motion]
    [src: wham/01-particles/11-motion-accessibility#giving-users-control]
    [src: css-for-js/08-animations/12-accessibility#motion-vs-animation]

### Sound

23. Sounds are short (< 1 s, never looped or ambient), quiet (start at 25%
    volume and check they sit under a YouTube video), triggered only by
    user actions, and always paired with a mute control. The first sound
    must play synchronously inside a `click`/`keydown`/`input` handler.
    Source them from freesound.org (check the licence), a paid library
    (Splice), or record your own. *Why*: browsers block autoplay until
    trust is earned; unexpected audio embarrasses users; free sounds are
    not always free to use commercially.
    [src: wham/animation-design/04-sound#tangible-animations-for-the-ears]
    [src: wham/animation-design/04.03-sound-design-tips#things-to-note]
    [src: wham/animation-design/04.02-using-sounds#playing-audio-on-the-web]
    [src: wham/animation-design/04.01-finding-sounds#free-sound-sources]
24. Create the `Audio`/`Howl` at module scope so the file preloads; use
    Howler (or `use-sound` in React) for overlapping plays and sprites;
    bundle 3-5 recorded variations plus separate press/release sounds in
    one MP3 sprite and pick one at random; nudge `rate()` for pitch
    variation or rising-pitch counters. *Why*: a handler-scoped `Audio`
    downloads on first click; one sample repeated sounds fake; many small
    files load slower than one sprite. [src: wham/animation-design/04.02-using-sounds#playing-audio-on-the-web]
    [src: wham/animation-design/04.02-using-sounds#using-howlerjs]
    [src: wham/animation-design/04.03-sound-design-tips#multiple-samples]
    [src: wham/animation-design/04.03-sound-design-tips#onoff-sounds]
    [src: wham/animation-design/04.03-sound-design-tips#playing-with-pitch]
    [src: video:1116785368@2:23]

### Making swoops and staying interactive

25. Draw decorative swoops in Figma: pen-tool zigzag, Cmd-click interior
    points to Bézier them, close the path and fill with the page colour,
    wrap in a frame to clip and set the stroke "outside", duplicate the
    front path with a thick background-coloured stroke for a gap, then
    "Copy as SVG". Oversize full-width swoops (min-width ~6000 px) and
    crop instead of stretching. *Why*: chaining Bézier curves by hand is
    painful; frames give the outside-stroke that SVG lacks.
    [src: wham/animation-design/05-figma] [src: video:1117852676@7:58]
    [src: video:1117852676@10:23] [src: video:1117852676@15:52]
26. Prefer procedural, randomised, input-responsive effects to canned
    sprites or videos. *Why*: the browser's extra capability is
    interaction; a fixed sprite is a video of a dead fish.
    [src: wham/animation-design/06-conclusion]

## Patterns

```css
/* 18. Motion is opt-in */
.card { transform: scale(1); }
.card:hover { transform: scale(1.02); }
@media (prefers-reduced-motion: no-preference) {
  .card { transition: transform 200ms; }
}
```

```js
// 18, 20. Re-check on every trigger, bail before doing work
function prefersReducedMotion() {
  return !window.matchMedia('(prefers-reduced-motion: no-preference)').matches;
}
btn.addEventListener('mouseenter', () => {
  if (prefersReducedMotion()) return;
  spawnEffect();
});
```

```css
/* 8, 12. Asymmetrical hover: base = exit, :hover = enter */
.navlink::before { transform: scaleY(0); transition: transform 400ms var(--ease-in); }
.navlink:hover::before { transform: scaleY(1); transition: transform var(--spring-dur) var(--spring); }
```

```js
// 7. Boop: nudge then release, spring transition does the rest
el.addEventListener('mouseenter', () => {
  if (prefersReducedMotion()) return;
  el.classList.add('is-booped');
  setTimeout(() => el.classList.remove('is-booped'), 150);
});
```

```css
/* 6. Grow the border, not the text */
.btn { position: relative; isolation: isolate; }
.btn::before { content: ''; position: absolute; inset: 0; z-index: -1;
  border: 1px solid; transition: all 200ms; }
.btn:hover::before { width: calc(100% + 10px); height: calc(100% + 10px); inset: -5px; }
```

```css
/* 13, 14. Action attributes */
.dialog { transform: translateY(100%); }
.dialog[data-action="open"]   { transform: none; transition: transform 300ms; }
.dialog[data-action="cancel"] { opacity: 0; filter: blur(10px); transition: 500ms; }
```

```css
/* 15. Stagger in, reverse out */
.dropdown.is-open { opacity: 1; transition: opacity 250ms; }
.dropdown.is-open .content { opacity: 1; transition: opacity 250ms 125ms; }
.dropdown { opacity: 0; transition: opacity 150ms 75ms; }
.dropdown .content { opacity: 0; transition: opacity 150ms; }
```

## Gotchas

- An absolutely positioned `::before` paints above the button's text even
  though it comes first in the DOM; a hover background on it hides the
  label until you add `z-index: -1` plus `isolation: isolate`.
  [src: wham/animation-design/02.01-button-scaling-trick#avoiding-issues-with-backgrounds]
- Unequal `scale(x, y)` turns round corners into ovals and only works for
  a fixed-size button. [src: wham/animation-design/02.01-button-scaling-trick#alternative-implementation]
- A boop interrupts a 1.5 s spring after 150 ms and still looks right:
  interrupts are distance-based and the element has already reached its
  target. [src: wham/animation-design/02.02-boop#using-timeouts-and-springs]
- The standalone `rotate` property fixes a stale rotation but changes the
  transform order (element drifts sideways) and snaps on interrupt.
  [src: wham/animation-design/03.03-action-driven-animations#resetting-actions]
  [src: video:1118416195@1:37]
- Keyframe staggers survive conditional rendering but lose the exit
  animation once the node is removed (View Transitions fix this).
  [src: wham/animation-design/03.05-staggered-animations#alternative-implementation-for-js-frameworks]
- `:hover` and `:active` have equal specificity; the press style only wins
  because it is declared later. [src: video:582281795@6:16]
- `matchMedia` returns `false` for unknown queries, hence checking
  `no-preference`, not `reduce`. [src: wham/01-particles/11.01-accessibility-exercises#shimmer-revisited]
- `0ms` durations are fine today; `0.01ms` was a workaround for old
  browsers that treated zero as invalid. A 0 ms animation paints only the
  final frame, so it is a legitimate "teleport" for reduced motion.
  [src: wham/01-particles/11.01-accessibility-exercises#magic-wand-revisited]
  [src: video:1080945709@3:18]
- `d: path(...)` transitions do not work in Safari; use Motion instead.
  [src: wham/animation-design/03.01-squash-and-stretch#implementing-stretchy-arrows]
- Sounds inside cross-origin iframes may be blocked; never assume everyone
  hears them. [src: wham/animation-design/04.03-sound-design-tips#multiple-samples]
- Figma layer order is the inverse of SVG paint order. [src: video:1117852676@7:13]
- localStorage visit counters raise GDPR questions, stay per device and
  can be purged. [src: wham/animation-design/03.06-personalized-animations#implementation]

## Exercises worth redoing

- Pushable 3D button with distinct hover / press / leave transitions.
  [src: css-for-js/08-animations/10-action-driven-animation#pushable-button]
- Help Circle made reduced-motion safe with a fade fallback.
  [src: css-for-js/08-animations/12-accessibility#help-circle]
- Shimmer Revisited and Magic Wand Revisited (JS-side motion checks,
  motion-free variant). [src: wham/01-particles/11.01-accessibility-exercises#shimmer-revisited]
  [src: wham/01-particles/11.01-accessibility-exercises#magic-wand-revisited]
- Asymmetrical nav before/after, boop and stretchy-arrow sandboxes, Figma
  swoop practice. [src: wham/animation-design/03.02-asymmetrical-animations]
  [src: wham/animation-design/02.02-boop#implementation] [src: wham/animation-design/05-figma#practice]

## Sources

- kb/courses/css-for-js/08-animations/{09-animation-design,10-action-driven-animation,11-orchestration,12-accessibility}.md
- kb/courses/wham/animation-design/00-introduction.md ... 06-conclusion.md (23 lessons)
- kb/courses/wham/01-particles/{11-motion-accessibility,11.01-accessibility-exercises}.md
- kb/videos/{582281795,582557016,1118235881,1115573582,1116398457,1118416195,1116785368,1117852676,1077402374,1080945709}.md
