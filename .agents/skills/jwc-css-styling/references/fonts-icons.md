# Web fonts and icons reference (jwc-css-styling, font-1..4)

Lesson sources: harvest-project KB (not bundled). Topic
note: `jwc-course-notes/topics/web-fonts-and-icons.md`.

## font-1 Stacks

```css
html { --font-sans: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
       --font-serif: Georgia, serif; font-family: var(--font-sans); }
h1   { font-family: 'Lato', Futura, Arial, sans-serif; }
```
- A stack is a menu: a font can be missing or still downloading, so end in a
  generic family; quotes mark web fonts. Even Arial/Georgia are not at 100%.
  [src: css-for-js/06-typography-and-media/07-font-stacks#font-stacks]
- The system stack looks native and costs nothing; keep it in a variable so
  the long list is not retyped.
  [src: css-for-js/06-typography-and-media/07-font-stacks#system-font-stack]

## font-2 Loading and faces

```css
@font-face { font-family: 'Brand'; src: url('/fonts/brand-400.woff2') format('woff2');
             font-weight: 400; font-style: normal; font-display: fallback; }
@font-face { font-family: 'Brand'; src: url('/fonts/brand-700.woff2') format('woff2');
             font-weight: 700; font-display: fallback; }
/* variable font: one file, any weight such as 725 */
@font-face { font-family: 'Raleway'; src: url('/fonts/raleway-var.woff2') format('woff2');
             font-weight: 100 900; font-display: fallback; }
.fun { font-variation-settings: "CASL" 0.9, "CRSV" 1; }   /* custom axes only */
```
- Google `<link>`: blocking third-party CSS, second domain for the files,
  partitioned caches removed the shared-cache benefit, GDPR ruling. Use
  `next/font`, Fontsource, or copy Google's optimized `@font-face` blocks
  (Latin subset via `unicode-range`, weights as a variable font: 126 KB ->
  44 KB) and host them. Most frameworks have no `index.html`; use their font
  API. Get raw fonts from the foundry.
  [src: css-for-js/06-typography-and-media/08-web-fonts#using-google-fonts]
  [src: css-for-js/06-typography-and-media/08-web-fonts#using-modern-tooling]
  [src: css-for-js/06-typography-and-media/10-font-optimization] [src: video:558252679@2:33]
- Ship `.woff2` (`.woff` after it only for old browsers), convert `.otf/.ttf`,
  inline the rules in the head so the fetch starts early; static files live
  where the bundler serves them (`/public`).
  [src: css-for-js/06-typography-and-media/08-web-fonts#converting-formats]
  [src: css-for-js/06-typography-and-media/08-web-fonts#the-font-face-tag]
- A file does not know its weight; without a face for 700 the browser fakes
  bold. Numeric weights; `bold` and `700` behave the same but numbers are
  explicit. [src: css-for-js/06-typography-and-media/08-web-fonts#faux-bolds-and-italics]
- Catalog QA: to show or test faux bold, declare the variable font file
  with a single `font-weight: 400`; a request for 600+ then reproduces the
  fake exactly.
- Variable fonts: standard properties (`font-weight`, `font-stretch`,
  `font-style`) are more readable and some fonts implement
  `font-variation-settings` unreliably; each font documents its axes.
  Google URL: `family=Raleway:ital,wght@0,100..900;1,100..900` (the UI only
  requests static weights; the lesson's walkthrough may be outdated but the
  range syntax holds). Name weights as tokens (`--weight-bold: 700`) and map
  design labels ("Black" = 900).
  [src: css-for-js/06-typography-and-media/11-variable-fonts#using-variable-fonts]
  [src: css-for-js/06-typography-and-media/11-variable-fonts#variable-fonts-on-google-fonts]
  [src: video:559987370@0:52]

## font-3 Loading experience

| `font-display` | block | swap | use |
| --- | --- | --- | --- |
| `swap` (Google default) | ~0 | unbounded | more flashes, late swaps |
| `fallback` | ~100 ms | ~3 s | brand fonts (default) |
| `optional` | ~100 ms | none | nice-to-have fonts |
| `block` | long | long | text useless without the font (icon fonts) |

[src: css-for-js/06-typography-and-media/09-font-display#the-font-display-property]
[src: css-for-js/06-typography-and-media/09-font-display#fallback]
[src: css-for-js/06-typography-and-media/09-font-display#optional]

```css
@font-face { font-family: 'Brand Fallback'; src: local('Arial');
             size-adjust: 95%; ascent-override: 90%; descent-override: 20%; }
body { font-family: 'Brand', 'Brand Fallback', sans-serif; }
```
- Metric overrides match the fallback to the web font so the swap does not
  shift layout (generate with a fallback-font tool, Fontaine or `next/font`;
  Safari lacked the overrides, ~80% benefit).
  [src: css-for-js/06-typography-and-media/09-font-display#font-matching]
- Catalog QA: Chrome rounds ascent and descent to whole pixels, so a
  textbook `ascent-override: 90.23%` can land a hair under a pixel boundary,
  cost 1px per line and rewrap; nudge the overrides up slightly. Measure
  `size-adjust` from the real font file (off-screen width test), not
  published figures; verify with `line-height: normal` (a fixed line-height
  hides ascent/descent differences), in a box that does not stretch the
  text (jwc-css-layout grid-3), with sample text that wraps identically at
  every width in play.
- "Ransom note": with `fallback`/`optional` and several static files one
  weight can time out; a variable font or `swap` avoids it.
- Test with throttling and local fonts disabled; on your machine the font is
  cached. Google's snippet bakes `display=swap` into the URL; change it.
  [src: css-for-js/06-typography-and-media/09-font-display#font-loading-ux]

## font-4 Icons

```jsx
<button>
  <HelpCircle />
  <span className="visually-hidden">Visit the help center</span>
</button>
```
```css
button svg { display: block; }
```
- SVG icons (Lucide, the larger Feather fork; Phosphor; Material) via the
  package binding (PascalCase names): crisp, sized with `width`,
  `currentColor`, multi-colour, animatable, tree-shaken. Icon fonts inherit
  text problems and need `font-display: block`.
  [src: css-for-js/06-typography-and-media/12-icons]
- Screen readers cannot read shapes: visually-hidden text (or `aria-hidden`
  + fallback text for icon fonts).
  [src: css-for-js/06-typography-and-media/12-icons#using-icons]
- Inline SVG gets the image "magic space"; a descendant selector here is the
  justified exception to styled-2 because the SVG is third-party.
  [src: css-for-js/06-typography-and-media/12-icons#spacing-issues]
- Icon boxes in Figma can be larger than the glyph; measure the real
  bounding box before positioning. [src: video:502715607@6:57]
