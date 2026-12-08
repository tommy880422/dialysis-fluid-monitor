---
topic: images-and-media
title: "Images and media: img sizing, object-fit, aspect-ratio, responsive images, backgrounds, images in flexbox"
courses: [css-for-js]
lessons:
  - css-for-js/06-typography-and-media/13-images
  - css-for-js/06-typography-and-media/14-img-fit
  - css-for-js/06-typography-and-media/15-flexbox-interactions
  - css-for-js/06-typography-and-media/16-aspect-ratio
  - css-for-js/06-typography-and-media/16-responsive-images
  - css-for-js/06-typography-and-media/17-background-images
  - css-for-js/06-typography-and-media/18-workshop
  - css-for-js/06-typography-and-media/19-workshop-solution
videos: [559667783, 559668014, 559741741, 560002573, 558765211, 558766353, 558777828, 558765730]
related: [flexbox, flow-layout, responsive-css-and-queries, typography-and-text-layout]
skill: jwc-css-layout
status: draft
---

# Images and media: img sizing, object-fit, aspect-ratio, responsive images, backgrounds, images in flexbox

## Mental model

- `<img>` is a *replaced element*: the browser swaps the tag for foreign
  content. It is inline, yet it accepts `width`/`height`, and it carries an
  intrinsic size and an intrinsic aspect ratio, so giving one dimension scales
  the other. [src: css-for-js/06-typography-and-media/14-img-fit]
- Forcing both dimensions that disagree with the intrinsic ratio distorts the
  image. `object-fit` chooses which of three goals to give up (keep the ratio,
  show all pixels, fill the box); you can only keep two.
  [src: css-for-js/06-typography-and-media/14-img-fit] [src: video:559667783@0:00]
- `object-fit` values: `fill` (default; distorts), `contain` (no crop, may
  leave gaps), `cover` (fills, crops the overflow), `none` (native size,
  cropped). `object-position` picks the anchor, like `background-position`.
  [src: video:559667783@1:15] [src: video:559667783@2:31] [src: css-for-js/06-typography-and-media/14-img-fit#object-position]
- A flex or grid child image is treated by the algorithm like any other
  child: it is stretched on the cross axis and its intrinsic width acts as a
  minimum, so images behave oddly as direct flex children.
  [src: css-for-js/06-typography-and-media/15-flexbox-interactions] [src: video:559741741@0:00]
- `<img>` is for meaningful content (it can have alt text); `background-image`
  is wallpaper. Backgrounds can tile, which `<img>` cannot.
  [src: css-for-js/06-typography-and-media/13-images#img-vs-background-image] [src: css-for-js/06-typography-and-media/17-background-images]
- High-DPI screens map one CSS pixel to several device pixels, so images need
  2x/3x variants to stay sharp; the browser picks among `srcset` candidates
  or `<picture>` sources.
  [src: css-for-js/06-typography-and-media/16-responsive-images] [src: css-for-js/06-typography-and-media/17-background-images]
- `<picture>` becomes an inline wrapper around one `<img>`; `<source>`
  elements only swap the image's `src`, they are metadata and never styled.
  [src: css-for-js/06-typography-and-media/16-responsive-images#styling-and-targeting-picture-elements]

## Rules of thumb

### Semantics and alt text

1. Give every `<img>` an `alt`. Write what the image *means in context*, not
   what it looks like (a logo linking home: say it is the logo and where it
   goes). The same picture can need different alt text in different places.
   Why: screen-reader users cannot infer role from layout.
   [src: css-for-js/06-typography-and-media/13-images#writing-effective-alt-text]
2. Use `alt=""` only for truly decorative images (a swoop divider); when unsure,
   write alt text, since people skip images easily. Test: if the image failed
   to load, would the product be harder to use?
   [src: css-for-js/06-typography-and-media/13-images#about-the-img-tag] [src: video:558777828@2:33] [src: video:558777828@3:44]
3. Keep captions and credits out of alt text; put attribution in
   `<figcaption>`. Avoid words like "image" or "photo" in alt.
   [src: css-for-js/06-typography-and-media/13-images#writing-effective-alt-text] [src: video:558777828@2:33]
4. Do not use `background-image` for meaningful pictures just to get
   `background-size`/`position`; `object-fit` and `object-position` now cover
   that. Why: backgrounds cannot carry alt text.
   [src: css-for-js/06-typography-and-media/13-images#img-vs-background-image]
5. Alt data already in your content model but unused is a common bug: wire
   it up (`alt={alt}`) and re-run an automated checker such as the WAVE
   extension. [src: video:558777828@0:00]

### Fit, position and aspect ratio

6. Whenever an image has both dimensions fixed, add `object-fit: cover` (or
   `contain` for art where nothing may be cropped). Default `fill` stretches
   the picture. [src: css-for-js/06-typography-and-media/14-img-fit] [src: video:558766353@0:00] [src: video:559667783@2:31]
7. To crop a wide decorative SVG on narrow screens, give it a `min-height`
   plus `object-fit: cover` and an `object-position` (e.g. `left center`).
   This replaces wrapper + `overflow: hidden` + media queries. SVGs obey
   `object-fit` and scale without blur; raster images would pixelate.
   [src: css-for-js/06-typography-and-media/14-img-fit#swoops] [src: video:559668014@0:00] [src: video:559668014@1:17]
8. When the pixel size is unknown (percentage widths, flex-grown items), use
   `aspect-ratio: w / h` so height follows width; it works on any element,
   including video and iframes. Pair with `object-fit` for images.
   [src: css-for-js/06-typography-and-media/16-aspect-ratio]
9. Treat `aspect-ratio` as progressive enhancement: set a fixed fallback
   height and override inside `@supports (aspect-ratio: 1 / 1)`. The
   padding-bottom hack (height 0, percentage padding relative to width,
   absolutely positioned child) is a last resort that pollutes the markup.
   [src: css-for-js/06-typography-and-media/16-aspect-ratio#progressive-enhancement] [src: css-for-js/06-typography-and-media/16-aspect-ratio#padding-fallback]
10. To anchor a crop so something hangs out of frame, use pixels in
    `object-position` rather than percentages, so the gap stays visually
    constant as the box resizes.
    [src: video:560002573@2:35]

### Images and Flexbox

11. Do not make an `<img>` a direct flex child. Wrap it in a `div`
    (`.col`), put the `flex` rules on the wrapper, and give the image
    `width: 100%`. The wrapper is stretched, but the image goes back to Flow
    layout, which avoids distortion (stretch on the cross axis) and the
    intrinsic-width minimum that causes overflow. Alternatives
    (`align-items: flex-start`, `min-width: 0`) fix symptoms only.
    [src: css-for-js/06-typography-and-media/15-flexbox-interactions] [src: video:559741741@1:15] [src: video:559741741@2:31] [src: video:559741741@3:41]
12. Don't worry about the extra wrapper nodes: a handful of DOM nodes is not a
    performance problem (virtualise long lists), and a semantically empty
    `div` is invisible to screen readers and keyboard focus.
    [src: video:559741741@4:51] [src: video:559741741@6:08]
13. Common recipe for a book cover beside text: flex container with
    `flex-wrap: wrap`, both children `min-width` (so they stack when too
    narrow), image `width: 100%` inside a wrapper, and a pixel gap only in
    the direction you need.
    [src: css-for-js/06-typography-and-media/15-flexbox-interactions#the-whispering-owl] [src: video:560002573@0:00] [src: video:560002573@1:19]
14. Put a card grid's sizing on a wrapper around the card and make the image
    `width: 100%`; flex properties on images directly cause aspect-ratio
    surprises. [src: video:509588077@2:07]

### Responsive images and formats

15. For crisp images on high-DPI screens, supply 1x/2x/3x files and let the
    browser choose with `srcset="a.jpg 1x, a@2x.jpg 2x, a@3x.jpg 3x"`,
    keeping a plain `src` as fallback. In JSX the attribute is `srcSet`.
    [src: css-for-js/06-typography-and-media/16-responsive-images#the-srcset-attribute] [src: video:558766353@2:35]
16. When you also want modern formats, switch to `<picture>` with one
    `<source type="image/avif" srcset=...>` per format, then the JPEG/PNG
    source, then the plain `<img>` (which carries alt and classes). Order
    matters: the first match wins, so put the smallest format first.
    AVIF cut sample images from about 150 kB to under 50 kB.
    [src: css-for-js/06-typography-and-media/16-responsive-images#the-picture-element] [src: video:558766353@5:39] [src: video:558766353@6:54]
17. When filenames follow a convention, generate the `srcset` string in code
    (`src.replace(".jpg", "@2x.jpg")`) rather than storing nine paths per
    image. Confirm in devtools (hover the `src`, Network tab) that the
    expected variant is served; refresh if hot reload lies.
    [src: video:558766353@3:37] [src: video:558766353@4:53]
18. Do not hand-maintain nine files per image if you can avoid it: use the
    framework image component (next/image, gatsby-image) or a build script
    (the course used an `avif` CLI). Weigh the friction against the saving.
    [src: css-for-js/06-typography-and-media/16-responsive-images#deciding-which-to-use] [src: video:558766353@8:11]
19. Self-host fonts and optimise them as part of the same performance pass:
    subset or take the Google Fonts variable-font file (228 kB down to 37 kB),
    serve it from your own domain to save a connection, and disable local
    fonts in devtools to confirm the web font actually loads.
    [src: css-for-js/06-typography-and-media/19-workshop-solution#exercise-1-optimize-fonts] [src: video:558765211@1:13] [src: video:558765211@3:48] [src: video:558765211@5:04]

### Background images

20. Use CSS backgrounds when you need tiling. On high-DPI screens provide a
    2x image under `@media (min-resolution: 2dppx)` (add the
    `-webkit-min-device-pixel-ratio` fallback for Safari before 16) and always
    pin `background-size` to the 1x width, or the large file renders at
    native size. [src: css-for-js/06-typography-and-media/17-background-images]
21. `background-size: cover|contain` and `background-position` mirror
    `object-fit`/`object-position`; `background-repeat: round` rescales so
    tiles are never cut, `space` keeps the size and adds gaps.
    [src: css-for-js/06-typography-and-media/17-background-images#fit-and-positioning] [src: css-for-js/06-typography-and-media/17-background-images#background-repeat]

### Truncation and overflow around media (workshop)

22. To clamp a row of tags to a single line with an ellipsis on the last
    one, do not use a flex container: make the list items `display: inline`
    inside a block with `overflow: hidden; white-space: nowrap;
    text-overflow: ellipsis`. Flex does not expect truncation, which is a Flow
    line-box feature. Inline padding then bleeds vertically, so add
    vertical padding on the clamped parent, and space the tags with
    `:not(:last-of-type)` margins.
    [src: css-for-js/06-typography-and-media/19-workshop-solution#exercise-4-tag-overflow] [src: video:558765730@0:00] [src: video:558765730@1:14] [src: video:558765730@2:08] [src: video:558765730@4:06] [src: video:558765730@5:22]
23. `overflow: hidden` clips on both axes; you cannot hide only horizontal
    overflow while letting vertical spill. Plan padding around it.
    [src: video:558765730@3:00]

## Patterns

```css
/* 6. Fixed box, no distortion */
.thumb { width: 150px; height: 200px; object-fit: cover; }

/* 7. Crop a decorative SVG on narrow screens */
.swoop { width: 100%; min-height: 150px; object-fit: cover; object-position: left center; }

/* 8-9. Aspect ratio with a fallback height */
.tile { height: 200px; }
@supports (aspect-ratio: 1 / 1) { .tile { height: auto; aspect-ratio: 1 / 1; } }

/* 11. Image inside a flex wrapper */
.col { flex: 1; }
.col img { width: 100%; }

/* 20. Retina background tile */
.bg { background-image: url(tile.png); background-size: 100px; }
@media (min-resolution: 2dppx) { .bg { background-image: url(tile@2x.png); } }
```

```html
<!-- 16. Modern format first, JPEG fallback, alt on the img -->
<picture>
  <source type="image/avif" srcset="a.avif 1x, a@2x.avif 2x, a@3x.avif 3x" />
  <source type="image/jpeg" srcset="a.jpg 1x, a@2x.jpg 2x, a@3x.jpg 3x" />
  <img src="a.jpg" alt="Giraffe grazing at dusk" />
</picture>
```

## Gotchas

- A flex row stretches a short image to the height of the tallest sibling
  and the image refuses to shrink below its intrinsic width; `flex: 2` does
  not make an image scale twice as fast.
  [src: css-for-js/06-typography-and-media/15-flexbox-interactions] [src: video:559741741@0:00]
- A width and height that mismatch the image distort it by default; SVG
  behaves differently (it anchors to the bottom) until `object-fit` is set.
  [src: video:559668014@0:00]
- `object-fit` works on `<video>` too (useful for video GIFs).
  [src: css-for-js/06-typography-and-media/14-img-fit] IE ignores it.
  [src: css-for-js/06-typography-and-media/14-img-fit#object-position]
- Raster images stretched to any size blur; vector SVGs do not.
  [src: css-for-js/06-typography-and-media/14-img-fit#swoops]
- Percentage padding is relative to *width* (the basis of the padding hack).
  [src: css-for-js/06-typography-and-media/16-aspect-ratio#padding-fallback]
- Browsers pick the first matching `<source>`, so reversed order silently
  serves the bigger format. [src: video:558766353@5:39]
- In JSX use `srcSet`; old IE treated `<picture>` as a block `div`.
  [src: css-for-js/06-typography-and-media/16-responsive-images#the-srcset-attribute]
- Hot reload may not update the served `srcset` variant; refresh.
  [src: video:558766353@4:53]

## Exercises worth redoing

- Swoops (crop an SVG with `object-fit`, no media queries).
  [src: css-for-js/06-typography-and-media/14-img-fit#swoops]
- The Whispering Owl (image + reviews in flex).
  [src: css-for-js/06-typography-and-media/15-flexbox-interactions#the-whispering-owl]
- Workshop Unsprinkle: optimise fonts, images (object-fit, picture/AVIF),
  accessibility (alt), tag overflow.
  [src: css-for-js/06-typography-and-media/18-workshop] [src: css-for-js/06-typography-and-media/19-workshop-solution]

## Sources

- kb/courses/css-for-js/06-typography-and-media/13-images.md,
  14-img-fit.md, 15-flexbox-interactions.md, 16-aspect-ratio.md,
  16-responsive-images.md, 17-background-images.md, 18-workshop.md,
  19-workshop-solution.md
- kb/videos/559667783.md, 559668014.md, 559741741.md, 560002573.md,
  558765211.md, 558766353.md, 558777828.md, 558765730.md
- Not read: kb/extras/css-for-js/treasure-trove/002-stock-photography.md
  (resource list, outside the lesson set).
