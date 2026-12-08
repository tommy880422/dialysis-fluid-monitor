---
topic: view-transitions
title: "View Transitions API: syntax, matrix transforms, classes, interrupts, different elements, cross-document transitions, gotchas, React integration"
courses: [wham]
lessons:
  - wham/03-advanced-interactions/07-view-transitions
  - wham/03-advanced-interactions/07.01-vt-syntax
  - wham/03-advanced-interactions/07.02-vt-matrix-transforms
  - wham/03-advanced-interactions/07.03-vt-exercises
  - wham/03-advanced-interactions/07.04-vt-classes
  - wham/03-advanced-interactions/07.05-vt-interrupts
  - wham/03-advanced-interactions/07.06-vt-different-elements
  - wham/03-advanced-interactions/07.07-vt-gotchas
  - wham/03-advanced-interactions/07.08-vt-route-transitions
  - wham/03-advanced-interactions/07.09-vt-react
videos: [1159715390, 1160803874, 1160862486, 1160865933, 1161601164, 1161226007, 1162001012, 1164125895, 1164494803]
related: [layout-animations-with-motion, react-server-rendering-nextjs-and-suspense, css-transforms-transitions-and-performance, pointer-and-scroll-interactions]
skill: jwc-animation
status: draft
---

# View Transitions API

## Mental model

- CSS transitions and keyframes only react to a *changed property value*;
  moving a DOM node, reordering a list or removing an element changes no CSS,
  so they cannot animate it. View Transitions fill that gap.
  [src: wham/03-advanced-interactions/07-view-transitions]
  [src: video:1159715390@3:15]
- `document.startViewTransition(cb)` works in five steps: snapshot the whole
  document, run the callback and flush the DOM, snapshot the new state, stack
  old and new snapshots in a layer above everything, play a cross-fade, then
  delete the layer to reveal the real UI. The elements are "snapshots", not
  screenshots (text stays selectable). [src: wham/03-advanced-interactions/07.01-vt-syntax]
  [src: video:1160803874@3:09]
- The pseudo-element tree is `::view-transition` > `::view-transition-group(name)`
  > `::view-transition-image-pair(name)` > `::view-transition-old(name)` /
  `::view-transition-new(name)`. A *name* (`view-transition-name`) creates a
  group; a *class* (`view-transition-class`) is just a selector for many groups.
  [src: wham/03-advanced-interactions/07.07-vt-gotchas#applying-transforms-to-view-transition-layers]
  [src: wham/03-advanced-interactions/07.04-vt-classes]
- It is built on ordinary keyframe animations: the browser generates a
  `-ua-view-transition-group-anim-<name>` partial keyframe that moves a
  `transform: matrix()` from the old position to the new one, and the group is
  absolutely positioned at the viewport's top-left. All of it can be overridden
  with your own CSS (default duration 250ms).
  [src: wham/03-advanced-interactions/07.02-vt-matrix-transforms]
  [src: video:1160862486@2:25]
- With no name, only a root-level cross-fade of the whole page happens; named
  elements get their own group and slide/resize between old and new rectangles.
  [src: wham/03-advanced-interactions/07-view-transitions]
- Names are the source of truth, not DOM identity: the old and new "element"
  can be different DOM nodes as long as only one holds the name at a time.
  [src: wham/03-advanced-interactions/07.06-vt-different-elements]
  [src: video:1164125895@3:59]
- Same-document transitions start from JS; cross-document ones start from an
  `@view-transition` at-rule. In React, every transition is same-document,
  even for route changes. [src: wham/03-advanced-interactions/07.08-vt-route-transitions]
  [src: wham/03-advanced-interactions/07.09-vt-react]
- It is easy to start and hard to master; expect quirks and keep it as
  progressive enhancement. [src: wham/03-advanced-interactions/07-view-transitions]
  [src: video:1159715390@5:41]

## Rules of thumb

### Starting a transition

1. Move the DOM-changing logic into an `updateDOM` function and call
   `document.startViewTransition(updateDOM)` only if it exists and the user has
   not asked for reduced motion; otherwise call `updateDOM()` directly. Why:
   unsupported browsers throw "not a function", and then the UI would stop
   working, while the animation is only a bonus.
   [src: wham/03-advanced-interactions/07.01-vt-syntax#unsupported-browsers]
   [src: wham/03-advanced-interactions/07.01-vt-syntax#final-production-ready-implementation]
2. Give every element that should slide a unique `view-transition-name`
   (for example `item-${word}` or `notification-${id}`), set inline when it is
   data-driven. Why: without a name the element is just part of the root
   cross-fade; with it the browser records both rectangles and animates the
   move. Prefix names to avoid collisions in bigger apps.
   [src: wham/03-advanced-interactions/07-view-transitions]
   [src: video:1159715390@4:55] [src: video:1160865933@1:38]
3. To animate one element instead of the whole page, set
   `:root { view-transition-name: none }`, name the element, and also give any
   overlapping sibling (like a floating button) its own name. Why: the
   snapshot layer sits above the body, so a button not given a group would hide
   under the cross-fading image and "disappear". Select the group you mean
   (`::view-transition-old(slideshow)`), not `*`, or other layers pick up the
   animation too.
   [src: wham/03-advanced-interactions/07.01-vt-syntax]
   [src: video:1160803874@5:46] [src: video:1160803874@9:48]
4. Debug by setting a huge duration on `::view-transition-group(*)`
   (80000ms) and inspecting the pseudo-element tree in the Elements pane. Why:
   transitions are over in 250ms, but the tree is real DOM-like CSS you can
   read. [src: wham/03-advanced-interactions/07.01-vt-syntax]
   [src: wham/03-advanced-interactions/07.02-vt-matrix-transforms]
   [src: video:1160803874@1:37]

### Customising animation

5. Customise by overriding `animation-name`, duration and timing function on
   the right pseudo-element; for list shuffles let the browser's generated
   move animation run and only tune duration/easing. Why: the movement logic
   is generated for you and "overwriting" it replaces the slide.
   [src: wham/03-advanced-interactions/07.02-vt-matrix-transforms]
   [src: video:1160862486@5:02]
6. Inside a View Transition animate size with `width`/`height` changes, not
   `transform: scale()`. Why: the usual "transform is cheaper" rule showed no
   benefit here, there is no sub-pixel win, and your transforms can interfere
   with the browser's own matrix transforms.
   [src: wham/03-advanced-interactions/07.02-vt-matrix-transforms#changes-in-size]
7. To style many groups at once, tag them with `view-transition-class` and
   select `::view-transition-group(.my-class)`. Keep unique names too (or use
   `view-transition-name: match-element` together with a class, except for the
   different-elements pattern where you need your own shared name). Why: the
   class is only a selector; names create groups; `*` would hit every
   transition on the page.
   [src: wham/03-advanced-interactions/07.04-vt-classes]
8. Decide reduced motion per case: if the default cross-fade is motion-free
   (slideshow), keep the transition and apply the custom slide keyframes only
   inside `prefers-reduced-motion: no-preference`; if the default moves things
   (list slide), skip the transition altogether. Why: a cross-fade is safe,
   but sliding rows are the motion being protected from.
   [src: wham/03-advanced-interactions/07.01-vt-syntax#motion-preferences]
   [src: video:1160865933@7:19]

### Exit animations and stacking

9. For exit animations, remove the element inside the transition callback,
   give it a one-off name chosen per action (`dialog-cancel`,
   `dialog-confirm`) just before removal, and style `::view-transition-old(name)`;
   set `forwards` on the keyframe. Why: conditional rendering beats leaving a
   hidden, tabbable node in the DOM, and VT is what makes exit animation on a
   removed node possible. Enter animations can stay ordinary keyframes (better
   support).
   [src: wham/03-advanced-interactions/07.03-vt-exercises#action-driven-animations-revisited]
   [src: video:1161601164@0:00] [src: video:1161226007@1:36] [src: video:1161226007@4:51] [src: video:1161226007@8:01]
10. To make a removed item fade *behind* the siblings that slide in, fix the
    stacking of the real elements, because groups inherit it: set
    `z-index: calc(sibling-count() - sibling-index())` on the items with
    `isolation: isolate` on the wrapper, or reverse DOM order with
    `flex-direction: column-reverse` (then add `reading-flow` to keep tab
    order). Why: default DOM order puts later siblings in front; a huge z-index
    is contained by `isolate`; reversal changes tab order.
    [src: wham/03-advanced-interactions/07.03-vt-exercises#notifications]
    [src: video:1160865933@2:26] [src: video:1160865933@5:45] [src: video:1160865933@6:31]
11. Never apply your own `transform` to `::view-transition-group`; put the
    animation on `::view-transition-old` / `-new` / `-image-pair` instead (or
    use `animation-composition: add`). Why: the group already positions itself
    with a matrix transform, so yours erases its location (a dialog "flies to
    the sun").
    [src: wham/03-advanced-interactions/07.07-vt-gotchas#applying-transforms-to-view-transition-layers]
    [src: video:1161226007@2:26] [src: video:1161226007@3:17]

### Interactivity and interrupts

12. If the page must stay clickable during a transition: disable the root
    transition, put `pointer-events: none` on `::view-transition`, and do not
    name the control (or lay the design out so the trigger is not covered by
    the transitioning element). If it must overlap, use a real hidden-but-
    clickable button plus a named lookalike. Why: named elements are painted
    in the snapshot layer and skipped by hit testing, so you cannot click
    the real one.
    [src: wham/03-advanced-interactions/07.05-vt-interrupts]
    [src: video:1162001012@1:37] [src: video:1162001012@4:54]
13. Make interruptions less jarring with a short duration (about 250ms or
    less) or an aggressive ease-out that does most of the motion early (for
    example a 700ms curve that is nearly done in the first 20%). Why: a new
    transition fast-forwards the running one to its end; a front-loaded curve
    means the jump is small.
    [src: wham/03-advanced-interactions/07.05-vt-interrupts]
    [src: video:1162001012@6:41] [src: video:1162001012@7:31]
14. If interruptibility and spring behaviour matter and you already ship
    Motion, prefer Motion layout animations; it also has wider support. Decide
    case by case. Why: View Transitions cannot be interrupted gracefully.
    [src: wham/03-advanced-interactions/07.05-vt-interrupts]
    [src: wham/03-advanced-interactions/07.06-vt-different-elements]

### Transitioning between different elements

15. For a "moving indicator" (nav underline), put the same
    `view-transition-name` on whichever element currently has the state, move
    the class inside the callback, and fix the old/new pseudo-elements to a
    single size (`height: 3px`). Why: the API pairs by name, not identity;
    different aspect ratios otherwise cross-fade into a doubled "hamburger".
    [src: wham/03-advanced-interactions/07.06-vt-different-elements]
    [src: video:1164125895@3:12] [src: video:1164125895@4:50]

### Gotchas to design around

16. Expect these and decide up front: (a) a scroll during a transition lags
    behind because the group's matrix is being animated (invisible at realistic
    durations of 500ms or less); (b) `overflow: hidden` parents stop clipping
    the snapshot, so use `view-transition-group: contain` on the clipper inside
    `@supports`, keeping the rules for the real node and the pseudo-element in
    separate rules; (c) size or aspect-ratio changes of text blocks cross-fade
    ugly, so prefer a plain CSS transition on a single property.
    [src: wham/03-advanced-interactions/07.07-vt-gotchas#lethargic-scrolling]
    [src: wham/03-advanced-interactions/07.07-vt-gotchas#clipped-elements]
    [src: wham/03-advanced-interactions/07.07-vt-gotchas#asymmetrical-changes]

### Cross-document transitions

17. For multi-page navigation, add `@view-transition { navigation: auto; }` to
    *both* pages (inline in a `<style>` in each HTML file rather than a shared
    stylesheet, because an ad blocker interfered) and give shared parts a
    `view-transition-name` such as `site-header`. Why: the browser pairs names
    across the two documents. Limits: same origin only, and the named element must
    be in the initial HTML; unsupported browsers just navigate normally (about
    81% support when written).
    [src: wham/03-advanced-interactions/07.08-vt-route-transitions]
    [src: wham/03-advanced-interactions/07.08-vt-route-transitions#limitations-with-cross-document-view-transitions]
    [src: video:1164494803@3:20] [src: video:1164494803@4:08]

### React and frameworks

18. In React, wrap the state update in `React.startTransition`, wrap *each*
    moving item in its own `<ViewTransition>` (the generated name is derived from
    position, so one wrapper around a list cross-fades instead of sliding), and
    style via `view-transition-class` rather than guessed names. Why: the
    component calls `startViewTransition` only for React transitions, and keys
    drive identity.
    [src: wham/03-advanced-interactions/07.09-vt-react#basic-implementation]
19. If you want un-queued interrupts or are not on React 19.3, call
    `document.startViewTransition` yourself around `startTransition` with
    hand-made names. Why: React queues and batches updates while a transition is
    running; the manual route interrupts immediately. For routing use the
    framework switch: Next.js App Router (`<ViewTransition>` and the
    `viewTransition` config), React Router `viewTransition` on `<Link>` or
    `navigate`, Astro built-ins, TanStack Router option.
    [src: wham/03-advanced-interactions/07.09-vt-react#using-the-view-transition-api-directly]
    [src: wham/03-advanced-interactions/07.09-vt-react#route-transitions]
    [src: wham/03-advanced-interactions/07.09-vt-react#current-status]

## Patterns

```js
// Rules 1, 8: guarded transition
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (document.startViewTransition && !reduce) document.startViewTransition(updateDOM);
else updateDOM();
```

```css
/* Rule 3: transition just one element */
:root { view-transition-name: none; }
.slideshow-img { view-transition-name: slideshow; }
::view-transition-old(slideshow) { animation-name: exitLeft; }
::view-transition-new(slideshow) { animation-name: enterRight; }
```

```css
/* Rule 7: many groups, one selector */
.item { view-transition-name: match-element; view-transition-class: tile; }
::view-transition-group(.tile) { animation-duration: 500ms; }
```

```css
/* Rule 10: exiting item fades behind sliding siblings */
.wrapper { isolation: isolate; }
.notification { z-index: calc(sibling-count() - sibling-index()); }
```

```css
/* Rules 12-13: keep clicks, soften interrupts */
:root { view-transition-name: none; }
::view-transition { pointer-events: none; }
::view-transition-group(*) { animation-duration: 700ms; animation-timing-function: cubic-bezier(0.08, 0.25, 0, 1); }
```

```css
/* Rule 15: fixed size for old/new pair */
.nav-link.active::after { view-transition-name: underline; }
::view-transition-old(underline), ::view-transition-new(underline) { height: 3px; }
```

```css
/* Rule 17: cross-document opt-in, in both pages */
@view-transition { navigation: auto; }
.site-header { view-transition-name: site-header; }
```

## Gotchas

- Clicking a named element mid-transition does nothing; keyboard Enter still
  works. [src: wham/03-advanced-interactions/07.05-vt-interrupts]
- The default cross-fade uses `mix-blend-mode: plus-lighter` to avoid a
  brightness bump. [src: wham/03-advanced-interactions/07.01-vt-syntax]
- A keyframe on the group that ends before the pseudo-element is removed can
  flicker; add `forwards`. [src: video:1161226007@4:51]
- A merged selector list containing `::view-transition-group(...)` is dropped
  entirely by browsers that do not know it, including the real node's rules.
  [src: wham/03-advanced-interactions/07.07-vt-gotchas#clipped-elements]
- `match-element` cannot be used when different DOM nodes share a name.
  [src: wham/03-advanced-interactions/07.04-vt-classes]
- `<dialog>` in the top layer sits above everything, which clashes with
  floating UI; the course prefers a library for dialogs.
  [src: wham/03-advanced-interactions/07.03-vt-exercises]
- A cross-document target that arrives asynchronously has no match in the new
  document. [src: wham/03-advanced-interactions/07.08-vt-route-transitions#limitations-with-cross-document-view-transitions]
- Scoped transitions (`element.startViewTransition`) are only a proposal.
  [src: wham/03-advanced-interactions/07.05-vt-interrupts]

## Exercises worth redoing

- Notifications (slide, fade behind, reduced motion):
  wham/03-advanced-interactions/07.03-vt-exercises#notifications
- Action-driven dialog with three animations:
  wham/03-advanced-interactions/07.03-vt-exercises#action-driven-animations-revisited
- Redo the capybara slideshow with working interrupts (07.05).

## Sources

All under `kb/courses/wham/03-advanced-interactions/`: 07-view-transitions, 07.01-vt-syntax,
07.02-vt-matrix-transforms, 07.03-vt-exercises, 07.04-vt-classes, 07.05-vt-interrupts,
07.06-vt-different-elements, 07.07-vt-gotchas, 07.08-vt-route-transitions, 07.09-vt-react.
Videos under `kb/videos/`: 1159715390, 1160803874, 1160862486, 1160865933, 1161601164,
1161226007, 1162001012, 1164125895, 1164494803.
