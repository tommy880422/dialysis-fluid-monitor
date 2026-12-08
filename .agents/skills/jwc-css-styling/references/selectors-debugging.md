# Selectors and debugging reference (jwc-css-styling, select-1..4)

Lesson sources: harvest-project KB (not bundled). Topic note:
`jwc-course-notes/topics/css-selectors-and-debugging.md`.

Tag and class selectors matter less once a scoped tool generates class names;
the ones worth knowing by heart are pseudo-classes, pseudo-elements,
combinators and `:has()`. [src: css-for-js/00-recap/04-selectors]

## select-1 Containers, combinators, of-type

```css
/* content from a CMS: no classes on the links */
article a { color: deeppink; text-decoration: none; }
article a:hover { text-decoration: underline; }
aside a { color: black; text-decoration: underline; }   /* later, same specificity */
.main-list > li { border: 2px dotted; }                  /* not nested lists */
section p { margin-bottom: 1em; }
section p:last-child { margin-bottom: 0; }
```
- Space = any depth, `>` = direct child, `+` = next sibling; all read top-down.
  A stray wrapper `div` silently breaks `.list > li`.
  [src: css-for-js/00-recap/04.03-combinators] [src: video:487658512@1:16]
- Equal specificity is settled by source order; Module 3 tooling removes most
  of this fragility, so keep the technique for global/CMS content and use
  scoped components for app UI. [src: video:520407451@4:37]
- `p:first-child` matches nothing when an `h1` comes first; use
  `:first-of-type`. [src: css-for-js/00-recap/04.01-pseudo-classes#firstlast-child]
- `:checked` restyles checkboxes/radios and dependents; browsers expose few
  other hooks (see `accent-color`, color-5).
  [src: css-for-js/00-recap/04.01-pseudo-classes#checked]
- End every declaration with `;`: a missing one invalidates the *next*
  declaration silently. [src: css-for-js/00-recap/04.04-exercises#recipe-app]
- Catalog QA: `:is()` takes the specificity of its most specific argument,
  so an `all: revert` reset inside an `:is()` rule can outrank a later
  single-class rule on the same element. Raise the override's specificity or
  move the reset out of `:is()`.

## select-2 Pseudo-elements and placeholders

```css
p::before { content: ''; display: block; width: 32px; height: 32px; border-radius: 50%; }
input::placeholder { font-weight: 400; color: var(--gray-500); }
```
- `::before`/`::after` are hidden spans; no performance difference. Avoid
  them for content in a component codebase (screen readers are inconsistent
  with generated text); decorative shapes with empty `content` are fine.
  [src: css-for-js/00-recap/04.02-pseudo-elements#before-and-after]
- Delete every placeholder and check the form still makes sense; critical
  information belongs in a `<label>` and error messages.
  [src: css-for-js/00-recap/04.02-pseudo-elements]
- `::placeholder` rejects one colon; standardise on `::`.
  [src: css-for-js/03-components/03-styled-components-101#a-worked-example]

## select-3 `:has()`

```css
@supports selector(:has(*)) {
  .card:has(button:focus-visible) { outline: 2px solid var(--primary); }
  .card button { outline: none; }
}
.pad:has(.handle:active), .pad:has(.handle:focus-visible) { --dot-color: var(--primary); }
html:has([data-scroll-lock="true"]) { overflow: hidden; }
body:has(#dark-mode-toggle:checked) { --color-text: white; --color-background: black; }
p:has(+ figure), figure + p { font-weight: bold; }
```
```jsx
<div data-scroll-lock={isOpen}>{children}</div>   // no effect, no cleanup
```
- `:focus-within` fires on mouse focus (no `:focus-visible-within`) and on
  any focusable descendant. [src: css-for-js/09-little-big-details/13-has#styling-based-on-states]
- `@supports selector(:has(*))` checks syntax, not matches; it prevents
  unsupported browsers from losing the outline without a replacement.
- Global detection cost ~0.1 ms on a 2500-node page.
  [src: css-for-js/09-little-big-details/13-has#global-detection]
- Catalog QA: a `:has()` readout (`.stage:has(.card:hover)::after { content:
  'hover' }`) that reuses the exact compound selector of the rule it reports
  on cannot drift from that rule: self-verifying state labels for demos and
  tests.
- Support ~94% when written: enhancements only; a hover-linked category/book
  demo is clearer as React state.
  [src: css-for-js/09-little-big-details/13-has#browser-support]
  [src: css-for-js/09-little-big-details/13-has#the-best-tool-for-the-job]
  [src: css-for-js/09-little-big-details/13-has#the-missing-selector]

## select-4 Devtools workflow

1. Picker tool -> Elements > Styles. Crossed-out = overridden or invalid in
   this browser (styled-components vendor fallbacks show crossed out, harmless).
   [src: video:486215465@0:00] [src: video:486215465@1:16]
2. Edit values live, toggle declarations, then copy back before refreshing
   (edits live in memory). Leave candidate values commented in source; they
   appear as toggleable disabled declarations. [src: video:486215465@2:30]
3. `:hov` forces `:hover`/`:focus`; shift-click a swatch cycles hex/rgb/hsl
   and shows contrast (4.5:1 body, 3:1 large). [src: video:486215465@3:49]
   [src: video:486215465@4:54]
4. Property "does nothing" (`width` on inline `strong`): Firefox and
   Chrome 108+ annotate inactive declarations with the unmet dependency.
   [src: video:486215465@5:44] [src: css-for-js/00-recap/09-debugging]

Platform quirks: Safari does not focus buttons on click and needs Option+Tab;
some macOS Firefox builds skip links when tabbing.
[src: css-for-js/00-recap/04.01-pseudo-classes#focus]
