# Typography reference (jwc-css-styling, type-1..4)

Lesson sources: harvest-project KB (not bundled). Topic note:
`jwc-course-notes/topics/typography-and-text-layout.md`. Fonts: `fonts-icons.md`.

## type-1 Fundamentals

```css
p { line-height: 1.5; max-width: 50ch; }
.label { font-weight: 700; }            /* UI label: CSS is enough */
.eyebrow { text-transform: uppercase; }  /* keep source casing */
nav a { text-decoration: none; }         /* only when it already reads as a link */
```
- Browser line-height (~1.15-1.2) fails WCAG text spacing; unitless scales
  per element. React `lineHeight: 24` is a 24x multiplier.
  [src: css-for-js/00-recap/07-typography#spacing]
- `1ch` is the width of "0"; a chunky-zero font gives longer lines, so
  calibrate by eye to 50-75 characters.
  [src: css-for-js/06-typography-and-media/06-text-styling#line-length]
- `text-align: center` centers each line; `align-items: center` centers the
  box and leaves a multi-line paragraph left-aligned inside it.
  [src: css-for-js/06-typography-and-media/06-text-styling#text-alignment]
- `strong`/`em` for meaning in copy (screen readers voice them); `b`/`i`
  are valid but rarely used. Load real weights: simulated bold/italic looks
  poor. [src: css-for-js/00-recap/07-typography#styles-and-semantics]
  [src: css-for-js/00-recap/07-typography#bold-text]
- Underline means link on the web. [src: css-for-js/00-recap/07-typography#underlined-text]

## type-2 Wrapping and rendering

```css
.prose { overflow-wrap: break-word; hyphens: auto; }   /* needs <html lang> */
h2 { text-wrap: balance; }                             /* enhancement */
```
- Line breaking uses soft-wrap opportunities (whitespace, `-`); a word wider
  than the box with none overflows. `break-word` breaks after any character
  only as a last resort; `hyphens: auto` adds the hyphen and prefers
  hyphenating, but varies by browser/OS/language (mostly English, Chrome
  hyphenates URLs on macOS not Windows, Firefox skips capitalized words).
  [src: css-for-js/06-typography-and-media/03-text-overflow#wrapping-onto-multiple-lines]
  [src: css-for-js/06-typography-and-media/03-text-overflow#hyphenation]
- Catalog QA: test long unbroken strings in a context with no inherited
  `overflow-wrap`; docs frameworks such as Starlight set `break-word` on `p`
  and `code`, which masks the default overflow. Reset it on the test stage.
- `&nbsp;` binds pairs ("$10 USD"); it is not a spacing tool.
  [src: css-for-js/06-typography-and-media/03-text-overflow]
- Rendering differs per browser/OS (kerning, rasterization, Windows colour
  fringes). Custom kerning: `font-kerning: none` + per-span `letter-spacing`,
  only with a designer. `-webkit-font-smoothing: antialiased` is a macOS-only
  optional refinement; `-moz-osx-font-smoothing` shows no visible change.
  [src: css-for-js/06-typography-and-media/02-text-rendering#kerning]
  [src: css-for-js/06-typography-and-media/02-text-rendering#font-smoothing]

## type-3 Truncation

```css
.name    { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 250px; }
.summary { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 4; overflow: hidden; }
.card .summary { align-self: flex-start; }   /* stop the stretch */
```
- Overflow handling runs after line breaking: without `nowrap` the text wraps
  and nothing truncates; `text-overflow` needs `overflow: hidden`.
  [src: css-for-js/06-typography-and-media/03-text-overflow#single-line-ellipsis]
- `-webkit-line-clamp` works everywhere despite the prefix; it clips height,
  so a stretched flex/grid item grows back and shows all lines.
  [src: css-for-js/06-typography-and-media/03-text-overflow#multi-line-ellipsis]
- Truncate only what the user does not need in full (known names, previews);
  similar names truncate identically.

## type-4 Print layouts, columns, floats

```css
.book { column-count: 2; column-gap: 8rem; }
.book p { break-inside: avoid; }
.book p + p { text-indent: 2em; }                 /* space OR indent, not both */
.book p:first-of-type::first-letter { float: left; font-size: 3em; line-height: 1; margin-right: 0.2em; }

ul  { --gap: 16px; column-count: 3; column-gap: var(--gap); padding: var(--gap); }
li  { break-inside: avoid; }
img { display: block; width: 100%; margin-bottom: var(--gap); }

.avatar { float: left; shape-outside: circle(); shape-margin: 16px; margin-right: 16px; }
.clearfix::after { content: ''; display: block; clear: both; }
```
- Columns balance heights and reflow when content changes; new items land in
  the last column and redistribute, and tab order runs down each column, so
  no masonry for feeds, infinite scroll or keyboard-heavy UI.
  [src: css-for-js/06-typography-and-media/04-print-style-text#column-layout]
  [src: css-for-js/06-typography-and-media/05-masonry-layout#limitations]
- Justify only wide columns; narrow ones get rivers or heavy hyphenation.
  [src: css-for-js/06-typography-and-media/04-print-style-text#justified-alignment]
- `text-indent` on all paragraphs also indents the drop-cap paragraph;
  exclude the first. `initial-letter` will replace the float once Firefox
  ships it. [src: video:558277621@3:21] [src: video:558277621@4:23]
- The gap under inline images is line-height space, fixed by `display:
  block` (the masonry video misnames it letter-spacing).
  [src: css-for-js/06-typography-and-media/05-masonry-layout#what-is-masonry-layout]
- Floats: out of flow, so the parent ignores them (clearfix); no default
  margin, add it on the text side; `shape-margin` cannot push past the
  content box; `float: inline-start` has slightly worse support. Text wrap
  and shapes only, never page layout.
  [src: css-for-js/09-little-big-details/12-floats#quick-reminder]
  [src: css-for-js/09-little-big-details/12-floats#clearfixing]
  [src: css-for-js/09-little-big-details/12-floats#shapes]
