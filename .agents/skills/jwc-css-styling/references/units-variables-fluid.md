# Units, variables and fluid values reference (jwc-css-styling, vars-1..6)

Lesson sources: harvest-project KB (not bundled). Topic note:
`jwc-course-notes/topics/css-units-variables-and-fluid-values.md`.

## vars-1 Units

| Use | Unit | Why |
| --- | --- | --- |
| font-size, input height, measure (`ch`) | `rem` | follows the user's default size, predictable multiple of 16 [src: css-for-js/00-recap/06-units#rems] |
| padding, borders, icon gutters, shadows | `px` | should not grow with text; see box-1 in jwc-css-layout |
| spacing that must track the element's own text | `em` | compounds through nesting, so rarely [src: css-for-js/00-recap/06-units#ems] |
| sizes relative to the parent box | `%` | [src: css-for-js/00-recap/06-units#percentages] |

```css
h2 { font-size: calc(24 / 16 * 1rem); }   /* think px, emit rem */
```
Conflict: the Units recap shows `html { font-size: 120% }`; the responsive
typography lesson says do not change the root size. Follow the later lesson;
`%` is the only acceptable form if you must.
[src: css-for-js/05-responsive-css/10-calc#unit-conversion]
[src: css-for-js/05-responsive-css/14-responsive-typography#body-text]
Figma sizes are pixels: convert type with `${18 / 16}rem`. [src: video:501960758@2:21]

## vars-2 Scope and fallbacks

- A custom property is a property that inherits; "global" just means declared
  on `html`. A value set on a sibling or child never reaches the parent.
  [src: css-for-js/05-responsive-css/08-css-variables#not-global]
- `*` declares the variable on every element, so ancestor overrides are not
  inherited; use `html`. [src: css-for-js/06-typography-and-media/11-variable-fonts#site-footer]
- `var(--x, 16px)`: undefined leaves the property empty (inherited value), not
  your default. [src: css-for-js/05-responsive-css/08-css-variables#default-values]
- `@property { inherits: false }` stops inheritance for one variable.
- JS: `el.style.setProperty('--x', ...)`; every reader updates (reactive, unlike
  Sass). [src: css-for-js/05-responsive-css/08-css-variables#reactive-properties]
  [src: wham/animation-primer/03-custom-properties#accessing-in-javascript]
- Fragments: `border: var(--w) var(--style)`; the composed value must be valid.
  [src: css-for-js/05-responsive-css/09-variable-fragments]

## vars-3 Responsive through variables

```css
main { --spacing: 8px; padding: var(--spacing); gap: var(--spacing);
       border-radius: calc(var(--spacing) / 2 + 2px); }
@media (min-width: 500px) { main { --spacing: 32px; } }

@media (pointer: coarse) { html { --min-tap-height: 44px; } }
.input { min-height: var(--min-tap-height, 32px); }
```
[src: css-for-js/05-responsive-css/08-css-variables#stacked-cards]
[src: css-for-js/05-responsive-css/08-css-variables#responsive-values]
[src: video:541345681@3:03]

Dark mode and hue fragments: see color-2 in `colors-gradients.md`.

## vars-4 calc, clamp, min, max

```css
.column { width: clamp(500px, 65%, 800px); max-width: 100%; margin-inline: auto; }
.hero   { min-height: min(80vh, 500px); }
.pad    { padding: clamp(16px, 5vw, 64px); }
.dot    { background: hsl(calc(var(--index) * -7deg) 100% 50%);
          animation-delay: calc(var(--index) * 100ms); }
```
- A bare `min-width: 500px` overflows phones even at exactly 500px (body
  margin); the clamp version has two caps and no magic number.
  [src: css-for-js/05-responsive-css/12-clamping-values#clamping-values]
- `min-height: min(80vh, 500px)` is a minimum, so content can still grow.
  [src: css-for-js/05-responsive-css/12-clamping-values#max-height-hero]
- No nested `calc` inside `clamp/min/max`.
  [src: css-for-js/05-responsive-css/15-fluid-typography#fluid-typography]
- Hue is circular: negative and >360 inputs are valid.
  [src: css-for-js/05-responsive-css/10-calc#calculating-colors-and-gradients]

## vars-5 Viewport units

```css
.screen { height: 100vh; height: 100svh; }   /* or 100dvh to track the live viewport */
.pill   { border-radius: 100vmax; }
```
- `vw` ignores the desktop scrollbar (~15px overflow); `vh` is the largest
  mobile viewport (overflow on first load). `lvh` = legacy `vh`, `svh` =
  smallest, `dvh` = dynamic.
  [src: css-for-js/05-responsive-css/11-viewport-units#the-desktop-scrollbar-issue]
  [src: css-for-js/05-responsive-css/11-viewport-units#the-mobile-height-issue]
- If an exact viewport height is not essential, pass percentages down (`height: 100%` on `html`, `body`,
  root; `min-height: 100%` on the wrapper) or design fluidly so nothing must fill the viewport. Avoid JS
  `vh` buggyfills: they can break when browsers update and the bug is hard to trace.
  [src: css-for-js/05-responsive-css/11-viewport-units#the-mobile-height-issue] [src: css-for-js/01-rendering-logic-1/11-height]
- Catalog QA: never demo or test the `100vw` overflow with a real scrollbar;
  headless Chromium hides scrollbars and overlay-scrollbar platforms show
  none. Simulate it: a size container as the "viewport", a drawn scrollbar
  column, `cqw` standing in for `vw`.
- Conflict: Module 1 says `svh`, Module 5 says `dvh`. Both after a `vh`
  fallback: `svh` for boxes that must never overflow, `dvh` where the box
  should resize with the browser chrome.

## vars-6 Responsive and fluid typography

```css
h1 { font-size: clamp(1.5rem, 4vw + 1rem, 3rem); }
/* 24px at 700px -> 48px at 1000px: slope 24/300 = 8vw, offset 24 - 56 = -32px */
h2 { font-size: clamp(1.5rem, 8vw - 2rem, 3rem); }
input, select, textarea { font-size: 1rem; }
.nav { gap: clamp(1rem, 2.5vw + 0.5rem, 3rem); }
```
- Derivation: for size A at width W1 and B at W2, slope = (B-A)/(W2-W1) in
  `vw` (x100), the `rem` term shifts the line; keep the clamp minimum at
  least `1rem`. The video's "never between -1 and 1 rem" warning is
  superseded by the article correction. [src: video:541122010@2:33]
  [src: css-for-js/05-responsive-css/16-fluid-calculator#fluid-calculator]
- A subtracted `rem` shrinks as the user's font grows; the `rem` minimum
  guards it. Pure `vw` fails the 200% text-resize guideline.
  [src: css-for-js/05-responsive-css/15-fluid-typography#fluid-typography]
- Body text: same size on every device, do not scale it fluidly; captions
  and important small text may grow on narrow screens; fine print may not.
  [src: css-for-js/05-responsive-css/14-responsive-typography#body-text]
  [src: css-for-js/05-responsive-css/14-responsive-typography#smaller-text]
  [src: css-for-js/05-responsive-css/15-fluid-typography#use-responsibly]
- Safari computes `clamp()` with `vw` only when the element first appears;
  `min-height: 0vh` forces a refresh.
  [src: css-for-js/05-responsive-css/15-fluid-typography#fluid-typography]
- Breakpoints in `rem` when the layout depends on how much text fits
  (author's own call). [src: video:540293591@9:48]
- Fluid (flex-wrap + basis, container queries) vs responsive (media queries):
  fluid adapts to the container but gives no "am I wrapped?" hook; queries
  express intent; prefer the clear solution. Layout mechanics are in
  jwc-css-layout. [src: css-for-js/05-responsive-css/17-fluid-design#fluid-design]
  [src: css-for-js/05-responsive-css/17-fluid-design#advanced-flex-techniques]
