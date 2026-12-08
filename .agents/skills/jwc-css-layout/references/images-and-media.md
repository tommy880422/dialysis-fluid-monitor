# Images and media reference (jwc-css-layout)

Source note: `jwc-course-notes/topics/images-and-media.md`. Rules: media-1..4.
Font optimisation from the same workshop: jwc-css-styling.

## Mental model

- `<img>` is a replaced element: inline, yet it accepts `width`/`height`,
  and carries an intrinsic size and aspect ratio, so one dimension scales
  the other. Forcing both distorts; `object-fit` picks which of "keep the
  ratio / show all pixels / fill the box" to give up.
  [src: css-for-js/06-typography-and-media/14-img-fit]
- `fill` (default, distorts), `contain` (gaps), `cover` (crops), `none`
  (native size, cropped); `object-position` is the anchor. Works on
  `<video>` too. [src: video:559667783@1:15] [src: css-for-js/06-typography-and-media/14-img-fit#object-position]
- `<img>` is content (alt text); `background-image` is wallpaper and can
  tile. [src: css-for-js/06-typography-and-media/13-images#img-vs-background-image]
- `<picture>` is an inline wrapper around one `<img>`; `<source>` elements
  are metadata that swap the `src` and are never styled.
  [src: css-for-js/06-typography-and-media/16-responsive-images#styling-and-targeting-picture-elements]

## Alt text (media-1)

- Test: if the image failed to load, would the product be harder to use?
  Captions and credits go in `<figcaption>`. Deque and WebAIM disagree on
  logo wording; either is fine.
  [src: css-for-js/06-typography-and-media/13-images#about-the-img-tag]
  [src: css-for-js/06-typography-and-media/13-images#writing-effective-alt-text]
- Wire up existing alt data (`alt={alt}`) and re-run WAVE.
  [src: video:558777828@0:00]
- Catalog QA: `role="img"` makes its children presentational and hides real
  text inside it from screen readers; a decorative wallpaper `div` gets no
  role, and real text stays in the HTML.

## Fit, position, aspect ratio (media-2)

```css
.thumb { width: 150px; height: 200px; object-fit: cover; }
.swoop { width: 100%; min-height: 150px; object-fit: cover; object-position: left center; }
.tile  { height: 200px; }
@supports (aspect-ratio: 1 / 1) { .tile { height: auto; aspect-ratio: 1 / 1; } }
```

- SVGs obey `object-fit` and scale without blur; rasters pixelate. SVG
  anchors to the bottom until `object-fit` is set.
  [src: css-for-js/06-typography-and-media/14-img-fit#swoops] [src: video:559668014@0:00]
- Pixels in `object-position` keep a crop gap visually constant as the box
  resizes. [src: video:560002573@2:35]
- The padding-bottom hack (height 0, percentage padding relative to width,
  absolute child) is a last resort that pollutes the markup.
  [src: css-for-js/06-typography-and-media/16-aspect-ratio#padding-fallback]

## Images in Flexbox and Grid (media-3)

```css
.col { flex: 1; }
.col img { width: 100%; }
.book { display: flex; flex-wrap: wrap; gap: 24px; }
.book > * { min-width: 200px; }   /* stack when too narrow */
```

- A flex row stretches a short image to the tallest sibling and the image
  refuses to shrink below its intrinsic width; `flex: 2` does not make it
  scale twice as fast. [src: css-for-js/06-typography-and-media/15-flexbox-interactions] [src: video:559741741@0:00]
- A handful of wrapper divs is not a performance problem; an empty `div`
  is invisible to screen readers and focus. [src: video:559741741@4:51]
- Card grids: sizing on a wrapper around the card, image `width: 100%`.
  [src: video:509588077@2:07]

## Responsive images (media-4)

```html
<picture>
  <source type="image/avif" srcset="a.avif 1x, a@2x.avif 2x, a@3x.avif 3x" />
  <source type="image/jpeg" srcset="a.jpg 1x, a@2x.jpg 2x, a@3x.jpg 3x" />
  <img src="a.jpg" alt="Giraffe grazing at dusk" />
</picture>
```

- `srcset="a.jpg 1x, a@2x.jpg 2x"` with a plain `src` fallback; `srcSet`
  in JSX. [src: css-for-js/06-typography-and-media/16-responsive-images#the-srcset-attribute]
- AVIF cut sample images from ~150 kB to under 50 kB; generate the string
  from a filename convention and confirm the served variant in the Network
  tab (hot reload may lie). [src: video:558766353@6:54] [src: video:558766353@4:53]
- next/image, gatsby-image or a build script beat hand-maintaining nine
  files. [src: css-for-js/06-typography-and-media/16-responsive-images#deciding-which-to-use]

## Background images (media-4)

```css
.bg { background-image: url(tile.png); background-size: 100px; }
@media (min-resolution: 2dppx) { .bg { background-image: url(tile@2x.png); } }
```

- Add `-webkit-min-device-pixel-ratio` for Safari before 16.
  `background-size: cover|contain` and `background-position` mirror
  `object-fit`/`object-position`; `background-repeat: round` rescales so
  tiles are never cut, `space` keeps the size and adds gaps.
  [src: css-for-js/06-typography-and-media/17-background-images]
  [src: css-for-js/06-typography-and-media/17-background-images#background-repeat]
- Catalog QA: when the build generates the URLs (Astro `getImage()`), pass
  them through custom properties on the root (`--tile-1x: url(...)`,
  `--tile-2x`) so the `min-resolution` swap in CSS stays static.
