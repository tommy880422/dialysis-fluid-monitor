---
topic: react-lists-keys-and-conditional-rendering
title: "Rendering lists and conditionals: map, keys (generation, gotchas, leveraging), &&/ternary, range utility"
courses: [joy-of-react]
lessons:
  - joy-of-react/01-fundamentals/06-iteration
  - joy-of-react/01-fundamentals/06.01-mapping
  - joy-of-react/01-fundamentals/06.02-keys
  - joy-of-react/01-fundamentals/06.03-iteration-exercises
  - joy-of-react/01-fundamentals/07-conditional-rendering
  - joy-of-react/01-fundamentals/07.01-if-else
  - joy-of-react/01-fundamentals/07.02-and-and
  - joy-of-react/01-fundamentals/07.03-ternary
  - joy-of-react/01-fundamentals/07.04-vs-hiding
  - joy-of-react/01-fundamentals/07.05-conditional-exercises
  - joy-of-react/01-fundamentals/08-range-util
  - joy-of-react/01-fundamentals/08.01-range-exercises
  - joy-of-react/02-state/07-key-generation
  - joy-of-react/02-state/07.01-key-gotchas
  - joy-of-react/05-happy-practices/01-leveraging-keys
  - joy-of-react/05-happy-practices/01.01-key-exercises
videos: [714827263, 715377100, 715662448, 715651349, 715756517, 716035106, 855476579, 716138729, 732603044, 859529723, 804093634, 804103871, 804401447, 804450418, 804653021, 804889566]
related: [react-fundamentals-jsx-and-components, react-state-events-and-forms, react-happy-practices-reducers-and-immer]
skill: jwc-react-patterns
status: draft
---

# Rendering lists and conditionals: map, keys, &&/ternary, range utility

## Mental model

- React has no loop or `if` syntax of its own. You compute elements with
  plain JavaScript and put the result in an expression slot. React does one
  favour: it unpacks arrays (of strings, numbers or elements) and renders
  each item. [src: joy-of-react/01-fundamentals/06.01-mapping#my-approach] [src: video:714827263@0:00]
- `.map` over data returning one element per item is the standard way to
  build a list; nested JSX inside a JS callback inside JSX is legal because
  the compiler just nests calls. [src: joy-of-react/01-fundamentals/06.01-mapping#jsx-inside-js-inside-jsx]
- React only sees "before" and "after" render output, never the edits that
  led there. There are many possible routes between two snapshots (edit a
  node, delete and add, reorder) and each costs different DOM work, so
  keys tell React which item is which across renders.
  [src: joy-of-react/01-fundamentals/06.02-keys#why-are-keys-necessary] [src: video:715377100@0:00] [src: video:715377100@2:26]
- `key` is not a prop. It is a top-level field of the React element, so the
  component never receives it; it identifies the element for reconciliation.
  [src: joy-of-react/01-fundamentals/06.02-keys#where-does-it-go]
- Changing an element's key means "this is a different thing": React destroys
  the old DOM (and component instance) and builds a new one. That is why a
  random-per-render key is wasteful and why a deliberate key change can
  reset state or replay an animation.
  [src: video:732603044@3:52] [src: video:804103871@3:50] [src: joy-of-react/05-happy-practices/01-leveraging-keys]
- JSX conditionals are expressions: `&&`, ternary, or a variable assigned
  by an `if` above the `return`. React ignores `undefined`, `null`, `true`,
  `false` (and omits attributes set to them) but prints numbers, including
  `0` and `NaN`. [src: joy-of-react/01-fundamentals/07.01-if-else] [src: joy-of-react/01-fundamentals/07.02-and-and#common-gotcha-the-number-zero]
- `range(start, end, step)` is the expression form of a `for` loop; end is
  exclusive, matching zero-based indexing. [src: joy-of-react/01-fundamentals/08-range-util#a-functional-alternative] [src: video:855476579@1:18]

## Rules of thumb

### Mapping

1. Render lists with `data.map(item => <Component key=... {...} />)` inline
   in the JSX, destructuring the item in the callback parameter. Why: the
   markup shape stays visible at a glance, and no intermediate array is
   needed. [src: video:714827263@2:31] [src: video:715662448@1:56]
2. Use `slice`, `filter`, `sort` and friends on the data before mapping;
   do not look for template directives. Why: the whole language is
   available, so a "skip the first" or "in stock only" view is one method call.
   [src: video:714827263@3:46] [src: video:715651349@2:06]
3. After `=>`, use parentheses `( ... )` (implicit return) around JSX, or
   write `return` if you use braces. Why: `{ <Card /> }` is a function body
   with no return, so nothing renders and no error is shown.
   [src: joy-of-react/01-fundamentals/06.01-mapping#solution]
4. Prefer two clear `filter` passes (in stock / out of stock) over one
   clever single-pass loop. Why: lists on the front end are small
   (hundreds at most), micro-optimising costs readability, not milliseconds.
   [src: video:715651349@3:23] [src: video:715651349@4:38]
5. Store only what varies per item in the data (e.g. an id that becomes part
   of the image path) and build the rest with a template literal. Why: shared
   prefixes in data are duplicated and break on reorganisation.
   [src: video:715662448@0:46] [src: joy-of-react/01-fundamentals/06.03-iteration-exercises#avatar-selection]
6. When rendering a repeated element with no natural count (stars, grid
   cells, ticks), produce an array with `range(n)` and `.map` it; keep
   `range` in a `utils` file or use lodash. Why: a `for` loop is a statement
   and cannot sit in JSX; `range` is the expression equivalent, and a
   basic, boring implementation is easier to maintain than a clever one.
   [src: joy-of-react/01-fundamentals/08-range-util#a-functional-alternative]
   [src: joy-of-react/01-fundamentals/08-range-util#range-function-code]
7. For inclusive upper bounds, pass `to + 1` and use the third argument for
   steps: `range(from, to + 1, 10)`. Why: `end` is exclusive.
   [src: video:855476579@0:00] [src: joy-of-react/01-fundamentals/08.01-range-exercises#graph-ticks]
8. Build 2D grids with nested `range(...).map`; give each level its own key
   (index is fine for static grids). Why: each `map` produces a separate
   array, and keys only need to be unique among siblings.
   [src: joy-of-react/01-fundamentals/08.01-range-exercises#rendering-a-grid] [src: video:716138729@0:00] [src: video:716138729@2:24]

### Keys: choosing and generating

9. Put the key on the outermost element the callback returns (the `<li>`,
   not the `<a>` inside), and use `<React.Fragment key=...>` when the
   returned thing is a fragment. Why: React only reads the key on the items
   of the array itself; the shorthand `<>` cannot take a key.
   [src: joy-of-react/01-fundamentals/06.02-keys#top-level-element]
10. Do not worry about global uniqueness; keys only need to be unique inside
    the array being rendered. Why: separate `map` calls make separate
    arrays. [src: joy-of-react/01-fundamentals/06.02-keys#not-global] [src: video:716138729@2:24]
11. Use the item's stable database/id field as the key whenever it exists
    (even a filename if no two items could ever repeat). Why: it names the
    item itself, so reorders and deletes map to the correct DOM node.
    [src: joy-of-react/01-fundamentals/06.02-keys] [src: video:715651349@0:58] [src: video:715662448@1:56]
12. If the data has no id, generate one when the item is created (in the
    event handler or right after fetch): `id: crypto.randomUUID()`, then
    `key={item.id}`. Why: it works in every situation; ids made in render
    change each time.
    [src: joy-of-react/02-state/07-key-generation#stickers] [src: video:732603044@6:27] [src: video:732603044@7:44]
13. Never build keys from content properties (src, x/y combos) and never
    call `Math.random()` inside the render for a key. Why: identical items
    collide, and random-per-render keys make React delete and rebuild every
    item on every update.
    [src: video:732603044@2:35] [src: video:732603044@3:52] [src: video:732603044@5:08]
14. Avoid the array index as key, and avoid `array.length` as an id, unless
    the order and membership of the list can never change. Why: on delete or
    reorder, indexes shift so React edits the wrong DOM nodes (or deletes the
    last one and rewrites the rest); `length` produces duplicate ids after a
    delete. Uncontrolled inputs visibly expose the bug (wrong row deleted).
    [src: joy-of-react/02-state/07.01-key-gotchas] [src: video:859529723@3:38]
    [src: video:859529723@6:12] [src: video:859529723@8:46]
15. Treat sorting, filtering, and inserting at the start or middle as
    order-changing events when judging whether index keys are safe; default
    to generated ids until you are certain. Why: it is not always obvious
    when order changes.
    [src: joy-of-react/02-state/07.01-key-gotchas] [src: video:859529723@10:59]
16. Remember keys become strings; never use an object as a key. Why:
    stringification gives `[object Object]` for all items.
    [src: video:804103871@2:32]

### Keys: leveraging them to reset or replay

17. To replay a CSS `@keyframes` animation when a value changes, put
    `key={value}` on the animated element (or on the component element at
    the call site). Why: new key means new DOM node, and keyframes run when a
    node is created; the alternative (state flag plus `useEffect` plus
    `setTimeout(0)`) is glitchier, renders three times per change and
    syncs React state with itself.
    [src: joy-of-react/05-happy-practices/01-leveraging-keys] [src: video:804103871@3:50]
    [src: video:804401447@3:20] [src: video:804401447@4:36]
    CSS keyframes cannot be triggered by a value change; the only options
    are re-adding the class or recreating the node. [src: video:804093634@2:31] [src: video:804093634@3:19]
18. Pick the key to choose the trigger: `price` re-animates only when the
    price changes; `plan.id` re-animates on every plan switch. Why: you
    control exactly when the node is recreated.
    [src: joy-of-react/05-happy-practices/01.01-key-exercises#pricing-woes] [src: video:804450418@0:00]
19. Put the key at the call site (`<FloatingText key={n}>`) when the parent
    decides whether to retrigger; put it inside the component when it should
    always animate. Why: a keyed component element is unmounted and
    remounted, and keeping state names like `numOfCoins` out of a generic
    component keeps it reusable.
    [src: video:804653021@1:15] [src: video:804653021@2:32]
    [src: joy-of-react/05-happy-practices/01.01-key-exercises#toonie-clicker-revisited]
20. If one state value changes for several reasons but only some should
    retrigger, track a dedicated key in its own state (or derive a total
    such as "coins earned") and change it only in the relevant handler. Why:
    comparing previous and next values in an effect is a trap; a separate key
    states the intent directly. Move the logic into a single parent handler
    instead of threading setters through children.
    [src: video:804889566@0:57] [src: video:804889566@1:53]
    [src: joy-of-react/05-happy-practices/01.01-key-exercises#stretch-goal-only-showing-on-increment]
21. Avoid animating on first load by not rendering the animated element
    until the first trigger (`numOfCoins > 0`, or key !== 'initial'). Why:
    a freshly mounted keyframe animation runs immediately.
    [src: video:804653021@3:32] [src: video:804889566@2:59]

### Conditional rendering

22. Use `&&` for "render this or nothing", ternary for either/or, and an
    `if` assigned to a variable above the return for complex branches. Why:
    only expressions can sit in JSX; the `if` form moves logic away from the
    markup, so use it when branches are large.
    [src: joy-of-react/01-fundamentals/07.01-if-else] [src: joy-of-react/01-fundamentals/07.02-and-and]
    [src: joy-of-react/01-fundamentals/07.03-ternary]
23. Make the left side of `&&` a real boolean: `count > 0 && ...` or
    `!!count && ...`, never a bare number. Why: `&&` returns its left
    operand when falsy, and React renders `0` and `NaN`; consider the
    `jsx-no-leaked-render` ESLint rule.
    [src: joy-of-react/01-fundamentals/07.02-and-and#solution-always-use-boolean-values-with-] [src: video:716035106@1:15]
24. Rely on short-circuiting to guard work (`isLoggedIn && fetch(...)`
    never fetches when false), but do not use `&&` twice as a poor man's
    else; use the ternary. Why: the right side is never evaluated when the
    left is falsy. [src: joy-of-react/01-fundamentals/07.03-ternary]
25. Conditionally add class names with a ternary on the value you already
    computed (`n >= 3 ? 'golden badge-list' : 'badge-list'`) and store the
    repeated number in a variable; small duplication beats fancy string
    concatenation. Why: it reads explicitly and class order does not matter.
    [src: video:716035106@3:47] [src: joy-of-react/01-fundamentals/07.05-conditional-exercises#user-profile-with-badges]
26. Wrap an optional container (like a bordered `<ul>`) in the condition,
    not just its items. Why: an empty list still shows its padding and
    border. [src: video:716035106@0:00]
27. Default to conditional rendering over `display: none` toggling; switch
    only if profiling shows lag on a frequently toggled large subtree.
    Why: usability is identical (hidden nodes leave the accessibility tree),
    conditional rendering saves DOM memory, toggling CSS avoids recreating
    nodes, and the difference is usually negligible.
    [src: joy-of-react/01-fundamentals/07.04-vs-hiding#comparing-approaches]
28. A conditional visual-only indicator (green dot) needs a text equivalent:
    render a `VisuallyHidden` span inside the same condition. Why:
    `display: none` hides from screen readers too, and `aria-label` is
    ignored on non-semantic `div`s and translates poorly.
    [src: joy-of-react/01-fundamentals/07.05-conditional-exercises#solution] [src: video:715756517@0:57]

## Patterns

```jsx
// 1, 11. Mapped list with a stable key
{items.map(({ id, title }) => <Row key={id} title={title} />)}
```

```jsx
// 12. Generate the id at creation time, not in render
const next = { ...data, id: crypto.randomUUID() };
setItems([...items, next]);
```

```jsx
// 6, 7. range-driven repetition
{range(rating).map(n => <Star key={n} />)}
{range(from, to + 1, 10).map(n => <Peg key={n}>{n}</Peg>)}
```

```jsx
// 8. Grid via nested range
{range(rows).map(r => (
  <div key={r} className="row">
    {range(cols).map(c => <div key={c} className="cell" />)}
  </div>
))}
```

```jsx
// 17-19. Retrigger a keyframe animation
<PriceDisplay key={plan.id} price={plan.price} />   // call-site key
<div key={price} className={styles.animated}>{label}</div> // inner key
```

```jsx
// 23, 25. Safe && and conditional class
{badges.length > 0 && (
  <ul className={badges.length >= 3 ? 'golden badge-list' : 'badge-list'}>
    {badges.map(b => <li key={b.slug}>{b.label}</li>)}
  </ul>
)}
```

## Gotchas

- Braces instead of parentheses after `=>` returns nothing, silently.
  [src: joy-of-react/01-fundamentals/06.01-mapping#solution]
- The key warning is a warning, not an error: it works, but React cannot
  pick the best DOM route. [src: video:715377100@2:26]
- Destructuring `key` in a component signature yields `undefined`.
  [src: joy-of-react/01-fundamentals/06.02-keys#where-does-it-go]
- `<>` shorthand cannot take a key; use `React.Fragment`.
  [src: joy-of-react/01-fundamentals/06.02-keys#top-level-element]
- `range(0, 5)` vs `range(5)`: the "clever" `Array.from` rewrite from
  students fails when only one argument is passed.
  [src: joy-of-react/01-fundamentals/08-range-util#range-function-code]
- Same price on two plans means `key={price}` does not change and the
  animation does not replay. [src: joy-of-react/05-happy-practices/01.01-key-exercises#pricing-woes]
- Batched state updates mean `setX(false); setX(true)` collapses to the last
  value, which is why the effect-plus-timeout workaround needs a
  `setTimeout`. [src: video:804401447@1:05]
- Component instances are cheap to destroy, so remounting through a key is
  fine even when it wraps a whole component.
  [src: video:804653021@2:32]
- Optional exclusive-end and zero-based thinking explains why `range`
  excludes its end value. [src: video:855476579@1:18]

## Exercises worth redoing

- Avatar selection and Shopping cart (map, filter, keys, two tables).
  [src: joy-of-react/01-fundamentals/06.03-iteration-exercises#avatar-selection]
  [src: joy-of-react/01-fundamentals/06.03-iteration-exercises#shopping-cart]
- Supporting screen readers and User profile with badges (&& and ternary).
  [src: joy-of-react/01-fundamentals/07.05-conditional-exercises#supporting-screen-readers]
  [src: joy-of-react/01-fundamentals/07.05-conditional-exercises#user-profile-with-badges]
- Star ratings with `range`, Graph ticks, Rendering a grid.
  [src: joy-of-react/01-fundamentals/08.01-range-exercises#graph-ticks]
  [src: joy-of-react/01-fundamentals/08.01-range-exercises#rendering-a-grid]
- Sticker pad key generation, then the deletable stickers and invitee list
  to see index keys fail.
  [src: joy-of-react/02-state/07-key-generation#stickers] [src: joy-of-react/02-state/07.01-key-gotchas]
- Pricing woes and Toonie Clicker (plain and stretch) for keyed animation
  retriggers. [src: joy-of-react/05-happy-practices/01.01-key-exercises#toonie-clicker-revisited]
  [src: joy-of-react/05-happy-practices/01.01-key-exercises#stretch-goal-only-showing-on-increment]
- Conditional rendering intro (green-dot problem statement, no exercise).
  [src: joy-of-react/01-fundamentals/07-conditional-rendering] [src: joy-of-react/01-fundamentals/06-iteration]

## Sources

- kb/courses/joy-of-react/01-fundamentals/ : 06-iteration, 06.01-mapping, 06.02-keys, 06.03-iteration-exercises, 07-conditional-rendering, 07.01-if-else, 07.02-and-and, 07.03-ternary, 07.04-vs-hiding, 07.05-conditional-exercises, 08-range-util, 08.01-range-exercises
- kb/courses/joy-of-react/02-state/07-key-generation.md, 07.01-key-gotchas.md
- kb/courses/joy-of-react/05-happy-practices/01-leveraging-keys.md, 01.01-key-exercises.md
- kb/videos/714827263.md, 715377100.md, 715662448.md, 715651349.md, 715756517.md, 716035106.md, 855476579.md, 716138729.md, 732603044.md, 859529723.md, 804093634.md, 804103871.md, 804401447.md, 804450418.md, 804653021.md, 804889566.md
