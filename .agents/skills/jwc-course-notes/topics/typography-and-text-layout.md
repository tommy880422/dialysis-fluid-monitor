---
topic: typography-and-text-layout
title: "Typography: text rendering, overflow/wrapping, print-style layouts, columns, floats, text styling"
courses: [css-for-js]
lessons:
  - css-for-js/00-recap/07-typography
  - css-for-js/06-typography-and-media/01-introduction
  - css-for-js/06-typography-and-media/02-text-rendering
  - css-for-js/06-typography-and-media/03-text-overflow
  - css-for-js/06-typography-and-media/04-print-style-text
  - css-for-js/06-typography-and-media/05-masonry-layout
  - css-for-js/06-typography-and-media/06-text-styling
  - css-for-js/09-little-big-details/12-floats
videos: [558276533, 558277621, 555890644]
related: [web-fonts-and-icons, css-units-variables-and-fluid-values, images-and-media]
skill: jwc-css-styling
status: draft
---

# Typography: text rendering, overflow/wrapping, print-style layouts, columns, floats, text styling

## Mental model

- Text is the most important content on a page, and CSS offers only
  *cosmetic* control over it: bold/italic/underline via CSS do not change
  meaning, so semantic tags (`strong`, `em`) carry the meaning for copy, while
  UI labels can be styled purely with CSS.
  [src: css-for-js/00-recap/07-typography#styles-and-semantics]
- Module 6 scope: text rendering, overflow, two alternate layout modes
  (floats and columns), then fonts, icons and images.
  [src: css-for-js/06-typography-and-media/01-introduction]
- The same HTML/CSS never renders pixel-identically: browsers implement
  different kerning, and OS plus browser rasterize/anti-alias vector glyphs
  differently (Windows even adds colored fringes).
  [src: css-for-js/06-typography-and-media/02-text-rendering#kerning]
  [src: css-for-js/06-typography-and-media/02-text-rendering#text-rasterization]
- Line breaking works on *soft wrap opportunities* (whitespace and `-`). A word
  is an unbreakable run; if one word is wider than the box and no opportunity
  exists, it overflows. Overflow handling (`overflow`, `text-overflow`) runs
  *after* line breaking. [src: css-for-js/06-typography-and-media/03-text-overflow]
  [src: css-for-js/06-typography-and-media/03-text-overflow#single-line-ellipsis]
- Multi-column layout is a distinct layout mode: it splits content across
  columns, balances heights, and re-flows when content changes. That is what
  makes both print-style text and a simple masonry possible.
  [src: css-for-js/06-typography-and-media/04-print-style-text#column-layout]
- A float takes an element out of flow (like absolute positioning) and lets
  inline content wrap around it. It can wrap around a *shape*, not just a
  rectangle. [src: css-for-js/09-little-big-details/12-floats#quick-reminder]
  [src: css-for-js/09-little-big-details/12-floats#shapes]
- `text-align` moves characters inside each line of a block; Flexbox/Grid
  alignment moves the block as a whole. They are not interchangeable.
  [src: css-for-js/06-typography-and-media/06-text-styling#text-alignment]

## Rules of thumb

### Text fundamentals

1. Give body text a unitless `line-height` of at least 1.5. Why: browser
   defaults (about 1.15 to 1.2) are too tight and fail the WCAG text-spacing
   guideline; a unitless number scales with each element's own font size.
   In React inline styles `lineHeight: 24` is a unitless 24x multiplier, not
   24px, so write the ratio (1.5) or a string with a unit.
   [src: css-for-js/00-recap/07-typography#spacing]
2. Reserve underline for links. Why: on the web underline means "link", so
   decorative underlines confuse people; nav links may skip it when their
   presentation already reads as links (`text-decoration: none`).
   [src: css-for-js/00-recap/07-typography#underlined-text]
3. Use `strong` and `em` for meaningful emphasis in copy, and CSS
   `font-weight` for pure UI styling (form labels). Why: screen readers
   voice `em`/`strong` differently; CSS bold is invisible to them.
   [src: css-for-js/00-recap/07-typography#styles-and-semantics]
4. Apply casing with `text-transform` rather than retyping the content. Why:
   the original casing stays in the markup, and undoing an all-caps design
   is one declaration, not a content hunt.
   [src: css-for-js/00-recap/07-typography#text-transforms]
5. Use `text-align` for text only, and Flexbox/Grid alignment for positioning
   blocks. Why: `align-items: center` centers the paragraph *box*, so a
   multi-line paragraph still reads left-aligned inside it; `text-align:
   center` centers each line. [src: css-for-js/06-typography-and-media/06-text-styling#text-alignment]
   [src: css-for-js/00-recap/07-typography#alignment]
6. Cap line length at roughly 50 to 75 characters with `max-width` in `ch`
   (for example `max-width: 50ch`). Why: very long lines tire the eye and make
   it hard to find the next line. `1ch` is the width of "0" in the current
   font, so calibrate by eye: a chunky-zero font gives longer lines than the
   number suggests. [src: css-for-js/06-typography-and-media/06-text-styling#line-length]
7. Write font stacks that end in a generic family (`'Roboto', Arial,
   sans-serif`), quoting web-font names. Why: if the download fails or is
   slow, the browser falls through the list; `system-ui` gives a native look.
   [src: css-for-js/00-recap/07-typography#font-families]
   [src: css-for-js/00-recap/07-typography#web-fonts]

### Rendering differences

8. Do not try to match text pixel for pixel across browsers and operating
   systems. If a heading truly needs custom kerning, disable it with
   `font-kerning: none`, wrap letters in spans and set per-span
   `letter-spacing`; only do this with a designer guiding. Why: kerning and
   rasterization are implemented per browser/OS and `letter-spacing` just
   multiplies whatever kerning exists.
   [src: css-for-js/06-typography-and-media/02-text-rendering#kerning]
9. Treat `-webkit-font-smoothing: antialiased` as an optional macOS-only
   refinement (put it in your global reset if you like crisper retina text).
   Why: it affects only macOS Chrome/Safari/Edge, there is no equivalent
   control on Windows, and `-moz-osx-font-smoothing` shows no visible change;
   macOS has dropped subpixel antialiasing by default since 2018 but
   browsers need the property to follow.
   [src: css-for-js/06-typography-and-media/02-text-rendering#font-smoothing]
   [src: css-for-js/06-typography-and-media/02-text-rendering#other-browsers]

### Wrapping and overflow

10. For user content with long words or URLs set `overflow-wrap: break-word`
    (add `hyphens: auto` for print-style breaking, with a `lang` on `<html>`).
    Why: break-word permits a break after any character only when no soft
    wrap opportunity exists, so text never overflows; `hyphens: auto` adds the
    visible hyphen and prefers hyphenation over pushing words down, but its
    behaviour varies by browser, OS and language, so combine both.
    [src: css-for-js/06-typography-and-media/03-text-overflow#wrapping-onto-multiple-lines]
    [src: css-for-js/06-typography-and-media/03-text-overflow#hyphenation]
11. Before relying on hyphenation, check that `<html lang="...">` is set and
    expect gaps: it is mainly English, Chrome may hyphenate URLs on macOS but
    not Windows, and Firefox skips capitalized words, which matters for
    Title Case headings. Why: tests on one browser will mislead.
    [src: css-for-js/06-typography-and-media/03-text-overflow#hyphenation]
    [src: css-for-js/06-typography-and-media/03-text-overflow#improve-text-formatting]
12. For a single-line ellipsis use all three: `white-space: nowrap;
    overflow: hidden; text-overflow: ellipsis;` plus a constrained width.
    Why: overflow handling runs after line breaking, so without `nowrap` the
    text just wraps and nothing overflows to truncate; `overflow: hidden` is
    required for `text-overflow` to apply at all.
    [src: css-for-js/06-typography-and-media/03-text-overflow#single-line-ellipsis]
13. For a multi-line ellipsis use `display: -webkit-box;
    -webkit-box-orient: vertical; -webkit-line-clamp: N; overflow: hidden;`.
    Why: the property works everywhere despite the prefix, and the clamp
    shrinks the box height while `overflow: hidden` hides the rest.
    [src: css-for-js/06-typography-and-media/03-text-overflow#multi-line-ellipsis]
    [src: video:558276533@1:17]
14. When a line-clamped paragraph sits in a Flexbox/Grid cell with a fixed
    height, add `align-self: flex-start` (or otherwise stop the stretch). Why:
    clamping only reduces the element's height; a stretched item grows back
    and the clipped lines reappear.
    [src: css-for-js/06-typography-and-media/03-text-overflow#multi-line-ellipsis]
15. Truncate only text the user does not need in full (names they know,
    previews/abstracts); otherwise wrap or provide an expand path. Why:
    hidden text is unreadable, and similar names can truncate identically.
    [src: css-for-js/06-typography-and-media/03-text-overflow#single-line-ellipsis]
16. Bind unbreakable pairs ("$10&nbsp;USD") with `&nbsp;`, and balance
    headings with `text-wrap: balance` as progressive enhancement (about 70%
    support in early 2024), not for indentation. Why: both fix awkward breaks
    or widows without extra markup, but `nbsp` as spacing is a hack.
    [src: css-for-js/06-typography-and-media/03-text-overflow]

### Print-style layouts, columns and masonry

17. Use `column-count` (or `columns`) with `column-gap` for book/magazine
    text, and `break-inside: avoid` on children that must not split.
    Why: columns balance heights automatically and the container can grow
    or shrink, which no other layout mode does for flowing text.
    [src: css-for-js/06-typography-and-media/04-print-style-text#column-layout]
    [src: video:558277621@0:00]
18. Separate paragraphs with either space or indentation, never both. For
    indentation use `text-indent` (about 2em) on every paragraph except the
    first of a section. Why: that is the print convention; `text-indent` is
    explicit and old as IE6, unlike margin on `::first-letter`. Justify
    only when columns are wide enough; narrow justified columns get
    awkward gaps or heavy hyphenation, where ragged text is better.
    [src: css-for-js/06-typography-and-media/04-print-style-text#indentation]
    [src: css-for-js/06-typography-and-media/04-print-style-text#justified-alignment]
    [src: video:558277621@3:21]
19. Build a drop cap by targeting `p:first-of-type::first-letter` and floating
    the letter left with an `em`-based font size, `line-height: 1`-ish and a
    small right margin; use `em` for such dependent sizes. Why: floating
    pulls the letter out of flow so the lines wrap around it, and `em`
    keeps it proportional to the paragraph text. `initial-letter` will
    replace this once Firefox supports it.
    [src: video:558277621@4:23] [src: video:558277621@2:05]
    [src: css-for-js/06-typography-and-media/04-print-style-text#solution]
20. To make a masonry grid with columns: `column-count: 3`, set the gap in
    one variable used for `column-gap`, padding and image `margin-bottom`,
    make images `display: block; width: 100%`, and set `break-inside: avoid`
    on items. Why: the columns do the packing; `display: block` removes the
    inline baseline gap under images, and `width: 100%` sizes images to their
    column.
    [src: css-for-js/06-typography-and-media/05-masonry-layout]
    [src: video:555890644@1:19] [src: video:555890644@3:53]
21. Do not use column masonry when order matters (feeds, infinite scroll,
    keyboard-heavy UI). Why: items flow top-to-bottom per column, tab order
    follows that, and appended items land in the last column and
    redistribute. Use a JS library, or the `order` plus `:nth-of-type`
    flex trick if order matters.
    [src: css-for-js/06-typography-and-media/05-masonry-layout#limitations]
    [src: css-for-js/06-typography-and-media/05-masonry-layout#the-future]

### Floats

22. Use `float` to wrap text around images or other embedded elements; add
    the margin on the side facing the text (`margin-right` for `float:
    left`) because floats get no default margin. Why: the text otherwise runs
    flush against the object. Do not use floats for page layout anymore.
    [src: css-for-js/06-typography-and-media/04-print-style-text#floats]
    [src: css-for-js/09-little-big-details/12-floats#quick-reminder]
23. When a float is taller than its sibling text, contain it: put a
    `clear` element after it or add the clearfix (`.clearfix::after {
    content: ''; display: block; clear: both; }`) on the parent. Why: floats
    are out of flow, so the parent ignores them and the float spills out.
    [src: css-for-js/09-little-big-details/12-floats#clearfixing]
24. For text hugging a non-rectangular image, use `shape-outside` (circle,
    polygon, path, or an image URL with transparency) plus `shape-margin`
    for breathing room, still adding a normal margin. Why: `shape-margin`
    cannot push content beyond the float's content box. Pair with
    `text-align: justify; hyphens: auto` for a magazine look.
    [src: css-for-js/09-little-big-details/12-floats#shapes]

## Patterns

- Rule 1: `p { line-height: 1.5; }`
- Rule 6: `p { max-width: 50ch; }`
- Rule 10: `.prose { overflow-wrap: break-word; hyphens: auto; }`
- Rule 12: `.name { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 250px; }`
- Rule 13, four-line clamp:
  `.summary { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 4; overflow: hidden; }`
- Rule 14: `.card .summary { align-self: flex-start; }`
- Rule 17: `.book { column-count: 2; column-gap: 8rem; } .book p { break-inside: avoid; }`
- Rule 18: `p + p { text-indent: 2em; }` (indent every paragraph after the first)
- Rule 19 (drop cap):
  `p:first-of-type::first-letter { float: left; font-size: 3em; line-height: 1; margin-right: 0.2em; }`
- Rule 20, masonry:
  `ul { --gap: 16px; column-count: 3; column-gap: var(--gap); padding: var(--gap); }`
  `li { break-inside: avoid; } img { display: block; width: 100%; margin-bottom: var(--gap); }`
- Rule 23: `.clearfix::after { content: ''; display: block; clear: both; }`
- Rule 24: `.avatar { float: left; shape-outside: circle(); shape-margin: 16px; margin-right: 16px; }`

## Gotchas

- `overflow: hidden` is mandatory for `text-overflow`; and without `nowrap`
  the ellipsis never appears because the text wraps first.
  [src: css-for-js/06-typography-and-media/03-text-overflow#ellipsis]
  [src: css-for-js/06-typography-and-media/03-text-overflow#single-line-ellipsis]
- `-webkit-line-clamp` does not delete text; it clips height, so a stretched
  flex/grid item shows the full text again.
  [src: css-for-js/06-typography-and-media/03-text-overflow#multi-line-ellipsis]
- Columns re-balance on content changes: new items are added to the last
  column, then everything redistributes.
  [src: css-for-js/06-typography-and-media/05-masonry-layout#limitations]
- The vertical gap under images inside a masonry or text block is the inline
  "line-height" gap, fixed with `display: block` (the masonry video says
  "letter-spacing" at 2:16; the lesson corrects this to line-height).
  [src: css-for-js/06-typography-and-media/05-masonry-layout#what-is-masonry-layout]
  [src: video:555890644@1:19]
- `text-indent` applied to all paragraphs also indents the drop-cap
  paragraph, so exclude the first one.
  [src: video:558277621@3:21]
- Windows uses colored anti-aliasing fringes; there is no CSS to change
  Windows text rendering.
  [src: css-for-js/06-typography-and-media/02-text-rendering#text-rasterization]
- `<b>` and `<i>` are valid (un-deprecated) in HTML5 but the instructor rarely
  uses them; favour `strong`/`em` for copy.
  [src: css-for-js/00-recap/07-typography#styles-and-semantics]
- Simulated bold/italic from the browser looks poor when only one weight or
  style is supplied; load the real weights.
  [src: css-for-js/00-recap/07-typography#bold-text]
- `shape-outside` has good support (not IE); `float: inline-start/end` has
  slightly worse support than `left/right`.
  [src: css-for-js/09-little-big-details/12-floats#quick-reminder]

## Exercises worth redoing

- Improve text formatting (multi-line ellipsis plus hyphenation on cards):
  [src: css-for-js/06-typography-and-media/03-text-overflow#improve-text-formatting]
- Build a book (columns, indent, drop cap, justified, gradient crease):
  [src: css-for-js/06-typography-and-media/04-print-style-text#build-a-book]
- Masonry grid with the video's CSS variable gap:
  [src: css-for-js/06-typography-and-media/05-masonry-layout]

## Sources

kb/courses/css-for-js/00-recap/07-typography.md,
kb/courses/css-for-js/06-typography-and-media/{01-introduction, 02-text-rendering,
03-text-overflow, 04-print-style-text, 05-masonry-layout, 06-text-styling}.md,
kb/courses/css-for-js/09-little-big-details/12-floats.md;
kb/videos/{558276533, 558277621, 555890644}.md
