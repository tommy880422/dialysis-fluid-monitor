---
topic: flow-layout
title: "Flow layout: block/inline, width and height algorithms, margin collapse"
courses: [css-for-js]
lessons:
  - css-for-js/01-rendering-logic-1/09-flow-layout
  - css-for-js/01-rendering-logic-1/10-widths
  - css-for-js/01-rendering-logic-1/11-height
  - css-for-js/01-rendering-logic-1/11-margin-collapse-intro
  - css-for-js/01-rendering-logic-1/12-rules-of-margin-collapse
  - css-for-js/01-rendering-logic-1/13-will-it-collapse
  - css-for-js/01-rendering-logic-1/15-flow-workshop
  - css-for-js/01-rendering-logic-1/16-flow-workshop-solution
videos: [488245059, 520407797, 628467434, 482761574, 767087019]
related: [css-box-model]
skill: jwc-css-layout
status: pilot
---

# Flow layout: block/inline, width and height algorithms, margin collapse

## Mental model

- CSS is a set of *layout modes* (Flow, Positioned, Flexbox, Grid, Table,
  ...). Flow is the default, the "word processor" mode for documents.
  [src: css-for-js/01-rendering-logic-1/09-flow-layout]
- Two element types in Flow: *block* elements stack in the block direction
  and greedily take the full available width even if their content is
  narrow; *inline* elements sit in the text flow, can wrap across lines (one
  shape chopped into line boxes, "like a sushi roll"), and ignore `width`,
  `height` and vertical margin. Replaced elements (`img`, `video`,
  `canvas`) are inline but accept dimensions; picture a foreign object
  inside an inline wrapper. [src: css-for-js/01-rendering-logic-1/09-flow-layout#inline-elements-dont-want-to-make-a-fuss]
  [src: css-for-js/01-rendering-logic-1/09-flow-layout#block-elements-dont-share]
- `inline-block` is "a block in inline's clothing": internally it gets the
  whole CSS toolbox, externally the paragraph lays it out inline. The price
  is that it cannot line-wrap. [src: css-for-js/01-rendering-logic-1/09-flow-layout#the-deal-with-inline-block]
- **Width looks up the tree, height looks down.** A block's default
  `width: auto` fills the parent's content box minus its own margins;
  default height shrink-wraps the children. Percentages follow the same
  direction: `width: 50%` is half the parent's content width (computed
  before margins), `height: 50%` only works if the parent has a definite
  height. [src: css-for-js/01-rendering-logic-1/10-widths] [src: css-for-js/01-rendering-logic-1/11-height]
- Width keywords: `auto` (extrinsic, fill), `min-content` (narrowest
  without overflowing a word), `max-content` (never wraps),
  `fit-content` (max-content if it fits, else auto). `min-width`/`max-width`
  can mix units with `width`. [src: css-for-js/01-rendering-logic-1/10-widths#keyword-values]
- Margin collapse: adjacent block-direction margins in Flow layout share
  space; the bigger one wins. It is the main source of "my margin moved the
  parent" surprises. [src: css-for-js/01-rendering-logic-1/11-margin-collapse-intro]
  [src: video:482761574@1:16]

## Rules of thumb

### Block and inline

1. Set `display: block` on images (and other media) that are not part of
   running text. Inline images get "magic space" below them because the
   browser treats them as typography; `line-height: 0` on the wrapper is
   the alternative when the element must stay inline.
   [src: css-for-js/01-rendering-logic-1/09-flow-layout#inline-elements-have-magic-space]
2. Gaps between adjacent inline elements come from whitespace in the HTML.
   Do not squash the markup; switch the container to Flexbox, which ignores
   that whitespace. [src: css-for-js/01-rendering-logic-1/09-flow-layout#space-between-inline-elements]
3. Only use `inline-block` (needed for `clip-path`, `transform`, `width` on
   inline content) on links that are not inside a paragraph, e.g.
   navigation. Inside prose it breaks wrapping and forces whole links onto
   the next line; shortening link text to compensate hurts accessibility.
   [src: css-for-js/01-rendering-logic-1/09-flow-layout#inline-block-doesnt-line-wrap]

### Widths

4. Do not write `width: 100%` on block elements that have margins; leave
   `width: auto` so the box shrinks to respect the margin instead of
   overflowing. [src: css-for-js/01-rendering-logic-1/10-widths]
5. Use `width: fit-content` for a block that should hug its content but
   still wrap when the container is narrow: shrink-wrapped figures, a
   heading with a background "label", a badge. Prefer it to the
   `display: table` hack or the `min-width: min-content; max-width:
   max-content` pair, which only recreate it.
   [src: css-for-js/01-rendering-logic-1/10-widths#fit-content]
   [src: css-for-js/01-rendering-logic-1/10-widths#a-thought-experiment]
   [src: video:520407797@0:00] [src: video:767087019@15:14]
6. Build a reusable max-width wrapper as a *separate* wrapper element:
   `max-width` + `margin: 0 auto` + horizontal padding for breathing room.
   Putting the padding on the card itself only shrinks the card's inside.
   Accept that with `border-box` the inner width is max-width minus padding;
   do not flip `box-sizing` to compensate.
   [src: css-for-js/01-rendering-logic-1/10-widths#max-width-wrapper]
   [src: video:628467434@1:16] [src: video:628467434@2:34]
7. Reserve `max-content` for content that is known to be short; it ignores
   the container and will overflow. [src: css-for-js/01-rendering-logic-1/10-widths#max-content]

### Heights

8. Avoid fixed heights on content containers; content length and viewport
   width change the required height. Use `min-height` when you need a
   floor. [src: css-for-js/01-rendering-logic-1/11-height]
9. For a full-height app shell: `height: 100%` on `html`, `body` and every
   framework root between them and your wrapper (`#root`, `#__next`), then
   `min-height: 100%` on the wrapper, and no percentage heights inside it.
   Flexbox/Grid do not fix this: the container still needs a height from
   somewhere. [src: css-for-js/01-rendering-logic-1/11-height]
10. For viewport-height elements prefer `height: 100svh` with a `100vh`
    fallback line before it; `100vh` on mobile is the *largest* viewport
    (address bar hidden) and overflows on first paint.
    [src: css-for-js/01-rendering-logic-1/11-height]
11. Sticky footer: flex column wrapper with `min-height: 100%` and
    `margin-top: auto` on the footer. Do not solve it with absolute
    positioning; the footer will overlap content.
    [src: css-for-js/01-rendering-logic-1/11-height#but-what-about-that-footer]

### Margin collapse

12. Know the collapse rules and design spacing around them:
    - only block-direction margins collapse, and only in Flow layout (never
      inside `display: flex`/`grid` parents);
    - margins must be adjacent and *touching*: any element in between
      (even `<br>`), or any padding, border, explicit-height gap or scroll
      container (`overflow: auto|hidden`) on the parent, blocks the
      collapse;
    - the bigger margin wins; same-direction parent/child margins merge;
      more than two can merge;
    - negatives: most-negative wins among negatives; positives and
      negatives are summed.
    [src: css-for-js/01-rendering-logic-1/12-rules-of-margin-collapse]
13. Use padding, not margin, to put space between a parent's edge and its
    first/last child: a child's `margin-top` transfers through the parent
    because `0px` is still a collapsible margin.
    [src: css-for-js/01-rendering-logic-1/12-rules-of-margin-collapse#nesting-doesnt-prevent-collapsing]
    [src: css-for-js/01-rendering-logic-1/12-rules-of-margin-collapse#margins-can-collapse-in-the-same-direction]
14. Do not use `<br>` to add space between blocks; it breaks collapse and
    doubles the gap. [src: css-for-js/01-rendering-logic-1/12-rules-of-margin-collapse#only-adjacent-elements-collapse]
15. Cancelling a margin you do not control with an equal negative margin
    on the parent works but is a last resort; removing the unwanted margin
    is better. [src: css-for-js/01-rendering-logic-1/12-rules-of-margin-collapse#negative-margins]
16. Zero the trailing margin of the last item in a group
    (`p:last-child { margin-bottom: 0 }`) so inter-item spacing does not
    leak into the parent's padding. [src: video:767087019@13:12]

### Workshop practice (Huckleberry agency page)

17. Work like a sculptor: big structural blocks first (centered max-width
    column, section padding, backgrounds), fine typography and details
    last. [src: video:767087019@0:00]
18. Put section spacing as padding on the section that owns the background,
    with `max-width` + auto margins for the column; keep card padding
    generic and inset the inner column with negative horizontal margins
    when text must align with content outside the card.
    [src: video:767087019@3:51] [src: video:767087019@8:42]
19. `rem` for font sizes so user font-size preferences apply; `px` for
    padding that is decorative, `rem` for spacing between text blocks that
    should grow with the type. [src: video:767087019@9:51]
    [src: video:767087019@17:46]

## Patterns

```css
/* 6. Max-width wrapper utility */
.max-width-wrapper {
  max-width: 60rem;
  margin-inline: auto;
  padding-inline: 16px;
}

/* 9-11. Full-height shell with sticky footer */
html, body, #root, #__next { height: 100%; }
.app { display: flex; flex-direction: column; min-height: 100%; }
.app > footer { margin-top: auto; }

/* 10. Viewport-height hero */
.hero { height: 100vh; height: 100svh; }

/* 5. Shrink-wrapped figure */
figure { width: fit-content; }

/* 1. Media out of the text flow */
img, video, canvas { display: block; max-width: 100%; }
```

## Gotchas

- `max-width: 100%` is not `fit-content`: 100% is the parent's content
  width, so a margin still pushes the box out. [src: video:488245059@0:46]
- `inline-block` elements sit side by side when short enough; it is not a
  shrink-to-fit block. [src: video:488245059@1:56]
- `min-width: min-content` is needed with `max-width: max-content` only
  because of unbreakable long words in narrow containers.
  [src: css-for-js/01-rendering-logic-1/10-widths#a-thought-experiment]
- In vertical writing modes the collapse axis flips; "vertical margins
  collapse" really means block-direction margins.
  [src: css-for-js/01-rendering-logic-1/12-rules-of-margin-collapse#only-vertical-margins-collapse]
- Four margins can compete for one gap (header bottom, h1 bottom, section
  top, p top); the largest single value wins, not the sum.
  [src: css-for-js/01-rendering-logic-1/12-rules-of-margin-collapse#more-than-two-margins-can-collapse]

## Exercises worth redoing

- Max Width Wrapper. [src: css-for-js/01-rendering-logic-1/10-widths#max-width-wrapper]
- Figures and captions (`fit-content`). [src: css-for-js/01-rendering-logic-1/10-widths#figures-and-captions]
- "Will It Collapse?" game (interactive; not harvested as text).
  [src: css-for-js/01-rendering-logic-1/13-will-it-collapse]
- Workshop: Agency page, flow-only (no flex/grid/media queries); solution
  branch linked from the solution lesson. [src: css-for-js/01-rendering-logic-1/15-flow-workshop#your-mission]
  [src: css-for-js/01-rendering-logic-1/16-flow-workshop-solution]

## Sources

- kb/courses/css-for-js/01-rendering-logic-1/09-flow-layout.md
- kb/courses/css-for-js/01-rendering-logic-1/10-widths.md
- kb/courses/css-for-js/01-rendering-logic-1/11-height.md
- kb/courses/css-for-js/01-rendering-logic-1/11-margin-collapse-intro.md
- kb/courses/css-for-js/01-rendering-logic-1/12-rules-of-margin-collapse.md
- kb/courses/css-for-js/01-rendering-logic-1/13-will-it-collapse.md
- kb/courses/css-for-js/01-rendering-logic-1/15-flow-workshop.md
- kb/courses/css-for-js/01-rendering-logic-1/16-flow-workshop-solution.md
- kb/videos/488245059.md, 520407797.md, 628467434.md, 482761574.md, 767087019.md
