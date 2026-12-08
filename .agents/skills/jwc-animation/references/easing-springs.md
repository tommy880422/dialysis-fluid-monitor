# Easing and springs reference (jwc-animation)

Rules anim-ease-1..4. Sources: WHAM particles 05-05.03, WHAM svg
08-08.05, css-for-js 02-transitions (timing-function section).

## Presets (anim-ease-1)

A timing function redistributes motion over a fixed duration; every
keyword is sugar for a `cubic-bezier()`. [src: wham/01-particles/05-easings]

| Keyword | Use for | Avoid for |
| --- | --- | --- |
| `linear` | spinners, endless rotation | anything that starts or stops |
| `ease-in` | elements leaving the viewport | anything that stays on screen (stops dead at full speed) |
| `ease-out` | arrivals | |
| `ease-in-out` | loops with `alternate` | one-way state changes (sluggish) |
| `ease` (default) | one-way changes when unsure | |

[src: wham/01-particles/05.01-use-cases] [src: wham/01-particles/05.01-use-cases#ease-in]
[src: wham/01-particles/05.01-use-cases#ease]

Pure opacity fades do not need a curve; spend the effort on motion.
[src: wham/01-particles/05.02-custom-curves#the-right-curve-for-our-particle-animation]
The presets are the right *shape* at too-low amplitude; the fix for a mild
`ease-out` is a custom curve, not another preset.
[src: wham/01-particles/05.01-use-cases#applying-this-logic-to-our-particle-effect]

## Custom Beziers (anim-ease-2)

- Start from the preset in the right family, drag *one* handle further in
  the direction it already points; stop when "ghost mode" shows gaps
  mid-motion (frames skipped = teleporting).
  [src: wham/01-particles/05.02-custom-curves#designing-nice-curves] [src: video:1075742016@2:20]
- Roll-to-stop entrances: both handles near top-left plus a 1-2 s
  duration; 90% of the travel still happens in the first few hundred ms.
  Judge by perceived speed, not the declared duration (this is the
  resolution of the "over 500 ms is glacial" guideline).
  [src: video:1075742016@4:45]
- Catalog QA, the numbers: `cubic-bezier(0.05, 0.95, 0.1, 1)` over 1200 ms
  reaches 90% of its travel at ~283 ms; stock `ease-out` over 500 ms at
  ~271 ms. The tail (917 vs 229 ms) is what reads as "roll to a stop".
- 3-4 global tokens on `html` for ~80% of transitions; bespoke curves only
  for hero moments. [src: wham/02-svg/08.04-favourite-pattern#the-simplest-approach]
- Tools: Easing Wizard, the course Bezier customizer, "Match That Curve"
  to train the eye; cubic-bezier.com animates on canvas and looks choppier
  than a composited transform will.
  [src: wham/01-particles/05.02-custom-curves#tools-for-designing-curves]
  [src: css-for-js/08-animations/02-transitions#custom-curves]
- Control points may leave the 0-1 square (overshoot), but bounces and
  wiggles are not Bezier shapes; that is spring territory.
  [src: wham/01-particles/05.02-custom-curves]

```css
html { --ease: cubic-bezier(0.5, 0.25, 0, 1); --ease-out-roll: cubic-bezier(0.1, 0.9, 0, 1); }
.modal { transition: transform 1500ms var(--ease-out-roll); }
```

## Springs (anim-ease-3)

- Replace "duration + curve" with stiffness (energy, speed) + damping
  (friction, character), mass 1. Springs only produce `ease`-shaped motion
  (fast start, long settle, optional overshoot); they cannot model
  `ease-in`. [src: wham/02-svg/08.01-intro-to-spring-physics#stiffness]
  [src: wham/02-svg/08.01-intro-to-spring-physics#damping]
- Tune in two passes: damping ~20, adjust stiffness until the A-to-B speed
  is right, then lower damping for bounce or raise it for glide.
  [src: wham/02-svg/08.01-intro-to-spring-physics#building-an-intuition]
- Vocabulary: stiffness = tension, damping = friction (Motion and Easing
  Wizard vs React Spring). [src: wham/02-svg/08.01-intro-to-spring-physics#damping]
- A low-stiffness spring and the exaggerated-ease Bezier look alike;
  springs are easier to get right, so one rule: spring when `linear()` is
  available, exaggerated Bezier as the fallback.
  [src: wham/02-svg/08.01-intro-to-spring-physics#stiffness]

## `linear()` in CSS

- `linear()` (with parentheses) connects the dots of a pre-computed
  spring at a fixed duration. Generate with Linear() Easing Generator or
  Easing Wizard; a faithful spring needs 25-50 points, so never hand-write
  or freehand it. [src: wham/02-svg/08.02-linear#the-linear-function]
  [src: wham/02-svg/08.02-linear#dynamically-generating-linear-values]
- Store each spring as a token *with its duration* and always use them
  together; a generated spring is tuned for one duration.
  [src: wham/02-svg/08.04-favourite-pattern#storing-durations]
- Fallback: `cubic-bezier` default on the token, overwritten inside
  `@supports (animation-timing-function: linear(0, 1))`. A duplicated
  `transition: transform var(--x)` declaration does not work because the
  browser validates it without resolving the variable.
  [src: wham/02-svg/08.04-favourite-pattern#fallbacks-for-older-browsers]
- Annotate with the stiffness/damping and `/* prettier-ignore */`.
  [src: wham/02-svg/08.04-favourite-pattern#helpful-comments]
- Size is not a worry (three 75-point springs: ~1.2 kB gzipped, no frame
  cost); duplication is, which tokens remove.
  [src: wham/02-svg/08.03-linear-limitations#3-performance]

```css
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

## Limits and when to leave CSS (anim-ease-4)

- No infinite oscillation (damping 0 is truncated), interrupts are
  fast-forwarded (CSS reuses the curve over a shortened duration), big
  strings. [src: wham/02-svg/08.03-linear-limitations#1-time-based-animation]
  [src: wham/02-svg/08.03-linear-limitations#2-interrupts]
- Springy enter + short `ease-in` exit (~200 ms), set on the hidden state;
  a spring settling just off-screen visibly oscillates at the edge.
  [src: video:1104225049@1:44] [src: wham/02-svg/08.05-non-bezier-exercises#toast-notifications]
- Prominent *and* interruptible (spammed toggles, drag releases, per-frame
  pointer targets): JS springs. React Spring carries current inertia;
  Motion keeps the physics intact; `springValue`/`useSpring` for per-frame
  targets. [src: wham/02-svg/08.03-linear-limitations#conclusion]
  [src: wham/03-advanced-interactions/02.01-springy-motion]
- Asymmetric spring settings per state (high damping in, low on release)
  give a slingshot; use Motion when `linear()` interrupts look sped up.
  [src: wham/animation-design/03.02-asymmetrical-animations#asymmetrical-spring-settings]
- Safari's 2017 `spring()` timing function never spread; do not plan on it.
  [src: wham/02-svg/08.03-linear-limitations#exploring-the-alternatives]

```css
.toast.hidden { transform: translateY(calc(100% + var(--inset))); }
@media (prefers-reduced-motion: no-preference) {
  .toast { transition: transform var(--spring-bounce) var(--spring-bounce-time); }
  .toast.hidden { transition: transform cubic-bezier(0.6, 0.03, 0.88, 0.57) 200ms; }
}
```

Gotchas: `linear` keyword vs `linear()` function are unrelated; values
above 1 overshoot the target (a 40px translate with a `1.25` stop reaches
50px first); Easing Wizard keeps duration user-set so damping can seem
inert at low stiffness. [src: wham/02-svg/08.02-linear]
[src: wham/02-svg/08.03-linear-limitations#1-time-based-animation]
