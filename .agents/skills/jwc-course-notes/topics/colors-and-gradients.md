---
topic: colors-and-gradients
title: "Color: formats, contrast and accessibility, selection/accent colors, linear/radial/conic gradients, easing gradients"
courses: [css-for-js]
lessons:
  - css-for-js/00-recap/05-color
  - css-for-js/09-little-big-details/04-colors
  - css-for-js/09-little-big-details/04.01-color-accessibility
  - css-for-js/09-little-big-details/04.02-selection-colors
  - css-for-js/09-little-big-details/04.03-accent-colors
  - css-for-js/09-little-big-details/05-gradients
  - css-for-js/09-little-big-details/05.01-linear-gradients
  - css-for-js/09-little-big-details/05.02-radial-gradients
  - css-for-js/09-little-big-details/05.03-conic-gradients
  - css-for-js/09-little-big-details/05.04-easing-gradients
  - css-for-js/09-little-big-details/05.05-gradient-exercises
  - css-for-js/09-little-big-details/05.06-gradient-dead-zone
videos: [609861139, 588847070, 589376461, 589543320, 591009953]
related: [filters-shadows-and-radius, react-server-rendering-nextjs-and-suspense]
skill: jwc-css-styling
status: draft
---

# Color: formats, contrast and accessibility, selection/accent colors, gradients

## Mental model

- Hex and RGB encode the same red/green/blue channel data (hex is base 16);
  neither tells you how to make a color "a bit less saturated". HSL splits a
  color into hue (an angle on a circular wheel), saturation (grey to vivid) and
  lightness (black to white), which maps to how people adjust color.
  [src: css-for-js/00-recap/05-color#color-formats] [src: video:609861139@1:17]
  [src: video:609861139@3:35]
- HSL is mathematically pure, not perceptually uniform: 50% lightness blue
  looks much darker than 50% yellow. Perceptual spaces (LAB/LCH/`oklch`) fix
  this and are now widely supported, but HSL stays the day-to-day default.
  [src: video:609861139@6:58] [src: css-for-js/00-recap/05-color#color-formats]
- Alpha is a fourth value after a slash, `hsl(340deg 100% 50% / 0.5)`: the slash
  separates groups, it is not division. [src: css-for-js/00-recap/05-color#transparency]
- Accessible color has two separate questions: enough contrast between text/UI
  and its background, and whether color-blind users can still tell things
  apart. Color also reaches unusual targets: selection highlights and native
  form-control accents. [src: css-for-js/09-little-big-details/04-colors]
  [src: css-for-js/09-little-big-details/04.01-color-accessibility]
- WCAG contrast ratios run from 1 to 21; minimums are 4.5 (normal text) and 3
  (large text) for AA, 7 and 4.5 for AAA. The formula is imperfect (it
  ignores that perception is non-linear); APCA is the planned successor.
  [src: css-for-js/09-little-big-details/04.01-color-accessibility#color-contrast]
- Gradients are `<image>` values (use `background-image`). Linear, radial and
  conic share color stops and hints; they differ in geometry: angle, center
  position, or rotation around a center.
  [src: css-for-js/09-little-big-details/05-gradients]
  [src: css-for-js/09-little-big-details/05.01-linear-gradients]
- By default CSS interpolates gradient colors by the shortest path through RGB,
  which passes through dull grey-ish "dead zones" for many color pairs, and
  interpolates linearly, which produces visible hard edges.
  [src: css-for-js/09-little-big-details/05.06-gradient-dead-zone]
  [src: css-for-js/09-little-big-details/05.04-easing-gradients]

## Rules of thumb

### Formats and palettes

1. Write colors in HSL (`hsl(200deg 100% 50%)`) rather than hex/RGB. Why:
   you can tweak a shadow or hover color by editing one number (drop
   saturation and lightness for a shadow), without a color picker.
   Use `oklch()` when you need wide-gamut vividness and accept ~8% of users
   falling back to an HSL declaration; `oklch` is uniform but its unbounded
   values are less intuitive.
   [src: css-for-js/00-recap/05-color#color-formats] [src: video:609861139@5:52]
2. Use keyword colors (`red`, `deeppink`) only in demos, never in a real theme.
   Why: you cannot derive shades from them and they are ambiguous.
   [src: video:609861139@0:00]
3. Build a palette of tokens: roughly 10 to 11 greys (100 to 900 scale leaves
   room to insert shades), plus primary, secondary and status colors each in
   light/normal/dark, so 25+ colors total. Prefer a battle-tested palette
   (Tailwind, Material) or a context-showing one (Happy Hues) over swatch
   generators. Why: real UIs need many shades, and five loose swatches give
   no guidance on where each goes.
   [src: css-for-js/05-responsive-css/09-variable-fragments#color-theme]
4. Tint greys with a hue instead of pure neutral, and make saturation higher
   at the extremes (very light, very dark) than in the middle. Why: it adds
   character, and equal saturation across a scale makes the midtone look
   the most vivid. [src: video:541403603@0:55] [src: video:541403603@2:12]
5. Check contrast of every palette token against its intended backgrounds.
   Why: even an "accessible" palette can be misused; some grey shades are
   meant only for borders or tints.
   [src: css-for-js/09-little-big-details/04.01-color-accessibility#color-contrast]

### Contrast and accessibility

6. Verify contrast with Chrome's inspector tooltip (works ~75% of the time),
   falling back to a contrast-checker tool with sampled hex values; for
   semi-transparent backgrounds, sample the rendered result with an eyedropper
   (or Figma). Why: the tooltip cannot always resolve a blended background.
   [src: css-for-js/09-little-big-details/04.01-color-accessibility#color-contrast]
   [src: video:588847070@2:05]
7. Aim comfortably above the threshold (about 5.5 to 7 for body text, higher
   over busy images), not exactly 4.5. Why: thresholds are minimums and the
   formula is imperfect; fix it by changing lightness in HSL, or change the
   background tint (for example 20% black instead of 20% white) to keep a
   color's saturation.
   [src: video:588847070@0:00] [src: video:588847070@1:16] [src: video:588847070@4:37]
8. For text over images, sample the worst-case pixels (glare, light areas),
   darken with a gradient overlay, and add a subtle zero-offset `text-shadow`
   (about 3px blur at 50% black) if still short. Why: a single measured
   spot is misleading on a busy photo.
   [src: css-for-js/09-little-big-details/04.01-color-accessibility#color-picking]
   [src: video:589376461@5:22] [src: video:589376461@7:26]
9. Never use color as the only signal (red/green status, two chart lines).
   Add a second cue such as dash pattern (`stroke-dasharray`), icon, label or
   hover. Why: roughly 5 to 10% of people have a color-vision deficiency;
   red and green look alike to most of them.
   [src: css-for-js/09-little-big-details/04.01-color-accessibility#color-blindness]
   [src: video:588847070@7:10] [src: video:588847070@8:25]
10. Simulate protanopia, deuteranopia, tritanopia and monochrome in the
    devtools Rendering panel when colors carry meaning, and pick pairs that
    differ in lightness as well as hue (red/yellow worked better than
    red/green). Why: lightness difference survives most deficiencies.
    [src: video:588847070@5:53]

### Selection and accent colors

11. Style text selection with `::selection { color; background-color }`
    and ensure the pair is high contrast. Why: a nice touch, but changing
    defaults can confuse less tech-literate or cognitively disabled users, so
    weigh your audience. [src: css-for-js/09-little-big-details/04.02-selection-colors]
12. For per-section selection colors drive `::selection` with custom
    properties (`color: var(--selection-color)`) declared globally and override
    the variables on sections, instead of `p::selection`. Why: Firefox and
    Safari did not inherit `::selection` styles to children (for example `<em>`
    in a styled paragraph), whereas variables inherit normally.
    [src: css-for-js/09-little-big-details/04.02-selection-colors#tweaking-selection-styles-by-element]
13. Use `accent-color` to theme native checkboxes, radios and sliders instead
    of rebuilding them. Why: it keeps native behaviour and accessibility,
    and it has been supported in all major browsers since 2022.
    [src: css-for-js/09-little-big-details/04.03-accent-colors]

### Gradients

14. Put several colors in one gradient and control spacing with percentages;
    give a stop two positions (`red 10% 20%`) for a hard band, and use a hint
    (`deeppink, 20%, gold`) to move the mid-blend point. Why: stops placed at
    the same position produce sharp lines, which is how you draw stripes, pie
    slices, and overlapping shapes.
    [src: css-for-js/09-little-big-details/05.01-linear-gradients]
    [src: css-for-js/09-little-big-details/05.01-linear-gradients#gradient-hints]
15. Remember direction conventions: linear default is `180deg` (top to bottom;
    `to right` = `90deg`); radial gradients list colors from the center
    outward and use `circle at X% Y%`; conic gradients use `from <angle> at
    <position>` and go clockwise. Why: confusion here is the usual cause of
    "inverted" results.
    [src: css-for-js/09-little-big-details/05.01-linear-gradients]
    [src: css-for-js/09-little-big-details/05.02-radial-gradients]
    [src: css-for-js/09-little-big-details/05.03-conic-gradients#gradient-angle-and-position]
    [src: video:589543320@4:39]
16. Layer gradients (comma separated) when at least one color is `transparent`
    in each layer, and write a hard edge as `transparent 49.99%, color 50%`.
    Why: transparent layers let lower ones show through; the 0.01% gap keeps
    the stops semantically distinct. Use `calc(180deg - 20deg)` for mirrored
    angles. [src: css-for-js/09-little-big-details/05.05-gradient-exercises#overlapping-shapes]
    [src: video:589543320@0:00] [src: video:589543320@2:06] [src: video:589543320@3:22]
17. End a conic gradient with its first color for a seamless look, or use
    adjacent stops for harsh pie slices. For a glow, move the center to the
    bottom edge (`from 90deg at 50% 100%`) so only the top half shows and
    colors are only needed from 50% to 100%. Why: conic gradients have a seam
    where start meets end.
    [src: css-for-js/09-little-big-details/05.03-conic-gradients#smoothing-it-out]
    [src: css-for-js/09-little-big-details/05.03-conic-gradients#edge-glow]
    [src: video:591009953@3:49] [src: video:591009953@5:08]
18. For overlay scrims (caption over a photo) use an easing gradient, not a
    plain two-color linear one: generate extra stops with an easing-gradients
    tool, and size the overlay with `%` of the container, not a fixed pixel
    height. Why: a linear fade from 0% to 85% opacity shows a visible
    hard edge where change begins; an `ease-in-out` curve hides it. Check
    contrast after tuning the curve, because the smoothest curve can
    be too faint where text sits.
    [src: css-for-js/09-little-big-details/05.04-easing-gradients]
    [src: video:589376461@3:18] [src: video:589376461@4:32] [src: video:589376461@6:29]
19. When a two-color gradient looks grey or muddy in the middle, add saturated
    midpoint colors that go around the color wheel (or generate them with a
    gradient generator that eases and interpolates in a better color space).
    Why: the default RGB shortest path crosses desaturated colors; more
    stops also remove "mini dead zones" and cost nothing in rendering.
    [src: css-for-js/09-little-big-details/05.06-gradient-dead-zone]
20. Use large `px` or `vmax` values for border-radius when you want circular
    corners with unequal sizes (for example `border-radius: 100vmax 100vmax
    10vmax 10vmax` on a glow card). Why: huge values clamp into a ratio, so
    corners stay circular at any size.
    [src: css-for-js/09-little-big-details/05.05-gradient-exercises#trophy-display]
    [src: video:591009953@2:32]

## Patterns

- Rule 1: `.thing { color: hsl(200deg 100% 50%); background: hsl(200deg 100% 50% / 0.2); }`
- Rule 1, shadow tone: `box-shadow: 0 8px 16px hsl(var(--hue) 40% 25% / 0.4);`
- Rule 3: `:root { --gray-100: hsl(270deg 20% 95%); --gray-900: hsl(270deg 15% 15%); }`
- Rule 12:
  `::selection { color: var(--selection-color); background: var(--selection-bg); }`
  `.dark-card { --selection-color: white; --selection-bg: hotpink; }`
- Rule 13: `input[type="checkbox"], input[type="radio"] { accent-color: hotpink; }`
- Rule 14, banded: `background: linear-gradient(90deg, deeppink 0% 33%, gold 33% 66%, teal 66%);`
- Rule 16, hill layers:
  `background: radial-gradient(circle at 100% 120%, var(--c1) 50%, transparent 50.01%), radial-gradient(circle at 20% 100%, var(--c2) 50%, transparent 50.01%);`
- Rule 17, pie chart: `border-radius: 50%; background: conic-gradient(deeppink 0 33.3%, gold 33.3% 66.7%, slateblue 66.7%);`
- Rule 17, edge glow: `background: conic-gradient(from 90deg at 50% 100%, hsl(220 80% 55%) 50%, hsl(220 100% 85%) 75%, hsl(220 80% 55%));`
- Rule 18, scrim: `figcaption { position: absolute; inset: auto 0 0; height: 50%; background: linear-gradient(to bottom, transparent, hsl(0 0% 0% / 0.85)); /* replace with eased stops */ text-shadow: 0 0 3px hsl(0 0% 0% / 0.5); }`

## Gotchas

- Hue 0 and 360 are the same; negative and over-360 hues are valid in
  `calc`. [src: css-for-js/05-responsive-css/10-calc#calculating-colors-and-gradients]
- IE needs the comma syntax and `hsla()`; the modern space-separated form
  with `/ alpha` is not supported there.
  [src: css-for-js/00-recap/05-color#transparency]
- The Chrome contrast tooltip sometimes cannot work out the background;
  inspect other elements or use the manual tools.
  [src: css-for-js/09-little-big-details/04.01-color-accessibility#color-contrast]
  [src: video:559987370@5:47]
- The same WCAG ratio can look very different for dark vs bright pairs, since
  perception is non-linear.
  [src: css-for-js/09-little-big-details/04.01-color-accessibility#color-contrast]
- `::selection` works on desktop and Android but not on iOS. [src: css-for-js/09-little-big-details/04.02-selection-colors#tweaking-selection-styles-by-element]
- The easing-gradient tool outputs a snippet missing its property name; use
  `background-image: linear-gradient(...)`.
  [src: css-for-js/09-little-big-details/05.04-easing-gradients#using-easing-gradients]
- A conic gradient does not blend its seam automatically (unlike linear and
  radial). [src: css-for-js/09-little-big-details/05.03-conic-gradients#smoothing-it-out]
- Radial colors run outward from the center, so "inner" and "outer" colors
  must be listed in that order. [src: video:589543320@5:31]
- Inline images inside the overlay figure leave the familiar line-height gap;
  `display: block` fixes it, and `width: min-content` on the figure keeps
  the caption as wide as the photo. [src: video:589376461@2:02]

## Exercises worth redoing

- Fix this UI (contrast plus color-blind-safe lines):
  [src: css-for-js/09-little-big-details/04.01-color-accessibility#fix-this-ui]
- Image overlay gradient with easing:
  [src: css-for-js/09-little-big-details/05.05-gradient-exercises#image-overlay-gradient]
- Overlapping shapes (linear slopes and radial hills):
  [src: css-for-js/09-little-big-details/05.05-gradient-exercises#overlapping-shapes]
- Trophy display (conic glow plus giant radius):
  [src: css-for-js/09-little-big-details/05.05-gradient-exercises#trophy-display]

## Sources

kb/courses/css-for-js/00-recap/05-color.md,
kb/courses/css-for-js/09-little-big-details/{04-colors, 04.01-color-accessibility,
04.02-selection-colors, 04.03-accent-colors, 05-gradients, 05.01-linear-gradients,
05.02-radial-gradients, 05.03-conic-gradients, 05.04-easing-gradients,
05.05-gradient-exercises, 05.06-gradient-dead-zone}.md;
kb/videos/{609861139, 588847070, 589376461, 589543320, 591009953}.md;
kb/extras/css-for-js/treasure-trove/{013-gradient-generator, 014-color-palettes,
016-fffuel}.md (read; extras are not citable in the lesson-id format, so the
palette and generator advice in rules 3 and 19 is cited to lessons where possible)
