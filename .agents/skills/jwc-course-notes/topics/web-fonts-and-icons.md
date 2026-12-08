---
topic: web-fonts-and-icons
title: "Font stacks, web fonts, font-display loading UX, optimisation, variable fonts, icons"
courses: [css-for-js]
lessons:
  - css-for-js/06-typography-and-media/07-font-stacks
  - css-for-js/06-typography-and-media/08-web-fonts
  - css-for-js/06-typography-and-media/09-font-display
  - css-for-js/06-typography-and-media/10-font-optimization
  - css-for-js/06-typography-and-media/11-variable-fonts
  - css-for-js/06-typography-and-media/12-icons
videos: [558252679, 559677837, 559987370]
related: [typography-and-text-layout, svg-fundamentals]
skill: jwc-css-styling
status: draft
---

# Font stacks, web fonts, font-display loading UX, optimisation, variable fonts, icons

## Mental model

- `font-family` is a preference list that inherits. A font can be missing
  because it is not installed or because a web font has not downloaded yet,
  so the list must end in a generic category (`sans-serif`, `serif`,
  `monospace`). [src: css-for-js/06-typography-and-media/07-font-stacks#font-stacks]
- Only a handful of fonts are close to universal (Arial, Georgia, Verdana,
  Times New Roman...), and even they are not at 100%. The goal of a stack is a
  menu from which every user gets an acceptable font, not pixel-identical
  branding. [src: css-for-js/06-typography-and-media/07-font-stacks#font-stacks]
- A "system font stack" resolves to each platform's native UI font, so it
  looks native, costs no download and feels well-designed.
  [src: css-for-js/06-typography-and-media/07-font-stacks#system-font-stack]
- A web font is declared with `@font-face`, which links a file (`src`) to
  metadata (`font-family`, `font-weight`, `font-style`): the file itself does
  not say which weight it is, and each weight/style is normally its own file.
  [src: css-for-js/06-typography-and-media/08-web-fonts#the-font-face-tag]
- While a web font loads there are two bad options: invisible text (FOIT) or
  fallback text that later swaps and shifts layout (FOUT).
  `font-display` tunes three periods: block (invisible), swap (fallback shown,
  web font swapped in if it arrives), failure (fallback kept forever).
  [src: css-for-js/06-typography-and-media/09-font-display#the-font-display-property]
- A variable font packs a continuous range of an *axis* (weight, slant, width,
  plus custom axes) into one file, so many weights cost no extra requests.
  [src: css-for-js/06-typography-and-media/11-variable-fonts]
- SVG icons are DOM nodes: crisp, sized with `width`, stylable and animatable;
  icon fonts map icons to characters and inherit text problems.
  [src: css-for-js/06-typography-and-media/12-icons]

## Rules of thumb

### Font stacks

1. End every `font-family` with a generic category, and quote web-font names
   (`'Lato', Futura, Arial, sans-serif`). Why: the category guarantees a
   decent default if nothing else is available; quotes mark which entries are
   web fonts. [src: css-for-js/06-typography-and-media/07-font-stacks#font-stacks]
   [src: css-for-js/06-typography-and-media/08-web-fonts#using-google-fonts]
2. For apps that want a native feel, use the system stack and keep it in
   custom properties (`--font-sans-serif`, `--font-serif`), setting one as the
   `html` default and switching per element. Why: the long list is easy to get
   wrong when copy-pasted several times. [src: css-for-js/06-typography-and-media/07-font-stacks#system-font-stack]

### Loading web fonts

3. Prefer self-hosting (or Fontsource / the framework's font module, such as
   `next/font`) over the Google Fonts link. Why: the Google snippet needs a
   blocking CSS request to a third-party domain and then a font request to a
   second domain, partitioned browser caches removed the old shared-cache
   advantage, and a German court ruled the hosted setup non-compliant with
   GDPR. [src: css-for-js/06-typography-and-media/08-web-fonts#using-google-fonts]
   [src: css-for-js/06-typography-and-media/08-web-fonts#using-modern-tooling]
4. When self-hosting, ship `.woff2` (add `.woff` after it only if old browsers
   matter), convert `.otf/.ttf` first, and put the `@font-face` rules inline
   in the document head. Why: `.ttf/.otf` files are large, and inline rules
   let the font fetch start as early as possible. In React, static font files
   must live where your bundler serves them (for example `/public`).
   [src: css-for-js/06-typography-and-media/08-web-fonts#converting-formats]
   [src: css-for-js/06-typography-and-media/08-web-fonts#the-font-face-tag]
5. Declare a real `@font-face` for every weight and style you use, and use
   numeric weights (`700`) matching files you shipped. Why: otherwise the
   browser fakes bold by thickening strokes and fakes italic by slanting, which
   looks muddy next to true cuts. Modern browsers round to the nearest
   available weight, but sticking to loaded ones avoids confusion.
   [src: css-for-js/06-typography-and-media/08-web-fonts#faux-bolds-and-italics]
6. Subset and compress: for single-language sites strip unused glyphs; if the
   font is on Google Fonts, copy their optimized files (the Latin subset
   `@font-face` blocks with `unicode-range`) and host them yourself.
   Why: the demo cut three weights from 126 KB to 44 KB, because Google splits
   scripts into files that download only when the page uses those characters,
   and bundles weights as a variable font. Get raw fonts from the foundry,
   not from font-dump sites.
   [src: css-for-js/06-typography-and-media/10-font-optimization]
   [src: video:558252679@0:00] [src: video:558252679@2:33] [src: video:558252679@5:00]

### Loading experience

7. Choose `font-display: fallback` as the default for brand fonts; use
   `optional` when the font is a nice-to-have, and `block` only when text is
   useless without the font (icon fonts, which you should avoid anyway). Why:
   `fallback` has a ~100ms block and ~3s swap period, so fast connections
   avoid a flash and slow ones never swap late; `swap` (Google's default)
   gives an unbounded swap period with more flashes; `optional` never swaps.
   [src: css-for-js/06-typography-and-media/09-font-display#fallback]
   [src: css-for-js/06-typography-and-media/09-font-display#optional]
8. Test font loading under throttled network with local fonts disabled in
   devtools. Why: on localhost, cached or locally installed fonts, you never
   see the flash your first-time users see.
   [src: css-for-js/06-typography-and-media/09-font-display#font-loading-ux]
9. To soften the swap, define a tuned fallback face with `size-adjust`,
   `ascent-override` and `descent-override` (generated by a fallback-font
   tool, or Fontaine / `next/font`). Why: it matches the fallback's metrics
   to the web font so the swap no longer shifts layout. The overrides lack
   Safari support, but the other ~80% still benefit.
   [src: css-for-js/06-typography-and-media/09-font-display#font-matching]
10. If you use `fallback`/`optional` with several static weights, watch for
    the "ransom note" effect where one weight times out and headings use a
    different family; a variable font (one file) or `swap` removes it. Why:
    each file has its own load time but one failure period.
    [src: css-for-js/06-typography-and-media/09-font-display#fallback]

### Variable fonts

11. Use a variable font when you want three or more weights/styles: declare
    one `@font-face` with a weight *range* (`font-weight: 300 1000`) and
    `font-display: fallback`. Why: six static files become one or two, less
    loading risk, and you can use any weight such as 725.
    [src: css-for-js/06-typography-and-media/11-variable-fonts#variable-fonts-from-scratch]
12. Drive weight, width and slant through the standard properties
    (`font-weight`, `font-stretch`, `font-style`), and reserve
    `font-variation-settings` for custom axes ("CASL", "CRSV"). Why: standard
    properties are more readable and some fonts implement the settings
    property unreliably. Each font documents its own axes.
    [src: css-for-js/06-typography-and-media/11-variable-fonts#using-variable-fonts]
13. On Google Fonts, hand-edit the URL for variable fonts: use `wght@100..900`
    for the whole range and `ital,wght@0,100..900;1,100..900` to include
    italics. Why: the checkbox UI only requests static weights, and a wider
    range costs nothing extra.
    [src: css-for-js/06-typography-and-media/11-variable-fonts#variable-fonts-on-google-fonts]
    [src: video:559677837@0:53] [src: video:559677837@3:17]
14. Name weights with variables (`--weight-medium: 500`) and match the design
    tool's labels to numbers. Why: design files say "Black", CSS wants 900.
    Set `-webkit-font-smoothing: antialiased` when headings look heavier than the
    design, then compare an overlay screenshot against the Figma frame.
    [src: video:559987370@0:52] [src: video:559987370@3:26]
15. Put global custom properties on `html`, not `*`. Why: `*` declares the
    variable on every element, so a child never inherits an ancestor's
    override (the wildcard rule beats inheritance); `html` lets the
    overrides cascade down the tree.
    [src: css-for-js/06-typography-and-media/11-variable-fonts#site-footer]

### Icons

16. Use an SVG icon library (Lucide, Feather, Phosphor, Material) through
    its framework binding, not an icon font. Why: SVGs are sharper, sized
    with `width`, multi-colour, animatable, tree-shakeable (only imported icons
    ship), and fonts are the one case needing `font-display: block`.
    Feather icons follow `currentColor`, so they match text colour; Lucide is
    the larger fork the instructor now recommends.
    [src: css-for-js/06-typography-and-media/12-icons]
17. Give icon-only buttons a text alternative: a `visually-hidden` span (or
    for icon fonts `aria-hidden` plus fallback text). Why: screen readers
    cannot read SVG shapes, and icon fonts read as garbled characters.
    [src: css-for-js/06-typography-and-media/12-icons#using-icons]
18. Set `display: block` on icon `svg` elements inside buttons (via a
    descendant selector when the SVG belongs to a third-party component). Why:
    SVG is inline by default and gets the same "magic space" below it as
    images; owning the style in one place avoids a style conflict, which is
    the justified exception to avoiding nested selectors.
    [src: css-for-js/06-typography-and-media/12-icons#spacing-issues]

## Patterns

- Rule 1: `h1 { font-family: 'Lato', Futura, Arial, sans-serif; }`
- Rule 2: `html { --font-sans: system-ui, -apple-system, 'Segoe UI', roboto, sans-serif; font-family: var(--font-sans); }`
- Rule 4/7: `@font-face { font-family: 'Brand'; src: url('/fonts/brand.woff2') format('woff2'); font-weight: 400; font-display: fallback; }`
- Rule 9: `@font-face { font-family: 'Fallback'; src: local('Arial'); size-adjust: 95%; ascent-override: 90%; descent-override: 20%; }`
- Rule 11: `@font-face { font-family: 'Raleway'; src: url('/fonts/raleway-var.woff2') format('woff2'); font-weight: 100 900; font-display: fallback; }`
- Rule 12: `.fun { font-variation-settings: "CASL" 0.9, "CRSV" 1; }`
- Rule 13: `https://fonts.googleapis.com/css2?family=Raleway:ital,wght@0,100..900;1,100..900&display=swap`
- Rule 14: `html { --weight-medium: 500; --weight-bold: 700; --weight-black: 900; }`
- Rule 18: `button svg { display: block; }`

## Gotchas

- Fonts almost never flash on your own machine; the problem appears on
  first visits over real networks.
  [src: css-for-js/06-typography-and-media/09-font-display#font-loading-ux]
- The Chrome devtools network "font" filter shows what a stylesheet actually
  pulls in; a Google stylesheet lists one `@font-face` per script subset.
  [src: video:558252679@2:33]
- For custom variable axes the `src` format string needed both
  `woff2 supports variations` and `woff2-variations` during the format
  transition. [src: css-for-js/06-typography-and-media/11-variable-fonts#variable-fonts-from-scratch]
- Google Fonts `display=swap` is baked into the snippet's query string; change
  it to `fallback` if you want that behaviour.
  [src: css-for-js/06-typography-and-media/09-font-display#the-font-display-property]
- Most frameworks have no `index.html`; use their font API (for example
  `next/font`). [src: css-for-js/06-typography-and-media/08-web-fonts#using-google-fonts]
- Icon packs: React needs SVGs converted to JSX, so use the package binding;
  icon names are PascalCase (`ArrowDownCircle`).
  [src: css-for-js/06-typography-and-media/12-icons#using-icons]
- Contrast checking in Chrome devtools sometimes shows nothing for an
  element; inspecting other elements usually works.
  [src: video:559987370@5:47]

## Exercises worth redoing

- Using Google's optimized fonts self-hosted (video walkthrough):
  [src: css-for-js/06-typography-and-media/10-font-optimization]
- Variable font site footer, typography only:
  [src: css-for-js/06-typography-and-media/11-variable-fonts#site-footer]

## Sources

kb/courses/css-for-js/06-typography-and-media/{07-font-stacks, 08-web-fonts,
09-font-display, 10-font-optimization, 11-variable-fonts, 12-icons}.md;
kb/extras/css-for-js/treasure-trove/003-feather-icons.md (read; not citable
with the lesson-id format, content summarised in rule 16);
kb/videos/{558252679, 559677837, 559987370}.md
