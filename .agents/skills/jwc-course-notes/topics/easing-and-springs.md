---
topic: easing-and-springs
title: "Timing functions: built-in easings, custom cubic-bezier curves, use cases, spring physics, linear() easings and their limits"
courses: [wham]
lessons:
  - wham/01-particles/05-easings
  - wham/01-particles/05.01-use-cases
  - wham/01-particles/05.02-custom-curves
  - wham/01-particles/05.03-match-that-curve
  - wham/02-svg/08-non-bezier-easings
  - wham/02-svg/08.01-intro-to-spring-physics
  - wham/02-svg/08.02-linear
  - wham/02-svg/08.03-linear-limitations
  - wham/02-svg/08.04-favourite-pattern
  - wham/02-svg/08.05-non-bezier-exercises
videos: [1075742016, 1104225049]
related: [css-transforms-transitions-and-performance, animation-design-and-accessibility, pointer-and-scroll-interactions, layout-animations-with-motion]
skill: jwc-animation
status: draft
---

# Timing functions: built-in easings, custom cubic-bezier curves, use cases, spring physics, linear() easings and their limits

## Mental model

- A timing function does not change *how long* an animation takes; it
  redistributes the motion across a fixed duration. Every built-in keyword
  (`linear`, `ease`, `ease-in`, `ease-out`, `ease-in-out`) is sugar for a
  `cubic-bezier()` with four numbers; `ease` is the default.
  [src: wham/01-particles/05-easings] [src: wham/01-particles/05.02-custom-curves]
  [src: css-for-js/08-animations/02-transitions#ease]
- Each preset has a job: `linear` for endless rotation, `ease-in` for
  exits, `ease-out` for entrances, `ease-in-out` for symmetric oscillation
  with `alternate`, `ease` for everything else. The presets are all too
  subtle to feel like anything; the shape is right, the amplitude is not.
  [src: wham/01-particles/05.01-use-cases]
- The two control points of a Bezier curve can be pushed outside the 0-1
  square, but bounces, wiggles and springs are not Bezier shapes at all.
  [src: wham/01-particles/05.02-custom-curves]
- Bezier curves hit a ceiling on effects like the "heart swell"; the course
  switches those to spring physics, which until `linear()` arrived meant a
  JS library with its main-thread cost.
  [src: wham/02-svg/08-non-bezier-easings]
- Spring physics replace "duration + curve" with "stiffness + damping (+
  mass)": the element takes as long as the simulated spring takes to settle.
  Stiffness is energy and speed; damping is friction and vibe; mass can stay
  at 1. Springs only produce `ease`-shaped motion (fast start, long
  deceleration, optional overshoot); they cannot model `ease-in`.
  [src: wham/02-svg/08.01-intro-to-spring-physics#stiffness]
  [src: wham/02-svg/08.01-intro-to-spring-physics#damping]
  [src: wham/02-svg/08.01-intro-to-spring-physics#building-an-intuition]
- `linear()` (with parentheses; unrelated to the `linear` keyword) is a
  connect-the-dots easing: a list of progress values, optionally with
  `<value> <percent>` stops, that straight-lines between points. It lets CSS
  *replay* a spring that a tool pre-computed, at a fixed duration.
  [src: wham/02-svg/08.02-linear#the-linear-function]
- A replayed spring is time-based, so it has three limits a JS spring does
  not: no infinite oscillation, interrupted transitions get fast-forwarded by
  the CSS "reversing shortening" logic, and every use is a big string.
  [src: wham/02-svg/08.03-linear-limitations]

## Rules of thumb

### Choosing a curve

1. Pick the preset *family* by what the element is doing: `linear` for
   spinners, `ease-in` when leaving the viewport, `ease-out` when arriving,
   `ease-in-out` for anything that ping-pongs with `alternate`, `ease` when
   unsure. Why: each shape encodes a physical story (accelerating away,
   settling in, oscillating); the wrong family reads as robotic or jarring.
   [src: wham/01-particles/05.01-use-cases] [src: video:1075742016@0:47]
2. Never ship `ease-in` for something that stays on screen. Why: it stops
   dead at full speed, which only looks right if the element has already
   left. [src: wham/01-particles/05.01-use-cases#ease-in]
   [src: css-for-js/08-animations/02-transitions#ease-in]
3. Trust `ease` over `ease-in-out` for one-way state changes. Why: `ease`
   is asymmetric (short ramp, long settle) and feels snappy; `ease-in-out`
   feels sluggish unless the motion is symmetric by nature.
   [src: wham/01-particles/05.01-use-cases#ease]
4. Do not spend effort on easing for pure opacity fades. Why: the curve is
   barely perceptible on a fade; spend it on motion.
   [src: wham/01-particles/05.02-custom-curves#the-right-curve-for-our-particle-animation]

### Designing custom Bezier curves

5. Start from the preset in the right family and drag its handle *further
   in the direction it already points*, keeping the other handle where it
   was. Why: the presets are the correct shape at too-low intensity;
   exaggerating one axis of one handle gives a convincing curve without
   guessing. [src: wham/01-particles/05.02-custom-curves#designing-nice-curves]
   [src: video:1075742016@1:34]
6. Stop exaggerating when "Ghost mode" shows gaps mid-motion. Why: an
   over-steep curve skips frames in the middle and reads as teleporting.
   [src: video:1075742016@2:20] [src: wham/01-particles/05.02-custom-curves#designing-nice-curves]
7. For entrances that must *roll* to a stop, make the ease-out absurdly
   steep (both handles near the top-left) and compensate with a long
   duration, 1-2 s. Why: 90% of the travel still happens in the first few
   hundred ms, so it feels zippy, while the long tail removes the "lurch"
   of a hard stop; perceived speed matters, not the declared duration.
   [src: wham/01-particles/05.02-custom-curves#designing-nice-curves]
   [src: video:1075742016@3:56] [src: video:1075742016@4:45]
8. Keep 3-4 global easing tokens (`--ease`, `--ease-out`, ...) on `html`
   for ~80% of transitions, and design one-off curves only for hero
   moments. Why: cohesion comes from reuse; bespoke curves everywhere feel
   incoherent and, for `linear()`, bloat the CSS.
   [src: wham/01-particles/05.02-custom-curves#designing-nice-curves]
   [src: wham/02-svg/08.04-favourite-pattern#the-simplest-approach]
9. Use Easing Wizard (or the course Bezier Customizer) to author curves and
   the Match That Curve game to train the eye. Why: a curve is a skill, not
   a lookup; tools make the handles visible and the game builds intuition.
   [src: wham/01-particles/05.02-custom-curves#tools-for-designing-curves]
   [src: wham/01-particles/05.03-match-that-curve]

### Springs

10. Reach for a spring when you want lush "ease"-style motion or a
    believable overshoot, and keep Beziers for `ease-in` exits, spinners
    and symmetric loops. Why: springs cannot accelerate throughout, but at
    almost any setting they look natural, where a natural Bezier has a
    narrow Goldilocks zone.
    [src: wham/02-svg/08.01-intro-to-spring-physics#stiffness]
    [src: wham/02-svg/08.01-intro-to-spring-physics#building-an-intuition]
11. Tune a spring in two passes: damping at a neutral ~20, adjust stiffness
    until the A-to-B *speed* feels right, then lower damping for bounce or
    raise it for a smooth glide; leave mass at 1. Why: stiffness is the
    speed lever and damping the character lever; mixing them is how people
    get lost. [src: wham/02-svg/08.01-intro-to-spring-physics#building-an-intuition]
    [src: wham/02-svg/08.01-intro-to-spring-physics#mass]
12. Translate library vocabulary: stiffness = tension, damping = friction
    (Motion and Easing Wizard use the former, React Spring the latter). Why:
    they are exact synonyms and the mismatch causes mis-ported configs.
    [src: wham/02-svg/08.01-intro-to-spring-physics#damping]

### linear() in CSS

13. Generate `linear()` strings with Linear() Easing Generator or Easing
    Wizard; never hand-write them, and do not draw them freehand. Why: a
    faithful spring needs 25-50 well-placed points; eleven even points look
    robotic, and the generator also derives the duration the spring needs.
    [src: wham/02-svg/08.02-linear#dynamically-generating-linear-values]
    [src: wham/02-svg/08.02-linear#draw-your-own-curve]
14. Store each spring as a design token on `html` together with its
    duration (`--spring-bounce` + `--spring-bounce-time`) and always use
    them as a pair. Why: a generated spring is tuned for one duration;
    speeding it up or down compresses the oscillation and breaks the
    illusion, and tokens keep the large string in one place.
    [src: wham/02-svg/08.04-favourite-pattern#storing-durations]
    [src: wham/02-svg/08.03-linear-limitations#3-performance]
15. Provide the fallback as a `cubic-bezier` default for the token and
    overwrite it inside `@supports (animation-timing-function: linear(0, 1))`;
    do not rely on a duplicated `transition` declaration. Why: browsers
    validate `transition: transform var(--x)` syntactically without
    resolving the variable, so the old-browser trick silently fails;
    `@supports` resolves it once, at the token, for every use.
    [src: wham/02-svg/08.04-favourite-pattern#fallbacks-for-older-browsers]
    [src: video:1104225049@0:57]
16. Annotate every `linear()` token with the stiffness/damping used and a
    `/* prettier-ignore */` line. Why: you will want to regenerate it later,
    and Prettier otherwise explodes 40 values onto 40 lines.
    [src: wham/02-svg/08.04-favourite-pattern#helpful-comments]
17. Give springy enter animations a separate, short ease-in exit (around
    200 ms), overriding the transition on the hidden state. Why: an exit
    is not a toaster, and a spring that settles just off-screen visibly
    oscillates at the viewport edge; adding extra travel distance instead
    changes the energy of the whole motion.
    [src: video:1104225049@1:44] [src: video:1104225049@3:23]
    [src: wham/02-svg/08.05-non-bezier-exercises#toast-notifications]
18. For transitions that are both prominent *and* likely to be interrupted
    (toggles users spam, drag releases), move the spring to a JS library;
    keep `linear()` for the rest. Why: an interrupted CSS transition reuses
    the same curve over a shortened duration, so the spring plays back
    fast-forwarded and feels tight; React Spring carries current inertia,
    Motion at least keeps the physics intact.
    [src: wham/02-svg/08.03-linear-limitations#2-interrupts]
    [src: wham/02-svg/08.03-linear-limitations#conclusion]
19. Do not worry about the size or frame cost of a handful of long
    `linear()` strings; worry about dozens of copies. Why: three 75-point
    springs added ~1.2 kB gzipped and no measurable frame cost even on
    low-end hardware; duplication is the only real risk, which rule 14
    removes. [src: wham/02-svg/08.03-linear-limitations#3-performance]
20. Wrap every motion `transition` (spring or Bezier) in
    `@media (prefers-reduced-motion: no-preference)` so the element appears
    and disappears instantly otherwise. Why: springy translation is exactly
    the kind of motion that triggers vestibular discomfort.
    [src: wham/02-svg/08.05-non-bezier-exercises#toast-notifications]
    [src: video:1104225049@0:57]

## Patterns

```css
/* 7 + 8. Juiced ease tokens */
html {
  --ease: cubic-bezier(0.5, 0.25, 0, 1);
  --ease-out-roll: cubic-bezier(0.1, 0.9, 0, 1); /* pair with ~1500ms */
}
.modal { transition: transform 1500ms var(--ease-out-roll); }
```

```css
/* 14 + 15 + 16. Spring token with fallback */
html {
  --spring-bounce: cubic-bezier(0.15, 1.9, 0.2, 0.9);
  --spring-bounce-time: 1200ms;
  @supports (animation-timing-function: linear(0, 1)) {
    /* stiffness 200, damping 12 */
    /* prettier-ignore */
    --spring-bounce: linear(0, 0.009, 0.038 1.8%, /* ...generated... */ 1);
  }
}
```

```css
/* 17 + 20. Springy enter, quick ease-in exit, motion-gated */
.toast.hidden { transform: translateY(calc(100% + var(--inset))); }
@media (prefers-reduced-motion: no-preference) {
  .toast { transition: transform var(--spring-bounce) var(--spring-bounce-time); }
  .toast.hidden { transition: transform cubic-bezier(0.6, 0.03, 0.88, 0.57) 200ms; }
}
```

## Gotchas

- `linear` (keyword) and `linear()` (function) are different things; say
  "linear()" with parentheses. [src: wham/02-svg/08.02-linear]
- "Ease" the noun means any easing curve; `ease` the value is one specific
  curve. [src: wham/01-particles/05.01-use-cases#ease]
- Easing Wizard keeps duration user-set and clamps spring parameters, so at
  low mass/stiffness damping appears to do nothing; Linear() Easing
  Generator derives duration from the spring instead.
  [src: wham/02-svg/08.03-linear-limitations#1-time-based-animation]
- Damping 0 should oscillate forever but no CSS transition is infinite; the
  generated spring is truncated. [src: wham/02-svg/08.03-linear-limitations#1-time-based-animation]
- `cubic-bezier()` and `linear()` values above 1 overshoot the target; a
  translate from 0 to 40px with a `1.25` stop reaches 50px first.
  [src: wham/02-svg/08.02-linear#the-linear-function]
- Chrome's Bezier tools (cubic-bezier.com) animate on canvas, so an
  aggressive curve looks choppier there than it will with a composited
  `transform` in your app. [src: css-for-js/08-animations/02-transitions#custom-curves]
- Safari shipped a true `spring()` timing function in 2017; nobody else
  did, so do not plan on it. [src: wham/02-svg/08.03-linear-limitations#exploring-the-alternatives]
- The course's particle demo picked `ease` over `ease-out` for an
  "entering" explosion because the preset `ease-out` is too mild; the fix is
  a custom curve, not a different preset.
  [src: wham/01-particles/05.01-use-cases#applying-this-logic-to-our-particle-effect]

## Exercises worth redoing

- Match That Curve mini-game (interactive, no text).
  [src: wham/01-particles/05.03-match-that-curve]
- Toast notification with a spring enter, Bezier fallback, reduced-motion
  gate and a custom exit. [src: wham/02-svg/08.05-non-bezier-exercises#toast-notifications]
- Re-tune the like-button particle curve in the Bezier Customizer.
  [src: wham/01-particles/05.02-custom-curves#the-right-curve-for-our-particle-animation]

## Sources

- kb/courses/wham/01-particles/05-easings.md, 05.01-use-cases.md, 05.02-custom-curves.md, 05.03-match-that-curve.md
- kb/courses/wham/02-svg/08-non-bezier-easings.md, 08.01-intro-to-spring-physics.md, 08.02-linear.md, 08.03-linear-limitations.md, 08.04-favourite-pattern.md, 08.05-non-bezier-exercises.md
- kb/courses/css-for-js/08-animations/02-transitions.md (timing-function section, cross-reference)
- kb/extras/css-for-js/treasure-trove/011-cubic-bezier.md (context only)
- kb/videos/1075742016.md, 1104225049.md
