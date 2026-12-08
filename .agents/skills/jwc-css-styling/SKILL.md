---
name: jwc-css-styling
description: "CSS styling rules from Josh W Comeau's 'CSS for JavaScript Developers' and 'Joy of React': component-scoped CSS (styled-components, CSS Modules), units, CSS variables and tokens, clamp, selectors and :has(), typography and web fonts, color and contrast, gradients, shadows, focus rings, scroll snap. Use when writing or reviewing styles (CSS, styled-components, CSS Modules, Tailwind) for components, themes, buttons, inputs or cards, or when debugging 'parent styles leak into children', '--width variable does nothing', 'text-overflow ellipsis not working', 'outline: none removed the focus ring', 'gradient looks grey', 'border-radius makes ovals', '100vh overflows on mobile', 'iOS zooms into inputs'. Layout belongs to jwc-css-layout, motion to jwc-animation, component APIs to jwc-react-patterns."
---

# jwc-css-styling

Opinionated styling rules from Josh W Comeau's courses, restated for use while
coding. Each rule has a *why* and a citation into the course knowledge base; rule ids and the KB live in the Josh-W-Comeau harvest project on the author's main machine (not bundled).
Load a reference file only when the task touches that area.

Scope: everything about how things look and read. Not here: box model,
flow/flex/grid, positioning, responsive layout (`jwc-css-layout`); transitions,
keyframes, springs, scroll-driven motion (`jwc-animation`); component props,
hooks, context (`jwc-react-patterns`).

## Rules index

Component-scoped CSS (`references/component-styles.md`)
- styled-1 scoped tool, fixed methodology; CSS Modules in RSC/Next, styled-components in client React
- styled-2 one class per element, never `.parent > child`; nest only from `&`
- styled-3 one global file: reset, box-sizing, tag defaults, tokens; `!important` only vs vendors
- styled-4 dynamic values through `style={{ '--x': v + 'px' }}`; interpolation for non-values
- styled-5 few props, one-offs by composition, forward `className`; `styles[variant]`
- styled-6 contextual styles live in the child (`${Parent} &`); sibling state `${Native}:focus + &`
- styled-7 semantic tag first, role names, `as` prop, flourishes in `::before`
- styled-8 unstyled primitives; hidden native `<select>` with `opacity: 0`

Units, variables, fluid values (`references/units-variables-fluid.md`)
- vars-1 `rem` for type, `px` for padding/borders, `em` rarely; never resize `html`
- vars-2 tokens on `html`, knobs on the component, `var(--x, fallback)`
- vars-3 media queries re-assign variables, not properties
- vars-4 `calc` for intent; `clamp(500px, 65%, 800px)` + `max-width: 100%`; `min()`/`max()`
- vars-5 no `100vw`; `100vh` then `svh`/`dvh`; `100vmax` radii
- vars-6 body text fixed >= 1rem, inputs 1rem; headings `clamp(rem, vw + rem, rem)`

Selectors and debugging (`references/selectors-debugging.md`)
- select-1 style unauthored content by container; `>` only to stop inheritance; `:*-of-type`
- select-2 `::` always; `::before/::after` decorative only; placeholder is not a label
- select-3 `:has()` for focus rings, global flags, previous sibling; guard with `@supports`
- select-4 devtools Styles pane: crossed-out, inactive hints, `:hov`, swatch contrast

Typography (`references/typography.md`)
- type-1 `line-height >= 1.5`, `max-width: 50ch`, `text-align` for text, `strong/em`, `text-transform`
- type-2 `overflow-wrap: break-word`, `hyphens: auto` needs `lang`; don't chase pixel parity
- type-3 ellipsis trio; `-webkit-line-clamp` + `overflow: hidden` + `align-self: flex-start`
- type-4 columns + `break-inside: avoid`, `text-indent`, drop cap; floats only for wrapping

Color and gradients (`references/colors-gradients.md`)
- color-1 `hsl(H S% L% / a)` default; `oklch` after an HSL fallback
- color-2 tinted grey scale + semantic tokens; dark mode = one media query on tokens
- color-3 aim 5.5-7 contrast; tooltip, then sample; eased scrim + text-shadow over photos
- color-4 never color alone; differ in lightness; simulate deficiencies
- color-5 `accent-color` for native controls; `::selection` via variables
- color-6 stops, hints, hard edges, layering, conic seam, midpoint stops vs dead zones

Web fonts and icons (`references/fonts-icons.md`)
- font-1 stacks end in a generic family; system stack in a variable on `html`
- font-2 self-host woff2 subsets, a real face per weight, variable font for 3+ weights
- font-3 `font-display: fallback`; metric-matched fallback face; test throttled
- font-4 SVG icon library, visually-hidden label, `svg { display: block }`

Filters, radius, shadows (`references/filters-shadows-radius.md`)
- shadow-1 `filter: brightness()` hover; blur is costly and not hidden from AT; frosted glass needs a tint
- shadow-2 px radii; concentric nested radii; `100vmax` pills
- shadow-3 `box-shadow` vs `drop-shadow` (on a wrapper for clip-path) vs `text-shadow`
- shadow-4 one light source, elevation ramp, layered shadows, hue-tinted alpha color, tokens

Focus, pointer, scrolling, polish (`references/ux-details.md`)
- detail-1 no `outline: none`; `:focus-visible` + `outline-color`/`offset`; `:focus-within`
- detail-2 44px hit areas via `::after`; `pointer-events: none/auto` host and child
- detail-3 smooth scroll gated and opt-in; `scroll-margin-top`; `scrollbar-gutter: stable`; sized images
- detail-4 scroll snap carousels; subtle scrollbars in `pointer: fine`
- detail-5 `clip-path: polygon()` ordered points, equal counts to animate
- detail-6 optical alignment: negative margins for text-box space, `transform` nudges

## How to apply

Writing styles
1. Pick the semantic element, then the component (styled-7); every element
   gets its own class or styled component (styled-2); contextual overrides go
   in the child (styled-6).
2. Values: `rem` for text and text-driven sizes, `px` for padding/borders;
   tokens on `html`, dynamic values as custom properties with units
   (vars-1, vars-2, styled-4).
3. Colors in HSL from the token scale; check contrast against each background
   and add a non-color cue (color-1..4). Shadows share one light source and a
   hue-tinted color (shadow-4).
4. Text: `line-height 1.5`, `50ch`, wrapping and truncation rules (type-1..3);
   fonts self-hosted with `font-display: fallback` (font-2, font-3).
5. Interactive polish: never remove outlines (detail-1), 44px targets
   (detail-2), scroll properties gated by preference and pointer (detail-3,
   detail-4). Any transition or keyframe: switch to `jwc-animation`.

Reviewing styles (grep targets)
- `outline: none` / `outline: 0` without a replacement -> detail-1
- `.x > p`, `.x p`, nested Sass selecting other elements in a component -> styled-2
- `style={{ width` / `--var: 250` without a unit -> styled-4
- `font-size: 14px`, `html { font-size: 20px }` -> vars-1, vars-6
- `100vw`, `100vh` alone -> vars-5
- `#hex`/`rgb(` in theme files, `black` shadows -> color-1, shadow-4
- `text-overflow: ellipsis` without `nowrap` + `overflow: hidden` -> type-3
- `font-display: swap`, Google Fonts `<link>` -> font-2, font-3
- `:focus {` styling without `:focus-visible` -> detail-1
- `border-radius: 50%` on a non-square, equal radii on nested boxes -> shadow-2
- `box-shadow` on a tooltip with a tip, or on a `clip-path` element -> shadow-3

## Debug recipes

- Parent's styles hit a child passed as `children`: styled-2.
- "Which CSS applies here?" needs a project search: styled-3, select-4.
- CSS variable set from React does nothing: missing unit (styled-4) or set on
  a sibling, not an ancestor (vars-2); `*` declaring it blocks inheritance.
- `text-overflow: ellipsis` shows nothing, or `line-clamp` shows all lines: type-3; inside a flex row the
  item will not shrink below its longest word, so also try `min-width: 0` (jwc-css-layout flex-4)
  [src: video:506531531@0:00].
- `hyphens: auto` ignored: no `lang` on `<html>`, Firefox skips capitals (type-2).
- Font flashes/shifts, headings in a different family than body: font-3. Metric-matched fallback still
  costs 1px per line or rewraps: Chrome rounds ascent/descent, nudge the overrides up and verify with
  `line-height: normal` (font-3).
- Fake-looking bold: no face for that weight (font-2); to reproduce it, one `font-weight: 400` face (font-2).
- `100vw` overflow invisible in headless or overlay-scrollbar runs: simulate the scrollbar (vars-5).
- Grey band in a gradient, hard line where a scrim starts: color-6.
- Oval corners, fat wedge in nested corners: shadow-2.
- Shadow missing on a tooltip tip or clipped shape: shadow-3.
- Hover color does not transition on a gradient button: shadow-1.
- Scrollbar appears and content jumps: detail-3 (verify with element rects, not `clientWidth`). An in-box
  table-of-contents link scrolls the whole page: detail-3 (nested scroller). Snap not firing in a sandbox
  iframe: click into it first (detail-4).
- Hover state stuck after a tap: ungated `:hover`; test in a touch context (detail-2, jwc-css-layout responsive-4).
- A later class rule loses to an `all: revert` reset: `:is()` specificity (select-1).
- Mobile page overflows at `100vh`; inputs zoom on iOS: vars-5, vars-6.
- Clicks pass through / are blocked by an overlay: detail-2.

## References (read on demand)

- `references/component-styles.md`: styled-1..8 with idioms for both
  styled-components and CSS Modules, GlobalStyles skeleton, variant map,
  `${Parent} &`, hidden-native select.
- `references/units-variables-fluid.md`: vars-1..6, fluid clamp derivation,
  dark-mode token skeleton, Safari clamp gotcha.
- `references/selectors-debugging.md`: select-1..4, `:has` recipes, devtools
  workflow, platform focus quirks.
- `references/typography.md`: type-1..4, wrapping/truncation idioms, columns,
  drop cap, masonry limits, floats and shapes.
- `references/colors-gradients.md`: color-1..6, palette shape, contrast
  workflow, gradient geometry and dead zones.
- `references/fonts-icons.md`: font-1..4, `@font-face` skeletons, display
  periods, variable fonts, Google Fonts range URLs.
- `references/filters-shadows-radius.md`: shadow-1..4, glow recipe, radius
  math, shadow tool matrix, elevation ramp.
- `references/ux-details.md`: detail-1..6, tap-target and pointer-events
  idioms, scroll CSS, clip-path reveals, optical alignment method.

Full notes with exercises (sibling skill `jwc-course-notes`, installed next to this one): `jwc-course-notes/topics/{css-components-and-styled-components,
css-units-variables-and-fluid-values,css-selectors-and-debugging,
typography-and-text-layout,web-fonts-and-icons,colors-and-gradients,
filters-shadows-and-radius,scrolling-focus-and-ux-details}.md`.
