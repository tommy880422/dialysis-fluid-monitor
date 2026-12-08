---
topic: css-units-variables-and-fluid-values
title: "Units, CSS variables, calc, viewport units, clamp and fluid typography/design"
courses: [css-for-js, wham]
lessons:
  - css-for-js/00-recap/06-units
  - css-for-js/05-responsive-css/08-css-variables
  - css-for-js/05-responsive-css/09-variable-fragments
  - css-for-js/05-responsive-css/10-calc
  - css-for-js/05-responsive-css/11-viewport-units
  - css-for-js/05-responsive-css/12-clamping-values
  - css-for-js/05-responsive-css/14-responsive-typography
  - css-for-js/05-responsive-css/15-fluid-typography
  - css-for-js/05-responsive-css/16-fluid-calculator
  - css-for-js/05-responsive-css/17-fluid-design
  - wham/animation-primer/03-custom-properties
videos: [541345681, 541403603, 541404352, 543299854, 538442101, 541122010, 542677796, 542686563, 540293591]
related: [responsive-css-and-queries, typography-and-text-layout, css-components-and-styled-components, particles-and-keyframe-techniques]
skill: jwc-css-styling
status: draft
---

# Units, CSS variables, calc, viewport units, clamp and fluid typography/design

## Mental model

- Units split into absolute (`px`) and relative ones. `em` is relative to the
  current element's font size, `rem` to the root `<html>` font size (16px by
  default, user-adjustable), `%` to a reference box of the parent.
  [src: css-for-js/00-recap/06-units#ems] [src: css-for-js/00-recap/06-units#rems]
  [src: css-for-js/00-recap/06-units#percentages]
- A CSS variable is a brand-new *property* (`--name`), not a global
  constant. It inherits like `color`, so it is visible to the element that
  declares it and its descendants only. "Global" variables are just ones hung
  on `:root`/`html`. [src: css-for-js/05-responsive-css/08-css-variables#custom-properties]
  [src: css-for-js/05-responsive-css/08-css-variables#not-global]
  [src: wham/animation-primer/03-custom-properties#inheritance]
- Variables are resolved *at use time*, in the browser, which makes them
  reactive (unlike Sass variables, which compile away). Changing one
  re-evaluates every property that reads it, from CSS or from JS
  (`setProperty`). Because of this, fragments of a value can be recombined
  (`border: var(--w) var(--style)`). [src: css-for-js/05-responsive-css/08-css-variables#reactive-properties]
  [src: css-for-js/05-responsive-css/09-variable-fragments]
  [src: wham/animation-primer/03-custom-properties#accessing-in-javascript]
- `calc()` does math across *mixed units* (`100% + 32px`), and combines with
  variables, so one input can drive several proportional outputs.
  [src: css-for-js/05-responsive-css/10-calc#the-magic-of-calc]
- CSS values have types (`<length>`, `<color>`, `<angle>`). Viewport units
  are `<length>`s, so they work on any length property, not only
  width/height. `vh` means the *largest* mobile viewport; `vw` ignores the
  desktop scrollbar. [src: css-for-js/05-responsive-css/11-viewport-units]
  [src: css-for-js/05-responsive-css/11-viewport-units#the-mobile-height-issue]
- `clamp(min, ideal, max)` is the `min-width`/`width`/`max-width` trio as a
  single *value*, so any property can have bounds. `min()` and `max()` are
  the one-sided versions, and they resolve inner math without nested
  `calc`. [src: css-for-js/05-responsive-css/12-clamping-values]
  [src: css-for-js/05-responsive-css/15-fluid-typography]
- Fluid = continuous scaling with the viewport (`vw`); responsive = discrete
  jumps at breakpoints. They solve overlapping but different problems, and
  neither is inherently better. [src: css-for-js/05-responsive-css/17-fluid-design]

## Rules of thumb

### Units

1. Size text in `rem` (never `px`), and treat "at least 16px" as "at least
   1rem". Why: `rem` follows the user's browser default font size, `px`
   overrides it, yet `rem` still behaves predictably like a pixel multiple.
   [src: css-for-js/00-recap/06-units#rems]
   [src: css-for-js/05-responsive-css/14-responsive-typography#body-text]
2. Do not set a `px` font-size on `html`, and avoid changing the root size at
   all. If you must scale `rem` app-wide use a percentage (`font-size: 125%`).
   Why: `px` on the root discards the user's preference; `1rem = 16px` is a
   convention other developers rely on, and breaking it only adds friction.
   [src: css-for-js/00-recap/06-units#rems]
   [src: css-for-js/05-responsive-css/14-responsive-typography#body-text]
3. Reach for `em` rarely, and only when you want a value to track the local
   font size (for example padding that follows an element's own text). Why:
   a font-size tweak silently changes descendant spacing, and in components
   the UI then varies with whatever container it is dropped into.
   [src: css-for-js/00-recap/06-units#ems]
4. Think in pixels but emit rems with `calc(24 / 16 * 1rem)`; the first
   number is the pixel value. Why: you keep your pixel mental model without
   giving up user font scaling. [src: css-for-js/05-responsive-css/10-calc#unit-conversion]
5. Write media-query breakpoints in `rem` when the layout depends on how
   much text fits. Why: a pixel breakpoint flips too late when the user has
   a larger default font, a `rem` one moves with them.
   [src: video:540293591@8:21] [src: video:540293591@9:48]

### CSS variables

6. Put design tokens (colors, spacing scale) on `:root`/`html`, and put
   *local* knobs (a card's spacing, a component's accent) on the component
   or its wrapper. Why: variables only reach descendants, so scope controls
   blast radius; the global feel is just inheritance from the root.
   [src: css-for-js/05-responsive-css/08-css-variables#not-global]
   [src: wham/animation-primer/03-custom-properties#inheritance]
7. Give optional variables a fallback: `var(--x, 16px)`. Why: an undefined
   variable leaves the property empty, so it silently falls back to the
   inherited value instead of your intended default; the fallback also lets
   a component have a default and still be overridable.
   [src: css-for-js/05-responsive-css/08-css-variables#default-values]
   [src: wham/animation-primer/03-custom-properties#default-values]
8. For values that change by viewport (spacing, radius, padding), assign the
   *variable* inside media queries and let the base rules read it; do not
   re-declare every property per breakpoint. Why: one source of truth, and
   the queries stop reaching into each element's properties.
   [src: css-for-js/05-responsive-css/08-css-variables#stacked-cards]
   [src: video:541345681@1:46]
9. Define a variable only under a condition (for example
   `@media (pointer: coarse) { html { --min-tap-height: 44px } }`) and read it
   with a fallback in components. Why: components carry no responsive
   logic, and fine-pointer users simply fall through to the default.
   [src: css-for-js/05-responsive-css/08-css-variables#responsive-values]
10. Drive dynamic styles from JS/React by setting a custom property
    (`style={{'--main-color': ...}}` or `style.setProperty`) and reading it in the
    stylesheet. Why: the skill transfers to any framework; styled-components
    interpolation is still stronger when you need to swap whole chunks of
    CSS or generate media queries. [src: css-for-js/05-responsive-css/08-css-variables#with-js-frameworks]
    [src: wham/animation-primer/03-custom-properties#accessing-in-javascript]
11. Split colors into *fragments*: a variable for each shared hue (and for
    hue+saturation when several shades share both), composed with
    `hsl(var(--hue) 90% 50%)`. Stop before nesting lightness too: the
    savings are small and the values get hard to decode. Why: one edit
    re-themes the whole palette.
    [src: css-for-js/05-responsive-css/09-variable-fragments#color-theme]
    [src: video:541403603@2:12] [src: video:541403603@3:28]
12. Build dark mode by defining *semantic* variables (`--color-background`,
    `--color-text`, `--color-primary`) on `html`, then override only those
    inside `@media (prefers-color-scheme: dark)`. Pick light-first or
    dark-first and use one media query as the override, like mobile-first.
    Why: components never mention the media query, and you do not duplicate
    every color rule. [src: css-for-js/05-responsive-css/09-variable-fragments#dark-mode]
    [src: video:541404352@1:15] [src: video:541404352@2:31]

### calc, viewport units and clamp

13. Use `calc` to mix units and to show your intent (`calc(100% / 7)` rather
    than `14.286%`; `calc(100% + 16px * 2)` for an element that spills past
    its parent). Why: the formula documents itself, and only `calc` can add a
    percentage to a length. [src: css-for-js/05-responsive-css/10-calc#the-magic-of-calc]
14. Derive related values from one variable: `calc(var(--spacing) / 2 + 2px)`
    for the radius that pairs with `--spacing`. Why: values keep a fixed
    relationship but may scale at different rates, which a shared raw value
    cannot express. [src: css-for-js/05-responsive-css/10-calc#the-magic-of-calc]
    [src: video:541345681@3:03]
15. For palettes and generative variation, do arithmetic on HSL hue and on a
    per-element `--index` variable (hue offsets, `calc(var(--index) * 90deg)`
    gradient angles, `calc(var(--index) * 100ms)` durations). Why: hue is a
    circular value, so negative or >360 inputs are valid and a handful of
    knobs generates a coherent set. [src: css-for-js/05-responsive-css/10-calc#calculating-colors-and-gradients]
    [src: video:543299854@0:51] [src: video:543299854@9:06]
16. Do not use `100vh` for "exactly the screen" on mobile. Declare
    `height: 100vh` then `height: 100dvh` (fallback first), or restructure so
    the element doesn't need exact viewport height. Why: `vh` is the largest
    viewport (browser chrome hidden), so the page overflows on first load;
    `dvh` follows the live viewport, `svh` the smallest.
    [src: css-for-js/05-responsive-css/11-viewport-units#the-mobile-height-issue]
17. Do not size things `100vw` to get full width; let block elements fill, or
    use `%`. Why: `vw` includes the desktop scrollbar, so you get horizontal
    overflow of ~15px. Reserve `vw` for scaling (type, gaps), not for
    "stretch to the edge". [src: css-for-js/05-responsive-css/11-viewport-units#the-desktop-scrollbar-issue]
18. Replace `min-width`/`width`/`max-width` triplets with
    `width: clamp(500px, 65%, 800px)` and add `max-width: 100%`. Why: the
    separate `min-width` of 500px overflows phones, and the media-query fix
    needs a magic number (550px) that breaks when page padding changes;
    clamp plus `max-width: 100%` has two upper caps and no magic number.
    [src: css-for-js/05-responsive-css/12-clamping-values#clamping-values]
19. Use `clamp()` on any property, not just width: padding, border-width, gap,
    font-size. Use `min(32px, 5vw)` or `max()` when only one end needs a limit.
    Why: it is a value, so properties like `padding` that have no
    `min-`/`max-` variants can still be bounded.
    [src: css-for-js/05-responsive-css/12-clamping-values#it-works-with-other-properties]
    [src: css-for-js/05-responsive-css/12-clamping-values#min-and-max]
20. For a hero that should be ~80vh, never exceed ~500px on tall screens, yet
    grow when content or font size grows, use `min-height: min(80vh, 500px)`.
    Why: it is the *minimum* so content can still expand; `min()` picks the
    smaller of the two candidates, which caps that minimum on huge screens.
    [src: css-for-js/05-responsive-css/12-clamping-values#max-height-hero]
    [src: video:538442101@3:20] [src: video:538442101@4:25]

### Responsive and fluid typography

21. Keep body text the same size on all devices (at least `1rem`; some
    content-heavy sites go up to ~21px on large screens). Why: devices already
    compensate for viewing distance, so equal CSS size gives equal perceived
    size. Do not apply fluid scaling to body text; vw tends to make it tiny
    on phones. [src: css-for-js/05-responsive-css/14-responsive-typography#body-text]
    [src: css-for-js/05-responsive-css/15-fluid-typography#use-responsibly]
22. Set `font-size: 1rem` on `input, select, textarea`. Why: iOS Safari
    zooms into focused fields whose text is below 16px, which disrupts the
    whole page. [src: css-for-js/05-responsive-css/14-responsive-typography#form-fields]
23. Bump up small-but-important text (captions, notes) on narrow screens, but
    leave unimportant fine print alone. Why: pinch-zoom is tolerable only for
    content nobody needs. [src: css-for-js/05-responsive-css/14-responsive-typography#smaller-text]
24. Scale headings fluidly with `clamp(minRem, Nvw + Mrem, maxRem)`, never a
    bare `vw`. Why: a pure `vw` size is locked to the viewport, so browser
    zoom or a bigger default font does nothing, failing the 200% text-resize
    guideline; the `rem` term in the middle keeps user control.
    [src: css-for-js/05-responsive-css/15-fluid-typography#fluid-typography]
25. Choose the fluid slope and offset deliberately: the `vw` coefficient is
    the rate of growth, the `rem` term shifts the range. For min size A at
    width W1 and max size B at W2, the slope is (B-A)/(W2-W1) in `vw` units
    (x100), and the negative or positive `rem` term shifts it into place. Keep
    the minimum clamp at least `1rem`, the body size, and keep the `rem`
    offset magnitude above 1. Why: with a bounded minimum the text can never
    get smaller than body text, and a nonzero rem term is what the user's
    font setting can act on.
    [src: video:541122010@2:33] [src: video:541122010@4:47]
    [src: video:542677796@0:00] [src: css-for-js/05-responsive-css/16-fluid-calculator#fluid-calculator]
26. Use the same clamp-with-vw trick for spacing (nav gaps, section
    padding) and let it approximate: you choose the min, max and the two
    viewport widths, then tweak by eye. Why: a plain `2vw` gap changes too
    subtly and a large `vw` gets too wide on small screens.
    [src: css-for-js/05-responsive-css/16-fluid-calculator#fluid-spacing]
    [src: video:542686563@0:48]
27. Choose fluid (flex-wrap plus min-widths/basis) when a component must
    adapt to *its container* or when you want varied thresholds per child;
    choose media queries when styles depend on which layout state you are
    in (for example rounding only the corners that face away from the divider)
    and when readability of intent matters. Why: flex-wrap gives no hook for
    "am I wrapped?", while queries are viewport-only, so a component dropped
    in a sidebar misjudges its space.
    [src: css-for-js/05-responsive-css/17-fluid-design#fluid-design]
    [src: video:540293591@5:56] [src: video:540293591@7:14]
28. Prefer the clear solution over the clever one (the four-layout wrapping
    form trick). Why: code is read by the next developer, and clarity speeds
    up fixes; readability is a significant factor when choosing fluid vs
    responsive.
    [src: css-for-js/05-responsive-css/17-fluid-design#advanced-flex-techniques]

## Patterns

- Rule 4, rem from a pixel number: `h2 { font-size: calc(24 / 16 * 1rem); }`
- Rule 7: `.btn { padding: var(--inner-spacing, 16px); }`
- Rule 8, one variable, many properties:
  `main { --spacing: 8px; padding: var(--spacing); gap: var(--spacing); }`
  then `@media (min-width: 500px) { main { --spacing: 32px; } }`
- Rule 9: `@media (pointer: coarse) { html { --min-tap-height: 44px; } }` and
  `.input { min-height: var(--min-tap-height, 32px); }`
- Rule 11, composing fragments:
  `:root { --hue: 245deg; --brand: hsl(var(--hue) 90% 50%); --brand-dark: hsl(var(--hue) 90% 30%); }`
- Rule 12, dark mode on semantic tokens:
  `html { --bg: hsl(250 10% 90%); } @media (prefers-color-scheme: dark) { html { --bg: hsl(250 15% 12%); } }`
- Rule 16: `.screen { height: 100vh; height: 100dvh; }`
- Rule 18: `.column { width: clamp(500px, 65%, 800px); max-width: 100%; margin-inline: auto; }`
- Rule 20: `.hero { min-height: min(80vh, 500px); }`
- Rule 24, fluid heading with user control: `h1 { font-size: clamp(1.5rem, 4vw + 1rem, 3rem); }`
- Rule 25, 24px at 700px to 48px at 1000px (derived: 24/300 = 8vw; offset
  24 - 56 = -32px): `h2 { font-size: clamp(1.5rem, 8vw - 2rem, 3rem); }`
- Rule 27, fluid two-column that stacks: `.wrap { display: flex; flex-wrap: wrap; }`
  `.a { flex: 1; min-width: 250px; }`

## Gotchas

- `border: var(--w) var(--style)` works because variables substitute as text
  at use time; the *final* value must still be valid.
  [src: css-for-js/05-responsive-css/09-variable-fragments]
- Setting a variable on a sibling or child does not reach the parent: a
  variable defined on `a` is invisible to `main`.
  [src: css-for-js/05-responsive-css/08-css-variables#not-global]
- Custom properties always inherit; to stop that for one variable use
  `@property` with `inherits: false` (Chrome/Safari/Edge, Firefox later).
  [src: css-for-js/05-responsive-css/08-css-variables#not-global]
- `calc` inside `clamp/min/max` is implicit, no need to write
  `clamp(1.5rem, calc(4vw + 1rem), 3rem)`.
  [src: css-for-js/05-responsive-css/15-fluid-typography#fluid-typography]
- Safari computes `clamp()` with `vw` only when the element first appears and
  does not recompute on resize. Adding `min-height: 0vh` forces a refresh;
  often the initial value is all that matters.
  [src: css-for-js/05-responsive-css/15-fluid-typography#fluid-typography]
- A subtracted rem is dangerous: `calc(10vw - 2rem)` shrinks as the user
  raises their default font size, so always pair it with a rem minimum in
  `clamp`. [src: css-for-js/05-responsive-css/16-fluid-calculator#fluid-calculator]
- A `min-width` of 500px overflows any narrower phone; even a viewport of
  exactly 500px overflows because the page has built-in body margin.
  [src: css-for-js/05-responsive-css/12-clamping-values#clamping-values]
- `vmin`/`vmax` follow the shorter/longer viewport dimension; a good use is
  `border-radius: 100vmax` for perfectly round ends at any size.
  [src: css-for-js/05-responsive-css/11-viewport-units#vmin-and-vmax]
- A placeholder is not a label: it disappears when typed into, breaking
  autofill review and screen readers. Use a real `<label>` plus a placeholder
  that shows an example. [src: css-for-js/05-responsive-css/17-fluid-design#advanced-flex-techniques]
- The pure-grey look is dull: tint your grays with a hue (the course platform's
  "black" is a dark desaturated blue), and give extremes higher saturation
  than midtones so a shade scale looks consistent.
  [src: video:541403603@0:55] [src: video:541403603@2:12]
- Chrome devtools shows contrast ratios on hover; aim above 4.5 with margin
  rather than sitting on the threshold.
  [src: video:541404352@3:49] [src: video:541404352@4:53]

## Exercises worth redoing

- Stacked cards with a single `--spacing` variable:
  [src: css-for-js/05-responsive-css/08-css-variables#stacked-cards]
- Color theme (hue fragments) and dark mode:
  [src: css-for-js/05-responsive-css/09-variable-fragments#color-theme]
  [src: css-for-js/05-responsive-css/09-variable-fragments#dark-mode]
- Art project (calc plus `--index`): [src: css-for-js/05-responsive-css/10-calc#art-project]
- Max-height hero: [src: css-for-js/05-responsive-css/12-clamping-values#max-height-hero]
- Fluid heading and fluid spacing, plus the additional challenges:
  [src: css-for-js/05-responsive-css/16-fluid-calculator#fluid-heading]
  [src: css-for-js/05-responsive-css/16-fluid-calculator#fluid-spacing]
  [src: css-for-js/05-responsive-css/16-fluid-calculator#additional-challenges]

## Sources

kb/courses/css-for-js/00-recap/06-units.md,
kb/courses/css-for-js/05-responsive-css/{08-css-variables, 09-variable-fragments,
10-calc, 11-viewport-units, 12-clamping-values, 14-responsive-typography,
15-fluid-typography, 16-fluid-calculator, 17-fluid-design}.md,
kb/courses/wham/animation-primer/03-custom-properties.md;
kb/videos/{541345681, 541403603, 541404352, 543299854, 538442101, 541122010,
542677796, 542686563, 540293591}.md
