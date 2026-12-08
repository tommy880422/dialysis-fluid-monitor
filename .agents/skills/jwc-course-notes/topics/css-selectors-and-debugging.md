---
topic: css-selectors-and-debugging
title: "Selectors, pseudo-classes/elements, combinators, :has and browser debugging"
courses: [css-for-js]
lessons:
  - css-for-js/00-recap/01-introduction
  - css-for-js/00-recap/02-anatomy
  - css-for-js/00-recap/04-selectors
  - css-for-js/00-recap/04.01-pseudo-classes
  - css-for-js/00-recap/04.02-pseudo-elements
  - css-for-js/00-recap/04.03-combinators
  - css-for-js/00-recap/04.04-exercises
  - css-for-js/00-recap/09-debugging
  - css-for-js/09-little-big-details/13-has
videos: [487658512, 520407451, 486215465]
related: [css-cascade-and-inheritance, css-components-and-styled-components, scrolling-focus-and-ux-details]
skill: jwc-css-styling
status: draft
---

# Selectors, pseudo-classes/elements, combinators, :has and browser debugging

## Mental model

- Module 0 exists to fill foundation gaps even for experienced authors;
  treat these notes as the shared baseline, not beginner material.
  [src: css-for-js/00-recap/01-introduction]
- Vocabulary: a *rule* is a selector plus a block of *declarations*; each
  declaration is a property/value pair ended by a semicolon. The course
  teaches this through an interactive game, so the terms are the main
  takeaway. [src: css-for-js/00-recap/02-anatomy]
- Plain tag and class selectors matter less in a component world because
  tooling (styled-components, CSS Modules) generates class names for you;
  the selectors still worth knowing by heart are the ones tooling cannot
  replace: pseudo-classes, pseudo-elements, combinators and `:has`.
  [src: css-for-js/00-recap/04-selectors]
- *Pseudo-classes* select an element by its current state or position
  (`:hover`, `:focus`, `:checked`, `:first-child`), with the browser
  managing the state for you; in JS the same thing needs listeners plus
  state. [src: css-for-js/00-recap/04.01-pseudo-classes]
- *Pseudo-elements* select sub-parts the HTML never declared
  (`::placeholder`, `::before`, `::after`); `::before`/`::after` are
  just hidden spans inside the element, syntactic sugar with no
  performance difference. [src: css-for-js/00-recap/04.02-pseudo-elements#before-and-after]
- *Combinators* join selectors: a space means any descendant at any
  depth, `>` means direct child only, `+` means the next sibling. All of
  them read top-down (ancestor decides descendant).
  [src: css-for-js/00-recap/04.03-combinators] [src: video:487658512@2:33]
- `:has()` is the bottom-up counterpart: style a parent, a previous
  sibling, or any element anywhere, from the state of some other element.
  It fills the historical gap of relationships CSS could not express.
  [src: css-for-js/09-little-big-details/13-has#the-basics]
  [src: css-for-js/09-little-big-details/13-has#the-missing-selector]
- The devtools Styles pane is the ground truth for "which declaration
  won": crossed-out lines are overridden or invalid, and Firefox (and
  Chrome 108+) flag *inactive* declarations whose dependency is unmet.
  [src: video:486215465@0:00] [src: css-for-js/00-recap/09-debugging]

## Rules of thumb

### Choosing selectors

1. Style elements by their *container* (`article a`, `aside a`) rather
   than adding a class to every instance when the markup comes from a
   CMS, Markdown or other authors. Why: nobody has to remember the class,
   so the styling cannot drift; the recipe exercise is explicitly
   "no new classes on the `<a>` tags".
   [src: css-for-js/00-recap/04.04-exercises#recipe-app] [src: video:520407451@1:16]
2. Prefer the loose descendant combinator (space) over a precise chain
   like `article > p > a` for prose styling. Why: a tighter chain stops
   matching the moment content is wrapped in a `blockquote` or list; let
   a second, later rule for the exception (`aside a`) override instead,
   relying on source order at equal specificity.
   [src: video:520407451@3:19]
3. Reach for `>` only when nesting must *not* inherit the style, e.g.
   borders on top-level list items but not sub-list items. Why: the
   descendant selector matches at every depth, so nested `li`s would get
   the same border. [src: css-for-js/00-recap/04.03-combinators]
   [src: video:487658512@0:00]
4. Use `:first-of-type` / `:last-of-type` when the group contains other
   tags (a heading before the paragraphs); use `:first-child` /
   `:last-child` only when the element really is the first/last node of
   its parent. Why: `p:first-child` silently matches nothing when an `h1`
   comes first. [src: css-for-js/00-recap/04.01-pseudo-classes#firstlast-child]
5. Cancel the trailing spacing of the last item in a group
   (`p:last-child { margin-bottom: 0 }`) instead of hand-tuning the
   parent padding. Why: a `margin-bottom` rule meant for the gaps between
   items also applies to the final one and makes the container
   asymmetric. [src: css-for-js/00-recap/04.01-pseudo-classes#firstlast-child]
6. Combine state pseudo-classes with combinators freely
   (`article a:hover`). Why: a hover rule that does not also scope by
   container will re-style the links you deliberately treated differently.
   [src: video:520407451@4:37]
7. Always end declarations with `;`. Why: a missing semicolon invalidates
   the *next* declaration, and the playground will not warn you.
   [src: css-for-js/00-recap/04.04-exercises#recipe-app]

### Pseudo-classes and pseudo-elements

8. Never write `outline: none` on a focusable element unless you replace
   it with something more visible. Why: focus styles are the only
   position indicator for keyboard, switch and voice users.
   [src: css-for-js/00-recap/04.01-pseudo-classes#focus]
9. Use `:checked` to restyle checkboxes/radios and the elements that
   depend on them. Why: browsers expose almost no other styling hooks for
   these controls. [src: css-for-js/00-recap/04.01-pseudo-classes#checked]
10. Treat placeholders as format hints, never as labels; test by deleting
    every placeholder and checking the form still makes sense. Why: the
    text is low-contrast and some users cannot read it, so critical
    information must live in a `<label>` and in bright error messages.
    [src: css-for-js/00-recap/04.02-pseudo-elements]
11. Avoid `::before`/`::after` for content in a component codebase; use
    them only for purely decorative shapes with `content: ''`. Why:
    components already bundle markup with styles, and screen readers are
    inconsistent about reading generated `content`.
    [src: css-for-js/00-recap/04.02-pseudo-elements#before-and-after]

### :has()

12. Move the focus ring to a card container with
    `.card:has(button:focus-visible)` when a child's size animates and
    the native outline looks glitchy; prefer it to `:focus-within`. Why:
    `:focus-within` fires on mouse focus too (no `:focus-visible-within`
    exists) and on *any* focusable descendant, so it cannot tell the user
    which child is active. [src: css-for-js/09-little-big-details/13-has#styling-based-on-states]
13. When you remove a child's native outline as part of a `:has` trick,
    wrap both rules in `@supports selector(:has(*))`. Why: browsers
    without `:has` would lose the outline *and* get no replacement; the
    smallest valid `:has` selector is enough because `@supports` checks
    syntax, not matches. [src: css-for-js/09-little-big-details/13-has#styling-based-on-states]
14. Pair every `:active`/`:hover` based `:has` rule with a
    `:focus-visible` twin. Why: keyboard users otherwise never see the
    state; the X/Y pad recolours its dots for drag and keyboard alike.
    [src: css-for-js/09-little-big-details/13-has#another-state-based-example]
15. Use `html:has([data-flag="true"])` as a global listener for document
    level side effects (scroll lock while a modal is open) instead of a
    `useEffect` that mutates `document.documentElement.style`. Why: the
    style follows the attribute automatically and reverts when the
    element unmounts; measured cost was ~0.1 ms on a 2500-node page.
    [src: css-for-js/09-little-big-details/13-has#global-detection]
16. Select the element *before* a sibling with `p:has(+ figure)`, and
    combine with `figure + p` to hit both sides. Why: `+` alone only
    looks forward in the DOM. [src: css-for-js/09-little-big-details/13-has#the-missing-selector]
17. Keep `:has` for small "nice to have" effects and feature-query any
    core behaviour. Why: support was ~94% when written, and complicated
    `:has` chains (hover + focus + active for every category) become
    harder to read than a React state variable; the course would ship the
    book/category demo in JS. [src: css-for-js/09-little-big-details/13-has#browser-support]
    [src: css-for-js/09-little-big-details/13-has#the-best-tool-for-the-job]

### Debugging in the browser

18. Start every "why is this not applying" question in the Elements >
    Styles pane with the picker tool; read crossed-out lines as either
    overridden by a higher-priority rule or invalid in this browser.
    Why: vendor fallbacks from styled-components show up crossed out too
    and are harmless. [src: video:486215465@0:00] [src: video:486215465@1:16]
19. Design in the browser (edit values, toggle checkboxes, add
    declarations), then copy the result back to the editor before you
    refresh. Why: devtools edits live only in memory.
    [src: video:486215465@1:16]
20. Leave two or three candidate values commented out in the source
    (`/* color: ... */`); devtools still lists them as disabled
    declarations you can tick on and off. Why: faster A/B than retyping.
    [src: video:486215465@2:30]
21. Use the `:hov` toggle to force `:hover`/`:focus` states, and
    shift-click a colour swatch to cycle hex/rgb/hsl. Why: hover rules
    are not shown until the state is forced, and the swatch's contrast
    readout must reach 4.5:1 for body text, 3:1 for large text.
    [src: video:486215465@2:30] [src: video:486215465@3:49] [src: video:486215465@4:54]
22. When a property "does nothing" (`width` on an inline `strong`),
    inspect in Firefox or Chrome 108+, which annotate inactive
    declarations with the unmet dependency and the fix. Why: CSS has no
    error messages; this is the closest thing to a stack trace.
    [src: video:486215465@5:44] [src: css-for-js/00-recap/09-debugging]

## Patterns

```css
/* 1-2, 6. Context-based link styling, exception by source order */
article a { color: deeppink; text-decoration: none; }
article a:hover { text-decoration: underline; }
aside a { color: black; text-decoration: underline; }
aside a:hover { text-decoration: none; }

/* 3. Top-level list items only */
.main-list > li { border: 2px dotted; }

/* 5. No trailing gap in a stack of paragraphs */
section p { margin-bottom: 1em; }
section p:last-child { margin-bottom: 0; }

/* 12-13. Card-level focus ring, guarded */
@supports selector(:has(*)) {
  .card:has(button:focus-visible) { outline: 2px solid var(--primary); }
  .card button { outline: none; }
}

/* 15. Scroll lock driven by a data attribute anywhere in the tree */
html:has([data-scroll-lock="true"]) { overflow: hidden; }

/* 16. Both neighbours of a figure */
p:has(+ figure), figure + p { font-weight: bold; }
```

```jsx
// 15. The attribute flips with state; no effect, no cleanup
<div data-scroll-lock={isOpen}>{children}</div>
```

## Gotchas

- Two rules with the same specificity (`article a` vs `aside a`) are
  settled by source order; the later one wins even though the first is
  "more general". Tooling in Module 3 removes most of this fragility.
  [src: video:520407451@3:19] [src: video:520407451@4:37]
- Wrapping list items in a stray `div` silently breaks `.list > li`
  (and is invalid HTML anyway). [src: video:487658512@1:16]
- `:focus-within` matches `:focus`, not `:focus-visible`, so it shows a
  ring for mouse clicks. [src: css-for-js/09-little-big-details/13-has#styling-based-on-states]
- Browsers convert `blue` to `#00f` in devtools; shift-click cycles the
  notation without changing the colour. [src: video:486215465@3:49]
- Keyboard focus differs per platform: Safari does not focus buttons on
  click and needs Option+Tab; some Firefox builds on macOS skip links.
  [src: css-for-js/00-recap/04.01-pseudo-classes#focus]
- The scroll-lock `:has` trick and the JS-free dark-mode toggle depend
  on ~94% browser support; fine for extras, not for core features.
  [src: css-for-js/09-little-big-details/13-has#javascript-free-dark-mode]

## Exercises worth redoing

- Anatomy of a style rule (interactive game, no text in the KB).
  [src: css-for-js/00-recap/02-anatomy]
- Recipe app link styling: pink/black links by container, hover flips
  the underline, no new classes. [src: css-for-js/00-recap/04.04-exercises#recipe-app]
  [src: video:520407451@0:00]
- Combinators playground: parent vs nested list borders.
  [src: css-for-js/00-recap/04.03-combinators]
- Rebuild the `p:has(+ figure)` and category/book hover demos.
  [src: css-for-js/09-little-big-details/13-has#the-missing-selector]

## Sources

- kb/courses/css-for-js/00-recap/01-introduction.md
- kb/courses/css-for-js/00-recap/02-anatomy.md
- kb/courses/css-for-js/00-recap/04-selectors.md
- kb/courses/css-for-js/00-recap/04.01-pseudo-classes.md
- kb/courses/css-for-js/00-recap/04.02-pseudo-elements.md
- kb/courses/css-for-js/00-recap/04.03-combinators.md
- kb/courses/css-for-js/00-recap/04.04-exercises.md
- kb/courses/css-for-js/00-recap/09-debugging.md
- kb/courses/css-for-js/09-little-big-details/13-has.md
- kb/videos/487658512.md, 520407451.md, 486215465.md
