---
topic: css-box-model
title: "Box model: box-sizing, padding, border, margin"
courses: [css-for-js]
lessons:
  - css-for-js/01-rendering-logic-1/04-the-box-model
  - css-for-js/01-rendering-logic-1/05-padding
  - css-for-js/01-rendering-logic-1/06-border
  - css-for-js/01-rendering-logic-1/07-margin
  - css-for-js/01-rendering-logic-1/14-best-practices
videos: [484917011, 484917165, 526674427, 484870589, 484870908]
related: [css-cascade-and-inheritance, flow-layout]
skill: jwc-css-layout
status: pilot
---

# Box model: box-sizing, padding, border, margin

## Mental model

- Four layers, inside out: content, padding, border, margin. The "winter
  coat" picture: the person is the content, the stuffing is padding, the
  fabric is the border, and personal space around them is margin.
  [src: css-for-js/01-rendering-logic-1/04-the-box-model#winter-layers]
- With the default `box-sizing: content-box`, `width`/`height` size only the
  content; padding and border are added on top. A `width: 100%` box with
  `padding: 20px; border: 4px solid` inside a 500px parent renders 548px
  wide. `border-box` makes the declared size include padding and border,
  which is what people expect. [src: css-for-js/01-rendering-logic-1/04-the-box-model#box-sizing]
  [src: video:484917165@1:15]
- Padding is *inner* space (it gets the background); margin is *outer*
  space between siblings. Padding and border only accept non-negative
  values; margin can be negative or `auto`.
  [src: css-for-js/01-rendering-logic-1/05-padding]
  [src: css-for-js/01-rendering-logic-1/07-margin#negative-margin]
- Margin changes the *gap between elements*, not just the element's own
  position: a negative `margin-bottom` pulls the next sibling up, and a
  negative `margin-top` on the first of several boxes drags all following
  siblings up with it (unlike `transform: translate`).
  [src: css-for-js/01-rendering-logic-1/07-margin#negative-margin]
- `margin-left/right: auto` each try to eat all free space; the tie centers
  the element. Works only on the horizontal axis in Flow layout and only
  when the element has an explicit width.
  [src: css-for-js/01-rendering-logic-1/07-margin#auto-margins]

## Rules of thumb

1. Make `border-box` the global default; it is the first and most
   important rule in Josh's reset. Include `::before`/`::after` because `*`
   does not match pseudo-elements.
   [src: css-for-js/01-rendering-logic-1/04-the-box-model#a-new-default]
2. Never switch `box-sizing` per element to "fix" a size; mixing models is a
   recipe for confusion. Adjust the max-width instead.
   [src: css-for-js/01-rendering-logic-1/10-widths#max-width-wrapper]
3. Use `px` for padding and `rem` for font size. Padding in `rem` grows with
   the user's font-size preference, which eats horizontal space and makes
   lines wrap more; browser zoom already scales everything. (See conflicts:
   Josh uses `rem` for spacing that is *between text blocks* and should grow
   with the type.) [src: css-for-js/01-rendering-logic-1/05-padding#units]
   [src: video:526674427@2:01] [src: video:767087019@17:46]
4. Avoid percentage padding unless you want width-relative sizing:
   percentages (even `padding-top`) are computed from the parent's width.
   [src: css-for-js/01-rendering-logic-1/05-padding#units]
5. Prefer "shorthand, then longhand override" over a 3/4-value string:
   `padding: 48px; padding-bottom: 0;` reads as intent. The longhand must
   come *after* the shorthand or it is overwritten.
   [src: css-for-js/01-rendering-logic-1/05-padding#overwriting-values]
6. A border needs a `border-style`; `border: 2px pink` renders nothing.
   Omitting the color uses the element's text color (`currentColor`), which
   is handy for variants that only change `color`.
   [src: css-for-js/01-rendering-logic-1/06-border]
7. Use `outline` (+ `outline-offset`) when you want an edge that does not
   affect layout; leave outlines alone on buttons/links, they are the
   keyboard focus indicator. [src: css-for-js/01-rendering-logic-1/06-border#border-vs-outline]
8. `border-radius` rounds corners even without a border; percentages and
   per-corner longhands are available. [src: css-for-js/01-rendering-logic-1/06-border#border-radius]
9. Use negative margins deliberately for pull-out effects: a card heading
   that peeks above the card (`margin-top: -48px`), or a wrapper that
   cancels the parent's padding (`margin: 0 -32px`) so one child goes
   full-bleed while siblings stay padded.
   [src: css-for-js/01-rendering-logic-1/07-margin#thinking-outside-the-box]
   [src: css-for-js/01-rendering-logic-1/07-margin#stretched-content]
   [src: video:484870908@1:18]
10. Center a single block child with auto horizontal margins; it is still
    the right tool when only one child in a flow container must be
    centered, because Flexbox/Grid on the parent would affect every child.
    [src: css-for-js/01-rendering-logic-1/07-margin#auto-margins]
11. Do not put margin on the outer boundary of a reusable component
    ("margin is glue applied before you know what you are sticking it
    to"). Let the parent own spacing via a layout component (`Stack`) or
    pass a `className` escape hatch.
    [src: css-for-js/01-rendering-logic-1/14-best-practices#margin-is-like-glue]
12. Debug spacing with the devtools box-model inspector: select the
    element, then walk up the tree to find which ancestor owns the
    margin/padding. Leave commented-out declarations in place so devtools
    can toggle them. [src: css-for-js/01-rendering-logic-1/04-the-box-model#debugging-in-the-browser]
    [src: video:484917011@1:17] [src: video:484917165@1:15]

## Patterns

```css
/* 1. Global border-box (first rule of the reset) */
*, *::before, *::after { box-sizing: border-box; }

/* 5. Shorthand + longhand override */
.card { padding: 48px; padding-bottom: 0; }

/* 6. Variants that only change the color */
.box { border: 4px solid; }           /* uses currentColor */
.box.danger { color: crimson; }

/* 9. Full-bleed child inside a padded card */
.card { padding: 32px; }
.card .bleed { margin: 0 -32px; }
.card .bleed img { display: block; width: 100%; }

/* 10. Horizontal centering of a sized block */
.content { width: 50%; margin-inline: auto; }
```

```jsx
// 11. Spacing owned by a layout component, not by VideoClip
<Stack>
  <p>...</p>
  <VideoClip src={src} />
</Stack>
```

## Gotchas

- Shorthand order is clockwise from the top (top, right, bottom, left);
  with two values the first is vertical, the second horizontal; corner
  properties go top-left, top-right, bottom-right, bottom-left.
  [src: css-for-js/01-rendering-logic-1/05-padding#shorthand-properties]
- `margin-top/bottom: auto` is `0` in Flow layout (it only becomes useful
  in Flexbox/Grid). [src: css-for-js/01-rendering-logic-1/07-margin#auto-margins]
- Negative margins on a replaced element (`img`) with `width: 100%` do not
  stretch it beyond the content box; wrap it in a `div` that carries the
  negative margins and let the image be `width: 100%` of the wrapper.
  [src: css-for-js/01-rendering-logic-1/07-margin#stretched-content]
- Outlines follow `border-radius` in all major browsers since 2023.
  [src: css-for-js/01-rendering-logic-1/06-border#border-vs-outline]

## Exercises worth redoing

- "Thinking outside the box" (heading peeking out of a card, negative
  `margin-top`). [src: css-for-js/01-rendering-logic-1/07-margin#thinking-outside-the-box]
  [src: video:484870589@1:15]
- "Stretched content" (full-bleed image in a padded card).
  [src: css-for-js/01-rendering-logic-1/07-margin#stretched-content]
- The box-sizing quiz (548px answer). [src: css-for-js/01-rendering-logic-1/04-the-box-model#quiz]

## Sources

- kb/courses/css-for-js/01-rendering-logic-1/04-the-box-model.md
- kb/courses/css-for-js/01-rendering-logic-1/05-padding.md
- kb/courses/css-for-js/01-rendering-logic-1/06-border.md
- kb/courses/css-for-js/01-rendering-logic-1/07-margin.md
- kb/courses/css-for-js/01-rendering-logic-1/14-best-practices.md
- kb/videos/484917011.md, 484917165.md, 526674427.md, 484870589.md, 484870908.md
