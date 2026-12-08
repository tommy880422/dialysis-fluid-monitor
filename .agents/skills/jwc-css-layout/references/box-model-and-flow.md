# Box model, Flow layout, heights, margin collapse (jwc-css-layout)

Source notes: `jwc-course-notes/topics/{css-box-model,flow-layout,css-cascade-and-inheritance}.md`.
Rules: cascade-1, box-1, box-9, box-6, flow-1, flow-4, flow-6, height-1,
height-2, height-3, collapse-1, box-10.

## box-sizing (cascade-1)

- Default `content-box` sizes the content only; `width: 100%` + `padding:
  20px` + `border: 4px` in a 500px parent is 548px wide.
  [src: css-for-js/01-rendering-logic-1/04-the-box-model#box-sizing]
- Global `border-box`, including `::before`/`::after` (`*` does not match
  pseudo-elements). With it, a 350px wrapper with 16px side padding leaves
  318px inside: adjust the number, do not switch that element back.
  [src: css-for-js/01-rendering-logic-1/04-the-box-model#a-new-default]
  [src: css-for-js/01-rendering-logic-1/10-widths#max-width-wrapper]

```css
*, *::before, *::after { box-sizing: border-box; }
```

## Padding, border, outline

- Units (box-1): `px` padding, `rem` font size; `rem` for the vertical gap
  between a heading and its paragraph because that space is "functional".
  [src: css-for-js/01-rendering-logic-1/05-padding#units] [src: video:767087019@17:46]
- Percentage padding resolves against the parent's *width*, even
  `padding-top` (the basis of the aspect-ratio padding hack).
  [src: css-for-js/01-rendering-logic-1/05-padding#units]
- Shorthand first, longhand override after (`padding: 48px; padding-bottom:
  0`); a longhand placed before the shorthand is silently overwritten.
  Order is clockwise from the top; two values = vertical, horizontal.
  [src: css-for-js/01-rendering-logic-1/05-padding#overwriting-values]
  [src: css-for-js/01-rendering-logic-1/05-padding#shorthand-properties]
- `border` needs a style (`border: 2px pink` draws nothing); omitted color
  is `currentColor`, so variants only set `color`. `border-radius` works
  without a border; use a length equal to half the height for pills, never
  a percentage (non-square boxes go oval).
  [src: css-for-js/01-rendering-logic-1/06-border] [src: video:769097706@2:03]
- `outline` + `outline-offset` for decorative edges that must not affect
  layout; never restyle the outline on links and buttons (focus ring).
  [src: css-for-js/01-rendering-logic-1/06-border#border-vs-outline]

## Margin

- Negative margins (box-6) change the gap: a negative `margin-top` on the
  first of several blocks moves all of them. Idioms: heading peeking above
  a card (`h1 { margin-top: -48px }` in a 32px-padded card); full-bleed
  child via a wrapper `div { margin: 0 -32px }` around `img { display:
  block; width: 100% }` (the wrapper is needed because `width: auto` on a
  replaced element means intrinsic size).
  [src: css-for-js/01-rendering-logic-1/07-margin#thinking-outside-the-box]
  [src: css-for-js/01-rendering-logic-1/07-margin#stretched-content] [src: video:484870908@1:18]
- Auto margins center a block with an explicit width; vertical auto margins
  are 0 in flow (they work on both axes only in positioned layout and flex).
  [src: css-for-js/01-rendering-logic-1/07-margin#auto-margins]
- Component policy (box-9): "margin is like glue"; a parent `Stack` or a
  `className` prop supplies it. Most teams cannot avoid margin entirely, so
  the rule is "not at reusable component boundaries", not "never".
  [src: css-for-js/01-rendering-logic-1/14-best-practices#margin-is-like-glue]

## Widths (flow-4, flow-6)

- Block default is `auto` (fills remaining space after margins), not
  `100%` (parent content width before margins).
  [src: css-for-js/01-rendering-logic-1/10-widths]
- Keywords: `min-content` (longest unbreakable word), `max-content` (never
  wraps), `fit-content` (max-content if it fits, else auto). `display:
  table` and the min/max-content pair are student-found emulations, not
  recommendations; `max-width: 100%` and `inline-block` do not emulate it.
  [src: css-for-js/01-rendering-logic-1/10-widths#keyword-values]
  [src: css-for-js/01-rendering-logic-1/10-widths#a-thought-experiment]
- `inline-block` unlocks `width`/`transform` but cannot line-wrap; use it
  for nav links, never for links in prose.
  [src: css-for-js/01-rendering-logic-1/09-flow-layout#inline-block-doesnt-line-wrap]

```css
.max-width-wrapper { max-width: 60rem; margin-inline: auto; padding-inline: 16px; }
```

## Heights (height-1, height-2, height-3)

- Width looks up the tree, height looks down; a block's default height
  shrink-wraps its content. Flexbox/Grid do not supply a percentage
  height; the container still needs it from an ancestor.
  [src: css-for-js/01-rendering-logic-1/11-height]

```css
html, body, #root, #__next { height: 100%; }   /* every ancestor */
.app { min-height: 100%; display: flex; flex-direction: column; }
.app > footer { margin-top: auto; }            /* sticky footer */
.hero { height: 100vh; height: 100svh; }       /* fallback, then small viewport */
```

[src: css-for-js/01-rendering-logic-1/11-height#but-what-about-that-footer]

- A `fixed` element with both `top` and `bottom` has a definite height, so
  a child's `height: 100%` works; a parent with only `min-height` does not.
  [src: css-for-js/02-rendering-logic-2/20-character-workshop-solution#exercise-2-layout]

## Margin collapse rule set (collapse-1)

1. Only block-direction margins collapse; horizontal never.
   [src: css-for-js/01-rendering-logic-1/12-rules-of-margin-collapse#only-vertical-margins-collapse]
2. Only in Flow; children of flex/grid parents never collapse.
   [src: css-for-js/01-rendering-logic-1/12-rules-of-margin-collapse#margins-only-collapse-in-flow-layout]
3. Only adjacent elements; anything in between (even `<br>`) blocks it.
   [src: css-for-js/01-rendering-logic-1/12-rules-of-margin-collapse#only-adjacent-elements-collapse]
4. The bigger margin wins; more than two can share one gap.
   [src: css-for-js/01-rendering-logic-1/12-rules-of-margin-collapse#the-bigger-margin-wins]
   [src: css-for-js/01-rendering-logic-1/12-rules-of-margin-collapse#more-than-two-margins-can-collapse]
5. Nesting does not prevent it; same-direction parent/child margins merge
   and `0px` is still collapsible.
   [src: css-for-js/01-rendering-logic-1/12-rules-of-margin-collapse#nesting-doesnt-prevent-collapsing]
   [src: css-for-js/01-rendering-logic-1/12-rules-of-margin-collapse#margins-can-collapse-in-the-same-direction]
6. Negatives: most negative wins among negatives; negative + positive are
   summed; mixed sets collapse each sign then add (30 + -20 = 10).
   [src: css-for-js/01-rendering-logic-1/12-rules-of-margin-collapse#negative-margins]
   [src: css-for-js/01-rendering-logic-1/12-rules-of-margin-collapse#multiple-positive-and-negative-margins]

What blocks a parent/child collapse: padding or border (even 1px), a gap
from an explicit parent height, a scroll container, a flex/grid parent.
[src: css-for-js/01-rendering-logic-1/12-rules-of-margin-collapse#blocked-by-padding-or-border]
[src: css-for-js/01-rendering-logic-1/12-rules-of-margin-collapse#blocked-by-a-scroll-container]
Cancelling a margin you do not own with an equal negative margin on the
parent works but is a last resort.

## Cascade and inheritance

- Typography-like properties inherit, box properties do not; the UA sets
  `color` on `a` directly, so links need `color: inherit` to match text.
  [src: css-for-js/01-rendering-logic-1/01-built-ins-and-inheritance#forcing-inheritance]
- Component-scoped styles keep selectors flat; long chains cause
  specificity wars. [src: css-for-js/01-rendering-logic-1/02-the-cascade]
- Logical properties (`margin-inline-start`, `padding-block`) flip for RTL;
  prefer them on new projects (~98% support); course snippets still use
  physical sides out of habit.
  [src: css-for-js/01-rendering-logic-1/03-cardinality#when-should-we-use-logical-properties]

## Working method and debugging (box-10)

- Build like a sculptor: centered column, section padding and backgrounds
  first, typography and details last. Put section spacing as padding on the
  element that owns the background; inset inner columns with negative
  margins so text lines up with the page column.
  [src: video:767087019@0:00] [src: video:767087019@3:51] [src: video:767087019@8:42]
- Devtools: element picker, hover the box-model diagram, walk up the
  ancestors until the owner of the space appears; leave toggles commented
  rather than deleted so devtools can flip them.
  [src: css-for-js/01-rendering-logic-1/04-the-box-model#debugging-in-the-browser] [src: video:484917011@1:17]
- Ancestor scan for `fixed`/`sticky` breakers: walk `parentElement` from
  the element and log any ancestor whose computed `transform`, `filter`,
  `will-change` or `overflow` is not the default (select the right iframe
  context in playgrounds).
  [src: css-for-js/02-rendering-logic-2/13-fixed#diagnosing-the-problem]
  [src: css-for-js/02-rendering-logic-2/17-troubleshooting#a-parent-is-hidingmanaging-overflow]
