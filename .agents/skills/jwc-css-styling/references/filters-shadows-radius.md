# Filters, radius and shadows reference (jwc-css-styling, shadow-1..4)

Lesson sources: harvest-project KB (not bundled). Topic note: `jwc-course-notes/topics/filters-shadows-and-radius.md`.
Transitions on these properties: `jwc-animation`.

## shadow-1 Filters and backdrop filters

```css
.btn { transition: filter 600ms; }
.btn:hover, .btn:focus-visible { filter: brightness(130%) hue-rotate(10deg); transition: filter 250ms; }

.thumb { overflow: hidden; border-radius: 8px; }   /* crisp edge on a blurred child */
.thumb img { filter: blur(6px); }

.glow  { position: absolute; inset: 0; filter: blur(40px); transform: scale(1.3) translateX(5%); }
.front { position: relative; filter: drop-shadow(0 0 10px hsl(0deg 0% 0% / 0.2)); }

header { background: hsl(0deg 0% 100% / 0.5);
         backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px); }
```
- `filter` exposes SVG filter operations as functions, applies to the element
  and its descendants, chains with spaces; `backdrop-filter` affects what is
  painted behind. [src: css-for-js/09-little-big-details/01-filters]
  [src: css-for-js/09-little-big-details/01.03-backdrop-filters]
- Brightness transitions work on gradients and images that a `background`
  swap cannot; often GPU-accelerated.
  [src: css-for-js/09-little-big-details/01.01-color-manipulation]
- Blur is costly even accelerated: small areas, test on slow devices. Blur
  hides nothing from assistive tech: `aria-hidden` the blurred secret and
  remove both together. [src: css-for-js/09-little-big-details/01.02-blur-filter]
- Glow: bigger blur makes it fainter; scale makes it present; offset or
  rotate the copy for an uneven glow. [src: video:590574769@1:57]
  [src: css-for-js/09-little-big-details/01.02-blur-filter#blurred-glow]
- Frosted glass needs the semi-opaque tint for legibility; any filter works
  there. [src: css-for-js/09-little-big-details/01.03-backdrop-filters#the-tip-of-the-iceberg]
- `hue-rotate` on emoji only tints the system's own set.
  [src: css-for-js/09-little-big-details/01.01-color-manipulation#hue-rotation]

## shadow-2 Border radius

```css
.card { --inner: 16px; --pad: 8px; padding: var(--pad); border-radius: calc(var(--inner) + var(--pad)); }
.card img { border-radius: var(--inner); }
.pill { border-radius: 100vmax; }              /* or 5000px */
.tab  { border-radius: 5000px 5000px 1000px 1000px; }   /* asymmetric circular ends */
```
- Eight values really (`h1 h2 h3 h4 / v1 v2 v3 v4`); `%` resolves per axis,
  so 10% on 300x150 is an oval and 50% on a rectangle is an ellipse, not a
  pill. [src: css-for-js/09-little-big-details/02-radius#percentages]
  [src: css-for-js/09-little-big-details/02-radius#full-shorthand-syntax]
- Nested: outer = inner + padding (or inner = outer - padding); equal radii
  leave a fat wedge. Do not tune by eye.
  [src: css-for-js/09-little-big-details/02.01-nested-radius]
- Oversized radii are scaled down proportionally by spec, so huge values are
  reliable; `50px` is only right at 100px height.
  [src: css-for-js/09-little-big-details/02.02-circular-radius]
  [src: css-for-js/09-little-big-details/02.02-circular-radius#asymmetric-circles]
- A rounded progress bar needs a radius + `overflow: hidden` trimmer so the
  inner bar does not poke out near 99%.
  [src: css-for-js/03-components/18-workshop-progress#trimmed-corners]
- Blob shapes: full eight-value syntax from a generator.
  [src: css-for-js/09-little-big-details/02-radius#blobby-shapes]

## shadow-3 Choosing the shadow tool

| Need | Tool |
| --- | --- |
| rectangular card, spread, `inset` | `box-shadow` |
| transparent PNG, tooltip body + tip, siblings as one silhouette, clipped shape | `filter: drop-shadow()` |
| light text on light background | `text-shadow` |

```css
.panel { --blur: 8px; box-shadow: 0 12px var(--blur) calc(var(--blur) * -1) hsl(220deg 40% 20% / 0.35); }  /* one side */
.moat  { box-shadow: inset 2px 2px 8px hsl(220deg 40% 20% / 0.33); overflow: hidden; }
.moat > .inner { box-shadow: 2px 2px 8px hsl(220deg 40% 20% / 0.33); }
.group { filter: drop-shadow(0 4px 8px hsl(220deg 40% 20% / 0.3)); }   /* parent of tight siblings */
.wrap  { filter: drop-shadow(1px 2px 4px hsl(0deg 0% 0% / 0.5)); }
.wrap > .clipped { clip-path: polygon(0 100%, 50% 0, 100% 100%); }
```
- `drop-shadow` follows painted pixels (Gaussian blur, softer for the same
  numbers, no spread, no inset); `box-shadow` follows the box and exposes
  the join of a tooltip tip. Filters run before `clip-path`, so the shadow
  goes on a wrapper. Safari occasionally glitches `drop-shadow`.
  [src: css-for-js/09-little-big-details/03-shadows#tools-of-the-trade]
  [src: css-for-js/09-little-big-details/03-shadows#filter-drop-shadow]
  [src: css-for-js/09-little-big-details/03.01-contoured-shadows]
  [src: css-for-js/09-little-big-details/08.03-with-shadows]
- Single-sided: negative spread equal to the blur, offset in the wanted
  direction. [src: css-for-js/09-little-big-details/03.02-single-sided-shadows]
- Moat / cut-paper: inset on the lower layer, matching outer shadow on the
  flush layer, `overflow: hidden` so the child's blur cannot leak.
  [src: css-for-js/09-little-big-details/03.03-inset-shadows]
- Tooltip seam: offset the tip by 1px so shapes overlap. [src: video:589052523@1:00]

## shadow-4 Shadow design

```css
.raised { box-shadow:
  1px 2px 2px hsl(var(--shadow-hue) 60% 50% / 0.33),
  2px 4px 4px hsl(var(--shadow-hue) 60% 50% / 0.33),
  4px 8px 8px hsl(var(--shadow-hue) 60% 50% / 0.33); }
html { --shadow-color: 220deg 60% 50%; --elev-1: 1px 2px 4px hsl(var(--shadow-color) / 0.3); }
.blue-section { --shadow-color: 220deg 60% 40%; }
```
- One light source: same x:y ratio everywhere; higher = larger offset and
  blur, lower opacity. Independently crafted shadows read as blurry borders.
  [src: css-for-js/09-little-big-details/03.05-shadow-design#creating-a-consistent-environment]
- Layering: offset and blur double per layer at low alpha; each layer is a
  blur pass, so keep counts modest and never animate the stack.
  [src: css-for-js/09-little-big-details/03.05-shadow-design#layering]
- Colour: hsl with alpha, same hue as the background, lower saturation and
  lightness (transparent black desaturates; fully saturated dark reads as a
  glow; saturation must drop as lightness leaves 50%). Dark backgrounds need
  much higher opacity; near-black: no shadows, separate surfaces another way.
  Conflict: lesson 03 baseline is transparent black, 03.05 refines it;
  follow the refinement.
  [src: css-for-js/09-little-big-details/03.05-shadow-design#color-matched-shadows]
  [src: css-for-js/09-little-big-details/03.05-shadow-design#putting-it-all-together]
- Tokens: a few named elevations reading `--shadow-color`, re-set where the
  background hue changes.
  [src: css-for-js/09-little-big-details/03.05-shadow-design#fitting-into-a-design-system]
- Physical imitations: 1px radius on "paper", `display: block` on photos,
  `drop-shadow` for stickers. [src: css-for-js/09-little-big-details/03.04-shadow-exercises#scrapbooking]
