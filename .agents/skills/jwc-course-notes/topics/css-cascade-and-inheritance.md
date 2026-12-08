---
topic: css-cascade-and-inheritance
title: Cascade, inheritance and built-in styles
courses: [css-for-js]
lessons:
  - css-for-js/01-rendering-logic-1/01-built-ins-and-inheritance
  - css-for-js/01-rendering-logic-1/02-the-cascade
  - css-for-js/01-rendering-logic-1/03-cardinality
videos: [487803946]
related: [css-box-model, flow-layout]
skill: jwc-css-layout
status: pilot
---

# Cascade, inheritance and built-in styles

## Mental model

- You never start from a blank canvas: every browser ships a *user-agent
  stylesheet* with base styles per tag (links are blue and underlined, `p`
  has block margins, and so on). Browsers differ slightly, and modern practice
  is to accept small differences rather than force pixel-identical rendering
  with a heavy reset. [src: css-for-js/01-rendering-logic-1/01-built-ins-and-inheritance]
- Some properties *inherit* down the tree (almost all of them typography:
  `color`, `font-*`, `text-shadow`, `line-height`); box properties such as
  `border`, `padding`, `width` do not. Think of inheritance as a prototype
  chain lookup: the browser walks up from the element until an ancestor sets
  the property. [src: css-for-js/01-rendering-logic-1/01-built-ins-and-inheritance#its-prototypal]
  [src: video:487803946@0:00]
- The *cascade* resolves conflicts between matching rules. A useful JS
  analogy is object spread in increasing specificity order:
  inherited -> tag -> class -> id -> inline -> `!important`; later spreads
  overwrite conflicting keys and keep the rest.
  [src: css-for-js/01-rendering-logic-1/02-the-cascade#similarities-with-js-merging]
- Josh's position: in a component-based codebase (styles colocated with
  components, components as the unit of reuse) specificity arithmetic
  essentially never matters, so the course spends little time on it.
  [src: css-for-js/01-rendering-logic-1/02-the-cascade]
- CSS has a *block* axis (stacking direction, vertical in horizontal
  writing modes) and an *inline* axis (text direction). Logical properties
  (`margin-block-start`, `padding-inline-end`, ...) name those axes instead of
  physical sides, so they flip correctly for right-to-left languages.
  [src: css-for-js/01-rendering-logic-1/03-cardinality#logical-properties]

## Rules of thumb

1. When a link, button or other element with a user-agent color must match
   its surrounding text, set `color: inherit` explicitly. Inheritance is
   beaten by the UA's own `color` declaration on `a`.
   [src: css-for-js/01-rendering-logic-1/01-built-ins-and-inheritance#forcing-inheritance]
2. Start projects from a small functional baseline (Josh's "custom CSS
   reset") rather than a nuke-everything reset.
   [src: css-for-js/01-rendering-logic-1/01-built-ins-and-inheritance]
3. Keep selectors flat and colocated with the component; do not write
   cross-cutting selectors like `#page .form > button:last-of-type`.
   Specificity wars are a symptom of global, non-component styling.
   [src: css-for-js/01-rendering-logic-1/02-the-cascade]
4. On new projects, prefer logical properties (`margin-inline-start` over
   `margin-left`) when the product may ship in RTL languages; support is
   ~98% but note the gaps (IE, Opera Mini, older Safari).
   [src: css-for-js/01-rendering-logic-1/03-cardinality#when-should-we-use-logical-properties]
5. Do not rely on non-standard UA values such as `-webkit-link` in your own
   CSS. [src: css-for-js/01-rendering-logic-1/01-built-ins-and-inheritance]

## Patterns

```css
/* Links take the text color of their container */
a { color: inherit; }

/* Logical equivalents of the four physical sides */
.box {
  margin-block-start: 1em;   /* top in horizontal-tb */
  margin-inline-start: 0;    /* left in LTR, right in RTL */
}
```

## Gotchas

- `border` on a parent does not create borders on children; only the
  typography-like properties inherit. [src: css-for-js/01-rendering-logic-1/01-built-ins-and-inheritance#inheritance]
- Chrome's UA stylesheet already uses logical properties for `p` margins
  (`margin-block-start: 1em` etc.), which is why devtools shows those names.
  [src: css-for-js/01-rendering-logic-1/03-cardinality#logical-properties]

## Exercises worth redoing

- None in these lessons (the module's exercises start in the box-model
  lessons). Re-read the "Answer" revealable in the logical-properties section
  to check you can derive the four physical sides from the logical names.

## Sources

- kb/courses/css-for-js/01-rendering-logic-1/01-built-ins-and-inheritance.md
- kb/courses/css-for-js/01-rendering-logic-1/02-the-cascade.md
- kb/courses/css-for-js/01-rendering-logic-1/03-cardinality.md
- kb/videos/487803946.md (inheritance vs prototype chain, 1:28)
