# View Transitions API reference (jwc-animation)

Rules anim-vt-1..4. Source: WHAM advanced interactions 07-07.09.

## Model

- CSS transitions react to a changed property value; moving, reordering or
  removing a node changes no CSS. View Transitions fill that gap.
  [src: wham/03-advanced-interactions/07-view-transitions]
- `document.startViewTransition(cb)`: snapshot the document, run `cb`,
  snapshot the new state, stack old and new in a layer above everything,
  cross-fade (250 ms default, `mix-blend-mode: plus-lighter`), remove the
  layer. Text in snapshots stays selectable.
  [src: wham/03-advanced-interactions/07.01-vt-syntax]
- Pseudo-element tree: `::view-transition` > `::view-transition-group(name)`
  > `::view-transition-image-pair(name)` > `::view-transition-old(name)` /
  `::view-transition-new(name)`. A *name* creates a group; a *class* is only
  a selector. [src: wham/03-advanced-interactions/07.07-vt-gotchas#applying-transforms-to-view-transition-layers]
- The browser generates a partial keyframe moving `transform: matrix()`
  from the old rectangle to the new one; the group is absolutely positioned
  at the viewport origin. All of it is overridable CSS.
  [src: wham/03-advanced-interactions/07.02-vt-matrix-transforms]
- Names, not DOM identity, pair old and new; different nodes may share a
  name as long as only one holds it at a time.
  [src: wham/03-advanced-interactions/07.06-vt-different-elements]

## Starting (anim-vt-1)

```js
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (document.startViewTransition && !reduce) document.startViewTransition(updateDOM);
else updateDOM();
```

- Unsupported browsers throw "not a function"; the animation is a bonus.
  [src: wham/03-advanced-interactions/07.01-vt-syntax#unsupported-browsers]
- Reduced motion: keep the transition when the default cross-fade is
  motion-free and gate only the custom slide keyframes; skip it when the
  default itself moves things (list slide).
  [src: wham/03-advanced-interactions/07.01-vt-syntax#motion-preferences]
- Unique `view-transition-name` per sliding element (`item-${id}`, inline
  when data-driven, prefixed in large apps).
  [src: wham/03-advanced-interactions/07-view-transitions]
- One element only: `:root { view-transition-name: none }`, name the
  element, and name overlapping siblings (a floating button otherwise hides
  under the cross-fading image). Select the group you mean, not `*`.
  [src: wham/03-advanced-interactions/07.01-vt-syntax] [src: video:1160803874@5:46]
- Debug: `::view-transition-group(*) { animation-duration: 80000ms }` and
  inspect the pseudo-element tree. [src: video:1160803874@1:37]

## Customising (anim-vt-2)

```css
:root { view-transition-name: none; }
.slideshow-img { view-transition-name: slideshow; }
::view-transition-old(slideshow) { animation-name: exitLeft; }
::view-transition-new(slideshow) { animation-name: enterRight; }
.item { view-transition-name: match-element; view-transition-class: tile; }
::view-transition-group(.tile) { animation-duration: 500ms; }
```

- Override `animation-name`, duration and easing on the right
  pseudo-element; for list shuffles keep the generated move and tune only
  duration/easing. [src: wham/03-advanced-interactions/07.02-vt-matrix-transforms]
- Never your own `transform` on `::view-transition-group`: it erases the
  generated matrix (dialog "flies to the sun"); animate old/new/image-pair
  or use `animation-composition: add`.
  [src: wham/03-advanced-interactions/07.07-vt-gotchas#applying-transforms-to-view-transition-layers]
- Size changes: `width`/`height`, not `scale()` (no benefit, interferes
  with the matrix). [src: wham/03-advanced-interactions/07.02-vt-matrix-transforms#changes-in-size]
- `view-transition-class` styles many groups; `match-element` auto-names
  but cannot be used when different nodes share a name.
  [src: wham/03-advanced-interactions/07.04-vt-classes]
- Add `forwards` to keyframes on the group that end before the
  pseudo-element is removed, or it flickers. [src: video:1161226007@4:51]
- Catalog QA: with a cross-fade default, keep `startViewTransition` on under
  reduced motion and gate only the custom slide keyframes in `@media
  (prefers-reduced-motion: no-preference)`; `::view-transition-group(name)
  { overflow: clip }` clips sliding images; `mix-blend-mode: normal` on
  old/new stops the overlap brightening; direction travels via a data
  attribute on `<html>` (`:root[data-x='next']::view-transition-old(name)`).

## Exits, stacking, different elements (anim-vt-3)

- Exit animations: remove the node inside the callback; assign a per-action
  one-off name (`dialog-cancel`, `dialog-confirm`) just before; style
  `::view-transition-old(name)` with `forwards`. Enters stay plain keyframes
  (better support). [src: wham/03-advanced-interactions/07.03-vt-exercises#action-driven-animations-revisited]
  [src: video:1161226007@8:01]
- A removed item fading *behind* sliding siblings: groups inherit the
  real elements' stacking, so `z-index: calc(sibling-count() -
  sibling-index())` with `isolation: isolate` on the wrapper (or
  `column-reverse` + `reading-flow`).
  [src: wham/03-advanced-interactions/07.03-vt-exercises#notifications]
- Moving indicator (nav underline): one shared name on whichever element
  holds the state, moved inside the callback; pin old/new to one size
  (`height: 3px`) or different aspect ratios cross-fade into a doubled
  blur. [src: wham/03-advanced-interactions/07.06-vt-different-elements]

## Interrupts, interactivity, gotchas (anim-vt-4)

- A new transition fast-forwards the running one: durations ~250 ms or a
  front-loaded curve (700 ms curve nearly done at 20%); prefer Motion when
  interruptibility matters. [src: wham/03-advanced-interactions/07.05-vt-interrupts]
- Named elements are painted in the snapshot layer and skipped by hit
  testing (keyboard Enter still works): disable the root transition,
  `pointer-events: none` on `::view-transition`, do not name the control, or
  use a hidden-but-clickable real button plus a named lookalike.
  [src: wham/03-advanced-interactions/07.05-vt-interrupts]
- Scroll lags during a transition (invisible at realistic durations);
  `overflow: hidden` parents stop clipping the snapshot, so use
  `view-transition-group: contain` on the clipper inside `@supports`, in a
  rule separate from the real node's (an unknown pseudo-element drops the
  whole selector list); text blocks whose size or aspect changes cross-fade
  badly, so use a plain transition on one property instead.
  [src: wham/03-advanced-interactions/07.07-vt-gotchas#lethargic-scrolling]
  [src: wham/03-advanced-interactions/07.07-vt-gotchas#clipped-elements]
  [src: wham/03-advanced-interactions/07.07-vt-gotchas#asymmetrical-changes]
- `<dialog>` in the top layer sits above everything and clashes with
  floating UI; the course prefers a library for dialogs.
  [src: wham/03-advanced-interactions/07.03-vt-exercises]

## Cross-document and React

```css
@view-transition { navigation: auto; }   /* inline in BOTH pages */
.site-header { view-transition-name: site-header; }
```

- Same origin only; the named element must be in the initial HTML; an ad
  blocker interfered with a shared stylesheet, hence inline `<style>`.
  [src: wham/03-advanced-interactions/07.08-vt-route-transitions]
  [src: wham/03-advanced-interactions/07.08-vt-route-transitions#limitations-with-cross-document-view-transitions]
- React: wrap the update in `React.startTransition`, one `<ViewTransition>`
  per moving item (one around a list cross-fades), style via
  `view-transition-class`; call `document.startViewTransition` yourself for
  un-queued interrupts (React queues updates during a transition). Routing:
  Next.js App Router `<ViewTransition>` + `viewTransition` config, React
  Router `viewTransition` on `<Link>`, Astro built-ins, TanStack option.
  [src: wham/03-advanced-interactions/07.09-vt-react#basic-implementation]
  [src: wham/03-advanced-interactions/07.09-vt-react#using-the-view-transition-api-directly]
  [src: wham/03-advanced-interactions/07.09-vt-react#route-transitions]
