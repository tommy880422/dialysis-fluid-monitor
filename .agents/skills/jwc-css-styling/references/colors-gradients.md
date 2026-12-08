# Colors and gradients reference (jwc-css-styling, color-1..6)

Lesson sources: harvest-project KB (not bundled). Topic note:
`jwc-course-notes/topics/colors-and-gradients.md`.

## color-1 Format

```css
.thing { color: hsl(200deg 100% 50%); background: hsl(200deg 100% 50% / 0.2); }
.vivid { background: hsl(340deg 100% 50%); background: oklch(0.65 0.25 3); }  /* fallback first */
```
- Hex and RGB encode channels; HSL maps to how people adjust colour (hue =
  wheel angle, saturation grey-to-vivid, lightness black-to-white).
  [src: css-for-js/00-recap/05-color#color-formats] [src: video:609861139@3:35]
- HSL is not perceptually uniform (50% blue is darker than 50% yellow);
  `oklch` is, and wide-gamut, but its unbounded values are less intuitive.
  Conflict: 2021 video says HSL only; the lesson's later note recommends
  `oklch` while still using HSL most of the time. Resolution: HSL default,
  `oklch` for vivid accents with an HSL fallback. [src: video:609861139@6:58]
- `/ 0.5` is alpha, not division; IE needs `hsla()` and commas.
  [src: css-for-js/00-recap/05-color#transparency]
- Keyword colours (`red`, `deeppink`) are for demos only. [src: video:609861139@0:00]

## color-2 Palette and tokens

```css
html {
  --hue: 245deg;
  --gray-100: hsl(var(--hue) 20% 95%);  /* ... 900: hsl(var(--hue) 15% 15%) */
  --primary: hsl(var(--hue) 90% 50%);  --primary-dark: hsl(var(--hue) 90% 30%);
  --color-background: var(--gray-100); --color-text: var(--gray-900);
}
@media (prefers-color-scheme: dark) {
  html { --color-background: hsl(var(--hue) 15% 12%); --color-text: var(--gray-100); }
}
```
- ~10-11 greys on a 100-900 scale (room to insert), primary/secondary/status
  in light/normal/dark: 25+ colours. Tailwind/Material palettes or Happy Hues
  over swatch generators.
  [src: css-for-js/05-responsive-css/09-variable-fragments#color-theme]
- Tint greys with a hue; saturation higher at the extremes than midtones.
  [src: video:541403603@0:55] [src: video:541403603@2:12]
- Fragments: one variable per shared hue (and hue+saturation); stop before
  nesting lightness. Dark mode: semantic names, one media query, pick
  light-first or dark-first like mobile-first.
  [src: css-for-js/05-responsive-css/09-variable-fragments#dark-mode]
  [src: video:541404352@1:15]

## color-3 Contrast

- AA: 4.5 normal, 3 large; AAA: 7 / 4.5. Aim 5.5-7 for body text, higher over
  busy images. APCA is the planned successor; the same ratio looks different
  for dark vs bright pairs.
  [src: css-for-js/09-little-big-details/04.01-color-accessibility#color-contrast]
- Workflow: Chrome inspector tooltip (~75% of the time; sometimes needs
  another element), else eyedropper sample + checker, especially over
  translucent backgrounds. [src: video:588847070@2:05] [src: video:559987370@5:47]
- Fix by moving HSL lightness, or change the background tint (20% black
  instead of 20% white) to keep a colour's saturation. [src: video:588847070@4:37]
- Text over photos: sample worst-case pixels, darken with an eased gradient
  scrim sized in `%` of the figure, then `text-shadow: 0 0 3px hsl(0 0% 0% / 0.5)`.
  [src: css-for-js/09-little-big-details/04.01-color-accessibility#color-picking]
  [src: video:589376461@5:22] [src: video:589376461@7:26]
- Every palette token is checked against the backgrounds it is used on; some
  greys are border-only.

## color-4 Colour blindness

- 5-10% of people; red/green alike for most. Second cue: `stroke-dasharray`,
  icon, label, hover. Pairs differing in lightness survive most deficiencies
  (red/yellow beat red/green). Devtools Rendering panel simulates protanopia,
  deuteranopia, tritanopia, achromatopsia.
  [src: css-for-js/09-little-big-details/04.01-color-accessibility#color-blindness]
  [src: video:588847070@5:53] [src: video:588847070@7:10]

## color-5 Selection and accent

```css
::selection { color: var(--selection-color); background-color: var(--selection-bg); }
.dark-card  { --selection-color: white; --selection-bg: hotpink; }
input[type="checkbox"], input[type="radio"], input[type="range"] { accent-color: hotpink; }
```
- `p::selection` did not reach an `<em>` child in Firefox/Safari; variables
  inherit. Works on desktop and Android, not iOS. Changed defaults can confuse
  less tech-literate users; weigh the audience.
  [src: css-for-js/09-little-big-details/04.02-selection-colors#tweaking-selection-styles-by-element]
  [src: css-for-js/09-little-big-details/04.02-selection-colors]
- `accent-color` keeps native behaviour; supported everywhere since 2022.
  [src: css-for-js/09-little-big-details/04.03-accent-colors]

## color-6 Gradients

```css
.bands { background: linear-gradient(90deg, deeppink 0% 33%, gold 33% 66%, teal 66%); }
.hint  { background: linear-gradient(deeppink, 20%, gold); }
.slope { background: linear-gradient(160deg, transparent 49.99%, var(--c) 50%); }
.hills { background:
  radial-gradient(circle at 100% 120%, var(--c1) 50%, transparent 50.01%),
  radial-gradient(circle at 20% 100%,  var(--c2) 50%, transparent 50.01%); }
.pie   { border-radius: 50%; background: conic-gradient(deeppink 0 33.3%, gold 33.3% 66.7%, slateblue 66.7%); }
.glow  { background: conic-gradient(from 90deg at 50% 100%, hsl(220 80% 55%) 50%, hsl(220 100% 85%) 75%, hsl(220 80% 55%)); }
```
- Geometry: linear default `180deg` (`to right` = `90deg`); radial colours
  run centre-outward, `circle at X Y`; conic `from <angle> at <position>`,
  clockwise, no automatic seam blending (end on the first colour).
  [src: css-for-js/09-little-big-details/05.01-linear-gradients]
  [src: css-for-js/09-little-big-details/05.02-radial-gradients]
  [src: css-for-js/09-little-big-details/05.03-conic-gradients#gradient-angle-and-position]
  [src: css-for-js/09-little-big-details/05.03-conic-gradients#smoothing-it-out]
- Layering needs `transparent` in each layer; `49.99%/50%` keeps stops
  distinct; `calc(180deg - 20deg)` mirrors angles.
  [src: css-for-js/09-little-big-details/05.05-gradient-exercises#overlapping-shapes]
- Dead zones: RGB shortest path crosses grey; add saturated midpoint stops
  around the wheel or use a generator that eases and interpolates in a better
  space; extra stops are free. A linear 0-85% scrim shows a hard start line;
  eased stops hide it (check contrast where text sits; generator output lacks
  the property name, use `background-image`).
  [src: css-for-js/09-little-big-details/05.06-gradient-dead-zone]
  [src: css-for-js/09-little-big-details/05.04-easing-gradients#using-easing-gradients]
- Giant radii for circular corners of different sizes:
  `border-radius: 100vmax 100vmax 10vmax 10vmax` (preferred over px).
  [src: css-for-js/09-little-big-details/05.05-gradient-exercises#trophy-display]
