---
topic: filters-shadows-and-radius
title: "Filters, backdrop filters, border-radius (nested, circular), box shadows and shadow design"
courses: [css-for-js]
lessons:
  - css-for-js/09-little-big-details/00-introduction
  - css-for-js/09-little-big-details/01-filters
  - css-for-js/09-little-big-details/01.01-color-manipulation
  - css-for-js/09-little-big-details/01.02-blur-filter
  - css-for-js/09-little-big-details/01.03-backdrop-filters
  - css-for-js/09-little-big-details/02-radius
  - css-for-js/09-little-big-details/02.01-nested-radius
  - css-for-js/09-little-big-details/02.02-circular-radius
  - css-for-js/09-little-big-details/03-shadows
  - css-for-js/09-little-big-details/03.01-contoured-shadows
  - css-for-js/09-little-big-details/03.02-single-sided-shadows
  - css-for-js/09-little-big-details/03.03-inset-shadows
  - css-for-js/09-little-big-details/03.04-shadow-exercises
  - css-for-js/09-little-big-details/03.05-shadow-design
videos: [590574769, 589052523, 585974320]
related: [colors-and-gradients, scrolling-focus-and-ux-details, css-transforms-transitions-and-performance]
skill: jwc-css-styling
status: draft
---

# Filters, backdrop filters, border-radius, box shadows and shadow design

## Mental model

- This material is the cosmetic half of the course's last module: effects
  chosen for beauty and depth, but still held to usability standards.
  [src: css-for-js/09-little-big-details/00-introduction]
- `filter` exposes a dozen or so SVG filter operations as simple CSS
  functions (`blur()`, `brightness()`, `drop-shadow()` ...). They apply to the
  element and everything inside it, not only images, and several can be
  chained by separating them with spaces.
  [src: css-for-js/09-little-big-details/01-filters]
  [src: css-for-js/09-little-big-details/01.01-color-manipulation]
- `filter` changes the element itself; `backdrop-filter` changes whatever is
  painted *behind* it, which is what makes frosted-glass headers possible.
  [src: css-for-js/09-little-big-details/01.03-backdrop-filters]
- `border-radius` is really eight numbers: a horizontal and a vertical radius
  for each of four corners (`h1 h2 h3 h4 / v1 v2 v3 v4`, clockwise from the
  top-left). A single value is copied into all eight. A percentage resolves
  horizontally against the width and vertically against the height, which is
  why it yields ovals on non-square boxes.
  [src: css-for-js/09-little-big-details/02-radius#percentages]
  [src: css-for-js/09-little-big-details/02-radius#full-shorthand-syntax]
- The radius algorithm refuses to let neighbouring corners overlap; oversized
  values are scaled down proportionally, so "too big" is a legal, spec-defined
  input that produces perfectly round ends.
  [src: css-for-js/09-little-big-details/02.02-circular-radius]
- Three shadow tools with different geometry: `box-shadow` follows the
  rectangular (rounded) box and adds spread and `inset`; `filter: drop-shadow`
  follows the painted, non-transparent pixels of the element plus its
  descendants and uses Gaussian blur (softer, no spread); `text-shadow` only
  touches glyphs. [src: css-for-js/09-little-big-details/03-shadows#tools-of-the-trade]
  [src: css-for-js/09-little-big-details/03.01-contoured-shadows]
- Shadows signal elevation: bigger and softer means higher. Used as a system
  they add depth and steer attention to the "closest" element; used one at a
  time they just look like blurry borders.
  [src: css-for-js/09-little-big-details/03.05-shadow-design#why-even-use-shadows]
  [src: css-for-js/09-little-big-details/03.05-shadow-design#creating-a-consistent-environment]

## Rules of thumb

### Filters and backdrop filters

1. For hover/focus highlights on buttons and cards, animate
   `filter: brightness(...)` (optionally with `hue-rotate()`) instead of
   swapping `background-color`. Why: it works on gradients and background
   images that a color swap cannot transition, and it is often GPU-accelerated.
   Chain filters with spaces and transition the `filter` property.
   [src: css-for-js/09-little-big-details/01.01-color-manipulation]
   [src: css-for-js/09-little-big-details/01.01-color-manipulation#hue-rotation]
2. Treat `blur()` as an expensive effect: test it on low-end devices before
   shipping, and keep blurred areas small. Why: blurring is costly even with
   hardware acceleration. [src: css-for-js/09-little-big-details/01.02-blur-filter]
3. When blur hides something with real meaning (a quiz answer, a spoiler), add
   `aria-hidden` to it and remove the blur and the attribute together. Why: the
   blur is purely visual, a screen reader still announces the content.
   [src: css-for-js/09-little-big-details/01.02-blur-filter]
4. To get a crisp edge on a blurred image, put `overflow: hidden` on the
   parent and move the `border-radius` to that parent too. Why: blur bleeds
   outside the box, and clipping the parent also keeps the rounded corners
   sharp. [src: css-for-js/09-little-big-details/01.02-blur-filter]
5. For a color-matched glow behind a photo or gradient: render a second copy
   absolutely positioned underneath, `filter: blur(~40px)`, then make it
   stronger with `transform: scale(1.3+)` rather than a bigger blur. Add a faint
   `drop-shadow` to the foreground copy to separate the layers, and shift or
   rotate the blurry copy so the glow is uneven. Why: a larger blur radius makes
   the effect fainter, scaling makes it more present.
   [src: video:590574769@0:50] [src: video:590574769@1:57] [src: video:590574769@3:16]
   [src: css-for-js/09-little-big-details/01.02-blur-filter#blurred-glow]
6. For frosted glass (sticky headers, overlays) use `backdrop-filter: blur()`
   plus the `-webkit-` prefixed twin, and always add a semi-opaque background
   color. Why: the blur alone can leave text unreadable over busy content;
   the tint guarantees contrast. Any filter function works here, and they chain.
   [src: css-for-js/09-little-big-details/01.03-backdrop-filters]
   [src: css-for-js/09-little-big-details/01.03-backdrop-filters#the-tip-of-the-iceberg]

### Border radius

7. Use pixel (or rem) radii for "equal rounded corners" on rectangles; reach
   for percentages only when you want the corner to scale with the box (50% for
   a circle on a square, an ellipse otherwise). Why: a percentage is computed
   per axis, so 10% on a 300x150 box gives ovals, not circles.
   [src: css-for-js/09-little-big-details/02-radius#percentages]
8. When rounding a child inside a rounded, padded parent, make the radii
   concentric: outer = inner radius + padding, or inner = outer - padding.
   Drive both from CSS variables with `calc()` so they cannot drift. Why:
   identical radii on both layers leave a visibly fat wedge at the corners;
   sharing a center gives a constant-thickness ring. Do not tune by eye.
   [src: css-for-js/09-little-big-details/02.01-nested-radius]
9. For pills and always-circular ends on boxes whose size you do not know,
   set an absurdly large radius (`5000px`) or `100vmax`. Uneven huge values
   (`5000px 5000px 1000px 1000px`) keep their ratio, so top and bottom corners
   stay circular but differently sized. Why: the spec clamps oversized radii
   proportionally, so this is reliable, not a hack. `50px` is only right when the
   height is 100px.
   [src: css-for-js/09-little-big-details/02.02-circular-radius]
   [src: css-for-js/09-little-big-details/02.02-circular-radius#asymmetric-circles]
   [src: css-for-js/09-little-big-details/02.02-circular-radius#using-vmax-instead]
10. For organic blob shapes use the full eight-value `a b c d / e f g h`
    syntax, generated with a visual tool; note that such tools can need a
    pointer and may not be keyboard accessible, so paste the result and keep
    the component itself ordinary.
    [src: css-for-js/09-little-big-details/02-radius#blobby-shapes]

### Shadows

11. Pick the shadow tool by geometry. `box-shadow` for rectangular cards,
    spread and inset. `filter: drop-shadow` when the shadow must follow
    transparent images, protrusions (a tooltip's tip), child elements spilling
    out, clipped shapes, or a group of siblings. `text-shadow` to lift light text
    off a light background. Why: `box-shadow` always shadows the box and will
    expose the join between a tooltip body and its arrow.
    [src: css-for-js/09-little-big-details/03-shadows#tools-of-the-trade]
    [src: css-for-js/09-little-big-details/03.01-contoured-shadows]
    [src: video:589052523@0:00]
    Test `drop-shadow` in Safari; it occasionally glitches there while
    `box-shadow` does not.
    [src: css-for-js/09-little-big-details/03.01-contoured-shadows]
12. Write shadow colors as `hsl(... / alpha)`, never plain `black`. Why: solid
    black is far too aggressive; transparent hues let the background through
    (see rule 18 for tinting).
    [src: css-for-js/09-little-big-details/03-shadows#box-shadow]
13. To shadow a tight group of boxes without overlapping darkened seams, put
    one `drop-shadow` on the wrapper (grid/flex parent) instead of a
    `box-shadow` on each child. Why: the filter shadows the combined silhouette
    once. [src: css-for-js/09-little-big-details/03.01-contoured-shadows]
14. For a shadow on one side only, use `box-shadow` with a negative spread equal
    to the blur and an offset in the direction you want
    (`0 12px 8px -8px`). Tie blur and spread together with a custom property.
    Why: blur makes the shadow spill on all sides, negative spread shrinks
    it back; `drop-shadow` has no spread argument.
    [src: css-for-js/09-little-big-details/03.02-single-sided-shadows]
15. For a recessed "moat" around an inner panel: `inset` shadow on the wrapper,
    an identical (non-inset) shadow on the child, `overflow: hidden` on the
    wrapper, and nested radii (rule 8). Why: a big blur on the child would
    otherwise leak past the wrapper and break the illusion of a carved channel.
    The same pairing (inset on the lower layer, matching outer shadow on the
    layer flush with it, same offsets) sells a cut-paper look.
    [src: css-for-js/09-little-big-details/03.03-inset-shadows]
    [src: video:585974320@1:49] [src: video:585974320@3:08]
16. Give the whole app one light source: every shadow uses the same
    horizontal:vertical offset ratio (e.g. 1:2). Raise elevation by increasing
    offsets together and the blur, while *decreasing* opacity. Why: nearer to the
    surface means tight, dark; further away means displaced, fuzzy, fainter.
    Shadows crafted independently look like inconsistent blurry borders.
    [src: css-for-js/09-little-big-details/03.05-shadow-design#creating-a-consistent-environment]
17. For realistic shadows, stack several `box-shadow` layers whose offset and
    blur double each step, each at low alpha, instead of one big shadow.
    Do not animate a layered shadow and keep the layer count modest. Why: each
    layer is another blur pass, and a single blur looks flat.
    [src: css-for-js/09-little-big-details/03.05-shadow-design#layering]
18. Tint shadows to the background hue instead of gray or black: same hue,
    reduced saturation and lightness (the course's example shifts to
    `hsl(220deg 60% 50% / a)` on a blue page). Why: transparent black
    desaturates what it covers and reads washed out; a fully saturated dark
    version reads as a glow. Saturation is relative to available pigment, so
    when lightness moves away from 50% the saturation number has to be lowered
    to keep the same vividness.
    [src: css-for-js/09-little-big-details/03.05-shadow-design#color-matched-shadows]
19. On dark backgrounds use much higher shadow opacity with a darker tint of the
    background; on near-black backgrounds skip shadows and separate surfaces
    another way. Why: a faint shadow disappears against dark colors.
    [src: css-for-js/09-little-big-details/03.05-shadow-design#putting-it-all-together]
20. In a design system, define a few named elevations as tokens whose color is
    a CSS variable (`--shadow-color`) and re-set that variable wherever the
    background hue changes, so children inherit a matching tint. Why: tokenised
    shadows stay consistent without hand-tuning each use.
    [src: css-for-js/09-little-big-details/03.05-shadow-design#fitting-into-a-design-system]
21. When imitating physical objects, soften the details: a 1px radius on
    "paper" layers, `display: block` on photos (inline images leave stray gap
    at the bottom), `drop-shadow` for non-rectangular stickers (a `box-shadow`
    would shadow the emoji's box). Why: nothing physical has a mathematically
    perfect corner or a shadow shaped like its bounding box.
    [src: video:585974320@4:23] [src: video:585974320@5:39] [src: video:585974320@6:55]
    [src: css-for-js/09-little-big-details/03.04-shadow-exercises#scrapbooking]

## Patterns

```css
/* 1. Hover lift without touching gradients */
.btn { transition: filter 600ms; }
.btn:hover, .btn:focus-visible { filter: brightness(130%); transition: filter 250ms; }

/* 4. Crisp-edged blur reveal */
.thumb { overflow: hidden; border-radius: 8px; }
.thumb img { filter: blur(6px); }
```

```css
/* 8. Concentric radii */
.card {
  --inner: 16px; --pad: 8px;
  padding: var(--pad);
  border-radius: calc(var(--inner) + var(--pad));
}
.card img { border-radius: var(--inner); }
```

```css
/* 9. Pill that survives any size */
.pill { border-radius: 100vmax; }

/* 14. Bottom-only shadow */
.panel {
  --blur: 8px;
  box-shadow: 0 12px var(--blur) calc(var(--blur) * -1) hsl(220deg 40% 20% / 0.35);
}
```

```css
/* 15/16. Layered, hue-matched shadow (same 1:2 ratio) */
.raised {
  box-shadow:
    1px 2px 2px hsl(220deg 60% 50% / 0.33),
    2px 4px 4px hsl(220deg 60% 50% / 0.33),
    4px 8px 8px hsl(220deg 60% 50% / 0.33);
}
```

```css
/* 5. Glow behind a gradient/photo */
.glow  { position: absolute; filter: blur(40px); transform: scale(1.3) translateX(5%); }
.front { position: relative; filter: drop-shadow(0 0 10px hsl(0deg 0% 0% / 0.2)); }
```

## Gotchas

- Percent radius on a non-square box gives an ellipse, and 50% on a rectangle
  gives an ellipse, not a pill. [src: css-for-js/09-little-big-details/02-radius#percentages]
- `drop-shadow()` and `box-shadow()` do not produce identical shadows for the
  same numbers: the filter's third value is a Gaussian standard deviation and
  looks softer, so rematch visually when swapping them.
  [src: css-for-js/09-little-big-details/03-shadows#filter-drop-shadow]
- `drop-shadow` has no spread argument and no `inset`; single-sided and inner
  shadows are `box-shadow`-only.
  [src: css-for-js/09-little-big-details/03.02-single-sided-shadows]
  [src: css-for-js/09-little-big-details/03.03-inset-shadows]
- A tooltip built from a positioned, translated tip can show a one-pixel seam
  between body and tip (sub-pixel rounding). Setting the tip's offset to 1px so
  the shapes overlap hides it; nobody sees a 1px inset when colors match.
  [src: video:589052523@1:00]
- Blurring does not hide anything from assistive tech (rule 3); heavy blur
  radii are also costly. [src: css-for-js/09-little-big-details/01.02-blur-filter]
- `hue-rotate` on emoji only tints the system's own emoji set; other platforms
  render different colors. [src: css-for-js/09-little-big-details/01.01-color-manipulation#hue-rotation]
- Pairing `filter: drop-shadow` with `clip-path` on the same element clips the
  shadow away; see the clip-path section of
  `scrolling-focus-and-ux-details`. [src: css-for-js/09-little-big-details/08.03-with-shadows]

## Exercises worth redoing

- Tooltip with shadow: switch from `box-shadow` to `drop-shadow` so the tip is
  included. [src: css-for-js/09-little-big-details/03.04-shadow-exercises#tooltip-with-shadow]
- Scrapbooking: inset + outer shadow pair, sticker with `drop-shadow`,
  responsive 90%/500px wrapper. [src: css-for-js/09-little-big-details/03.04-shadow-exercises#scrapbooking]
- Re-derive nested radii with `calc()`; build a pill with `100vmax`; build a
  blur glow around a gradient circle (lesson 01.02).
- Interactive shadow demos in the lessons (ShadowDemo, ShadowComparisonDemo,
  RadiusDemo) have no text equivalent in the KB; the rules above describe
  their conclusions.

## Sources

- kb/courses/css-for-js/09-little-big-details/00-introduction.md
- kb/courses/css-for-js/09-little-big-details/01-filters.md
- kb/courses/css-for-js/09-little-big-details/01.01-color-manipulation.md
- kb/courses/css-for-js/09-little-big-details/01.02-blur-filter.md
- kb/courses/css-for-js/09-little-big-details/01.03-backdrop-filters.md
- kb/courses/css-for-js/09-little-big-details/02-radius.md
- kb/courses/css-for-js/09-little-big-details/02.01-nested-radius.md
- kb/courses/css-for-js/09-little-big-details/02.02-circular-radius.md
- kb/courses/css-for-js/09-little-big-details/03-shadows.md
- kb/courses/css-for-js/09-little-big-details/03.01-contoured-shadows.md
- kb/courses/css-for-js/09-little-big-details/03.02-single-sided-shadows.md
- kb/courses/css-for-js/09-little-big-details/03.03-inset-shadows.md
- kb/courses/css-for-js/09-little-big-details/03.04-shadow-exercises.md
- kb/courses/css-for-js/09-little-big-details/03.05-shadow-design.md
- kb/videos/590574769.md, 589052523.md, 585974320.md
