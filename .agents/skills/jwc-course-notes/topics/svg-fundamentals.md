---
topic: svg-fundamentals
title: "SVG fundamentals: shapes, strokes and fills, viewBox, paths and arcs, transforms in SVG"
courses: [wham]
lessons:
  - wham/02-svg/00-introduction
  - wham/02-svg/01-basic-shapes
  - wham/02-svg/01.01-strokes-and-fills
  - wham/02-svg/01.02-basic-shapes-exercises
  - wham/02-svg/01.03-outlined-text
  - wham/02-svg/01.04-svg-gotchas
  - wham/02-svg/02-viewbox
  - wham/02-svg/02.01-aspect-ratio
  - wham/02-svg/02.02-scaling-stroke
  - wham/02-svg/03-paths
  - wham/02-svg/03.01-path-commands
  - wham/02-svg/03.02-arc
  - wham/02-svg/03.03-pathstepper
  - wham/02-svg/03.04-path-exercises
  - wham/02-svg/03.05-sugar
  - wham/02-svg/09-transforms-in-svg
videos: [1086143316, 1086143409, 1086143471, 1098210633, 1096391964, 1100715753]
related: [svg-animation-masks-and-react, web-fonts-and-icons, canvas-fundamentals-and-techniques]
skill: jwc-animation
status: draft
---

# SVG fundamentals: shapes, strokes and fills, viewBox, paths and arcs, transforms in SVG

## Mental model

- SVG is "HTML for illustration": a second vocabulary (`circle`, `rect`,
  `polygon`, `path`, `g`, `text`) that is only valid inside an `<svg>` tag.
  Used through `<img>` it is just a picture; written inline it is part of
  the DOM, so CSS selectors, transitions and JS can reach every node.
  [src: wham/02-svg/00-introduction] [src: wham/02-svg/01-basic-shapes]
- Two kinds of attributes: *geometry* (`x`, `y`, `r`, `cx`, `x1`, `points`,
  `d`) place and size shapes; *presentational* (`fill`, `stroke`,
  `stroke-width`, `stroke-dasharray`, ...) are secretly CSS properties.
  A CSS declaration beats the same attribute, and the properties inherit, so
  one `fill="none"` on the root `<svg>` reaches every child.
  [src: wham/02-svg/01-basic-shapes#lines] [src: wham/02-svg/01.01-strokes-and-fills#preventing-default-fills]
- Painting defaults differ from CSS boxes: shapes are filled black unless
  told otherwise (except `<line>`), the stroke is centered on the outline
  (never inside/outside), the SVG root clips overflow, and stacking order is
  DOM order only. [src: wham/02-svg/01.01-strokes-and-fills#fills]
  [src: wham/02-svg/01-basic-shapes#rectangles] [src: wham/02-svg/01.04-svg-gotchas#stacking-order]
- The canvas is an infinite coordinate field with the origin top-left and y
  growing downward. `viewBox="minX minY w h"` picks which rectangle of that
  field is visible: the first pair pans, the second pair zooms. `width` and
  `height` (or CSS) set the rendered size independently, which is what makes
  the image scale. [src: wham/02-svg/02-viewbox]
- A `<path>` is one continuous pen stroke described by `d`. Each command is
  a letter plus arguments; every command starts where the previous one
  ended, which is why a path must begin with a move (`M`). Uppercase =
  absolute coordinates, lowercase = relative to the pen.
  [src: wham/02-svg/03-paths] [src: video:1096391964@2:23] [src: wham/02-svg/03.05-sugar#relative-commands]
- Curves come in two families: Bezier (`Q` one control point, `C` two) for
  organic swoops, and elliptical arcs (`A`) for round symmetrical shapes.
  An arc is "a hypothetical ellipse that passes through the start and end
  points"; the radii, a large-arc flag and a sweep flag choose among the
  candidate ellipses and routes. [src: wham/02-svg/03.01-path-commands]
  [src: wham/02-svg/03.02-arc]
- SVG transforms pivot around the viewBox, not around the element: the
  CSS `transform-origin: center` keyword resolves against the whole SVG
  viewable area for every SVG child. [src: wham/02-svg/09-transforms-in-svg]

## Rules of thumb

### Setup and styling

1. Inline the SVG (or render it from JSX) whenever any part of it needs to
   be styled, hovered or animated; keep `<img src>` for static pictures.
   Why: only inline SVG exposes its nodes to CSS and JS.
   [src: wham/02-svg/00-introduction]
2. Hand-write small icons and illustrations in the editor, but switch to a
   design tool (Figma pen tool) once shapes involve chained curves or lots
   of detail. Why: exported markup is optimised in ways that make single
   elements hard to animate, yet hand-tuning smooth chained Beziers is
   tedious. [src: wham/02-svg/00-introduction] [src: wham/02-svg/03.05-sugar#chained-curves]
3. Always decide the fill explicitly: a colour, `none`, or `currentColor`
   (matches the surrounding text colour, great for icons). For stroke-only
   icons put `fill="none"` once on the root `<svg>`. Why: the implicit fill
   is black, even on dark pages, and even polylines get filled.
   [src: wham/02-svg/01.01-strokes-and-fills#preventing-default-fills]
   [src: wham/02-svg/01.01-strokes-and-fills#inheriting-text-color]
4. Set `overflow: visible` on the `<svg>` when strokes or shapes reach its
   bounds (rings, sparklines) instead of shrinking the artwork. Why: the
   stroke straddles the edge so half of it is clipped, and the default is
   the reverse of normal CSS. [src: wham/02-svg/01.01-strokes-and-fills#allowing-overflow]
   [src: video:1098210633@3:12]
5. Default to `stroke-linecap: round` and `stroke-linejoin: round`. Why:
   friendlier lines, and it dodges `miter` joins, which sprout long spikes
   and silently flip to bevel below roughly 30 degrees; if you need sharp
   corners, raise `stroke-miterlimit` (e.g. 100).
   [src: wham/02-svg/01.01-strokes-and-fills#caps-and-joins]
6. Control stacking by reordering elements, never by `z-index`. Why:
   `z-index` has no effect in SVG, and reordering costs nothing because
   there is no tab order or layout to disturb. [src: wham/02-svg/01.04-svg-gotchas#stacking-order]
7. Pick the shape primitive by behaviour. Pills need `rx` = half the height
   (the `border-radius: 10000px` trick yields ovals in SVG; you know the
   pixel size anyway); one radius attribute suffices for circular corners.
   `polyline` is open, `polygon` auto-closes; "regular" polygons need
   trigonometry. Never expect a zero-width rect or zero-radius circle to
   draw a hairline, it disappears. [src: wham/02-svg/01-basic-shapes#rectangles]
   [src: wham/02-svg/01-basic-shapes#polygons] [src: wham/02-svg/01.01-strokes-and-fills#strokes]
8. For outlined text use `fill` = page background, `stroke` = outline
   colour, and `paint-order: stroke fill`, plus `stroke-linejoin: round`
   for soft outlines. Why: the stroke is centered on the glyph edge, so
   painting it first lets the fill hide the inner half and the letters keep
   their width. The same works on HTML with `-webkit-text-stroke`; since
   `paint-order` on HTML has less support, choose a stroke thin enough
   (about 3px) to stay legible when it is ignored.
   [src: wham/02-svg/01.03-outlined-text] [src: wham/02-svg/01.03-outlined-text#text-strokes-in-html]
9. Use `<text>` only for short single-line labels (chart axes); it never
   wraps. Anchor with `text-anchor` / `dominant-baseline` and style a run
   with `<tspan>`. Why: it is far more primitive than HTML text.
   [src: wham/02-svg/01-basic-shapes#text]
10. When creating SVG nodes from plain JavaScript use
    `document.createElementNS('http://www.w3.org/2000/svg', tag)`; plain
    `createElement('circle')` silently makes an inert HTML element. React
    picks the right namespace itself, and `xmlns` is only needed for
    SVG files used outside HTML. [src: wham/02-svg/01.04-svg-gotchas#dynamically-created-elements]
11. Derive geometry from data instead of hand-placing points (sparklines,
    charts): map the index onto 0..width and the value onto the height,
    **inverting y** because SVG's zero is the top; one `<polyline>` replaces
    a chart library for a simple graph. Why: otherwise the graph renders
    upside down. [src: wham/02-svg/01.02-basic-shapes-exercises#spark-lines]
    [src: video:1098210633@2:26] [src: video:1098210633@0:50]
12. Build partial strokes (a smile, a gauge arc) from a circle plus one
    dash: a `stroke-dasharray` such as `dash, 2000` with a gap far bigger
    than the shape guarantees a single dash, and `stroke-dashoffset` slides
    it into place (tune by eye). A 0-length dash with round caps makes dots.
    [src: wham/02-svg/01.01-strokes-and-fills#dashes] [src: video:1086143471@0:45]
    [src: video:1086143471@1:31]

### viewBox and scaling

13. Always give an SVG a `viewBox` and size it with `width`/`height` or CSS.
    Use one internal grid for the whole icon set (24x24) and keep the
    viewBox values static. Why: shapes then scale with the element and you
    never recompute coordinates; panning/zooming the viewBox is for giant
    charts only. [src: wham/02-svg/02-viewbox] [src: wham/02-svg/02-viewbox#a-more-realistic-example]
14. Do not stretch an icon far beyond its design size (roughly 1.5-2x).
    Why: vectors stay sharp but detail density stops fitting; ship a second,
    more detailed drawing for large uses. [src: wham/02-svg/02-viewbox#a-more-realistic-example]
15. For decorative stretchy shapes (swoop dividers) set
    `preserveAspectRatio="none"`; the default keeps the aspect ratio and
    leaves empty bands. To avoid absurd squishing on narrow screens, fix a
    height, give the SVG a `min-width`, and wrap it in a flex-centered
    `overflow: hidden` parent so it crops equally on both sides.
    [src: wham/02-svg/02.01-aspect-ratio] [src: wham/02-svg/02.01-aspect-ratio#cropping-below-a-certain-size]
16. Add `vector-effect: non-scaling-stroke` (e.g. `svg * { ... }`) to
    stretched SVGs with strokes, but leave it off for icons whose stroke
    width is meant to scale with the viewBox. Why: under non-uniform
    stretching strokes thin out on one axis; the property keeps stroke width
    in screen pixels, which also breaks "2 units of a 24 grid" thinking.
    [src: wham/02-svg/02.02-scaling-stroke]

### Paths and arcs

17. Reach for `<path>` only when you need Beziers or arcs; lines and
    polylines are simpler (and animate piece by piece). Format `d` over
    several lines with commas between pairs, one command per line. Why:
    minifier-style smushed data saves nothing after gzip and is unreadable.
    [src: wham/02-svg/03-paths] [src: video:1096391964@3:55]
18. Start every path with `M`; close shapes with `Z` when caps are `butt` or
    `square` (the closing join is real, a line back to the start leaves two
    separate caps). `Z` is not required to get a fill. Why: a missing move
    command makes the path vanish with a console error.
    [src: wham/02-svg/03.01-path-commands#move] [src: wham/02-svg/03.01-path-commands#closing-paths]
    [src: video:1096391964@3:10]
19. When drawing curves or arcs by hand, write the start and end points
    first and leave placeholders for the control points / flags, then fix
    them one at a time. For Beziers think "handles pinching the line";
    use `C` when the curve has an S bend or needs sharper control, `Q`
    otherwise. Why: knowing both endpoints removes most of the guesswork.
    [src: wham/02-svg/03.04-path-exercises#shape-circuit] [src: video:1100715753@1:35]
    [src: video:1100715753@4:05] [src: wham/02-svg/03.01-path-commands]
20. Use arcs for circular/elliptical bends and Beziers for organic swoops;
    you often need both. For the arc flags: large-arc picks the long (1) or
    short (0) route between the points, sweep picks clockwise (1) or
    counter-clockwise (0) as the pen travels start-to-end. With only four
    flag combinations, trial and error is acceptable. If radii are too small
    to reach, the browser scales the ellipse up rather than failing, so do
    not depend on it. [src: wham/02-svg/03.02-arc#large-vs-small-arcs]
    [src: wham/02-svg/03.02-arc#clockwise-vs-counter-clockwise-arcs] [src: wham/02-svg/03.02-arc#ellipse-radius]
    [src: video:1100715753@2:26] [src: video:1100715753@3:12]
21. Leave arc `rotation` at 0 and absolute `M/L` coordinates; if the
    drawing must be tilted, draw it upright and rotate or translate it with
    `transform`. Why: rotating the hypothetical ellipse and relative
    commands add mental load that a transform removes.
    [src: wham/02-svg/03.02-arc#rotation] [src: wham/02-svg/03.05-sugar#relative-commands]
22. Skip `H`, `V`, implied lines and relative commands in your own code
    and learn them only to read other people's SVGs. If you must chain
    Beziers, match the incoming tangent angle or use `T` (quadratic) / `S`
    (cubic), which mirror the previous control point; otherwise there is a
    visible elbow. [src: wham/02-svg/03.05-sugar] [src: wham/02-svg/03.05-sugar#chained-curves]

### Transforms inside SVG

23. To rotate or scale an SVG element about its own centre, set
    `transform-origin` in pixel units equal to its own geometry (a text
    node at 150,100 gets `150px 100px`; a `rect` needs `x + width/2`,
    `y + height/2`; paths need a computed centre). In React, reuse the same
    variables for position and origin. Why: `center`/percentages resolve
    against the viewBox shared by all SVG nodes, and `transform-box` does
    not help reliably. [src: wham/02-svg/09-transforms-in-svg#the-fix]
24. To spin or move several shapes about a shared pivot, wrap them in a `<g>`
    and transform the group. Why: the group acts like a `div`, one transform
    and one origin instead of one per child.
    [src: wham/02-svg/09-transforms-in-svg#groups]

## Patterns

Rule 3 and 5, stroke-only icon with inherited colour:

```css
svg { fill: none; stroke: currentColor; stroke-width: 2px;
      stroke-linecap: round; stroke-linejoin: round; overflow: visible; }
```

Rule 8, outlined text (SVG or HTML):

```css
.outlined { fill: var(--bg); stroke: hotpink; stroke-width: 5px;
            paint-order: stroke fill; stroke-linejoin: round; }
h1.outlined { color: var(--bg); -webkit-text-stroke: 3px hotpink; }
```

Rule 10, create SVG nodes in vanilla JS:

```js
const NS = 'http://www.w3.org/2000/svg';
const dot = document.createElementNS(NS, 'circle');
dot.setAttribute('r', '4');
svg.appendChild(dot);
```

Rule 11, data to polyline points (y inverted, `normalize` from the lerp lesson):

```js
const pts = values.map((v, i) =>
  `${normalize(i, 0, values.length - 1, 0, W)},${normalize(v, 0, max, H, 0)}`);
polyline.setAttribute('points', pts.join(' '));
```

Rule 12, single dash used as a smile:

```html
<circle cx="120" cy="90" r="80" fill="none" stroke="brown" stroke-width="10"
  stroke-linecap="round" stroke-dasharray="90 2000" stroke-dashoffset="-80" />
```

Rule 15 and 16, stretchy swoop that crops instead of squashing:

```css
.wrap { display: flex; justify-content: center; overflow: hidden; }
.swoop { width: 100%; height: 200px; min-width: 450px; }
.swoop * { vector-effect: non-scaling-stroke; } /* only if strokes must stay thin */
```

Rule 19 and 20, arc skeleton with the unknowns marked:

```html
<path d="M 19,6 L 21,8 A 3,3 0 1 1 21,4 Z" />
<!-- A rx,ry rotation large-arc sweep end-x,end-y -->
```

Rule 23, rotate text about its own position:

```jsx
<text x={x} y={y}
  style={{ transform: 'rotate(45deg)', transformOrigin: `${x}px ${y}px` }} />
```

## Gotchas

- A circle's stroke (and so its dashes) always starts at the 3 o'clock
  position and you cannot change it; rotate the element instead (with
  `transform-origin: center`, see rule 23).
  [src: video:1103573831@1:37]
- Strokes cannot be placed inside or outside the outline, so "border-like"
  SVG shapes need an inset or a mask. [src: wham/02-svg/01-basic-shapes#rectangles]
- `<line>` and other zero-area shapes are "degenerate": no stroke is
  painted for zero length, zero width/height, or zero radius.
  [src: wham/02-svg/01.01-strokes-and-fills#strokes]
- Percentages are fine for `transform-origin` but cannot be used inside
  path instructions, so pixel (viewBox) units are the default everywhere.
  [src: wham/02-svg/09-transforms-in-svg#the-fix]
- Lowercase path commands are a different command from uppercase ones;
  a stray `l` or `m` shifts everything after it relative to the pen.
  [src: wham/02-svg/03.01-path-commands#move]
- CSS `shape()` (path-like clip) exists but support was about 88% when the
  course was written and SVG offers filters, masks and an ecosystem, so
  it is not a replacement yet. [src: wham/02-svg/03-paths]
- Emoji/vector artwork details such as pupils or mouths read as "too high"
  only against the full face; adjust all `cy` values together, ideally from
  one variable in a templated setup. [src: video:1086143316@0:48]
  [src: video:1086143409@1:35]

## Exercises worth redoing

- Budget emoji set: eyes with ellipses, neutral mouth with a rounded line,
  smile via circle + single dash. [src: wham/02-svg/01.02-basic-shapes-exercises#budget-emoji]
- Spark lines from a values array, with y inversion and overflow visible.
  [src: wham/02-svg/01.02-basic-shapes-exercises#spark-lines]
- Shape circuit: trace a parallelogram, triangle, Pac-Man (arc flags) and a
  squiggle (single cubic) on a 12x12 grid over a 24x24 viewBox.
  [src: wham/02-svg/03.04-path-exercises#shape-circuit]
- PathStepper game (interactive widget; no text content to cite beyond the
  title). [src: wham/02-svg/03.03-pathstepper]

## Sources

- `kb/courses/wham/02-svg/` lessons 00 through 03.05 and 09 (listed in the
  front matter).
- `kb/videos/` transcripts 1086143316, 1086143409, 1086143471 (emoji),
  1098210633 (spark lines), 1096391964 (paths), 1100715753 (shape circuit).
