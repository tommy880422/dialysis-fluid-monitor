---
topic: react-happy-practices-reducers-and-immer
title: "Happy practices: elements vs instances, deriving state, lifting content up, single source of truth, least privilege, useReducer, Immer, error boundaries"
courses: [joy-of-react]
lessons:
  - joy-of-react/05-happy-practices/00-introduction
  - joy-of-react/05-happy-practices/02-elements
  - joy-of-react/05-happy-practices/03-deriving-state
  - joy-of-react/05-happy-practices/03.01-deriving-exercises
  - joy-of-react/05-happy-practices/03.02-breaking-the-rules
  - joy-of-react/05-happy-practices/04-lifting-content-up
  - joy-of-react/05-happy-practices/04.01-lifting-content-up-exercises
  - joy-of-react/05-happy-practices/05-single-source-of-truth
  - joy-of-react/05-happy-practices/05.01-sst-exercises
  - joy-of-react/05-happy-practices/06-principle-of-least-privilege
  - joy-of-react/05-happy-practices/06.01-least-privilege-exercises
  - joy-of-react/05-happy-practices/07-use-reducer
  - joy-of-react/05-happy-practices/07.01-switch-case
  - joy-of-react/05-happy-practices/07.02-use-reducer-exercises
  - joy-of-react/05-happy-practices/08-immer
  - joy-of-react/05-happy-practices/08.01-immer-intro
  - joy-of-react/05-happy-practices/08.02-immer-exercises
  - joy-of-react/05-happy-practices/08.03-use-immer
  - joy-of-react/05-happy-practices/11-error-boundaries
videos: [805334439, 805708188, 802262916, 806032669, 806021627, 806122345, 806550444, 806845243, 807283919, 807974389, 808500116, 808502870, 808810046, 808869657, 809578568, 810310895, 810318952, 810336170, 811108286, 811118156, 812153201, 813628745]
related: [react-state-events-and-forms, react-performance-and-memoization, react-component-api-design]
skill: jwc-react-patterns
status: draft
---

# Happy practices: state design, reducers, Immer, error boundaries

## Mental model

- There are no "best practices", only *happy practices*: habits that are a
  good idea most of the time, whose reasons you must understand so you know
  when to break them. [src: joy-of-react/05-happy-practices/00-introduction]
  [src: joy-of-react/05-happy-practices/03.02-breaking-the-rules]
- A React element is a plain description object (`{ type, props }`);
  *creating* an element and *rendering* a component are different events.
  React walks the returned tree top-down, rendering a component instance each
  time it meets an element whose `type` is a function, so one element object
  referenced twice yields two independent instances, and two different JSX
  branches that describe the same `type` in the same slot share one instance.
  [src: joy-of-react/05-happy-practices/02-elements] [src: video:805708188@4:12]
  [src: video:805708188@9:48]
- Besides parent/child (DOM) there is an *owner/ownee* relationship: the
  component whose render creates an element owns it and decides its props.
  Moving where an element is created changes ownership without changing the
  DOM. [src: joy-of-react/05-happy-practices/04-lifting-content-up]
  [src: video:806845243@2:17]
- Store the minimal representation in state and derive the rest during
  render; derived values recompute automatically on every state change, so
  updates stay simple and nothing drifts out of sync.
  [src: joy-of-react/05-happy-practices/03-deriving-state]
- Every concern has exactly one source of truth. A component is either
  *controlled* (the consumer owns the state and passes value + handler) or
  *uncontrolled* (it owns its own state); mixing both means two variables to
  synchronize and a class of silent bugs.
  [src: joy-of-react/05-happy-practices/05-single-source-of-truth]
- Treat each component as a worker with the least privilege it needs:
  hand down narrow callbacks (`handleAddItem`), not raw state setters.
  [src: joy-of-react/05-happy-practices/06-principle-of-least-privilege]
- `useReducer` separates *actions* (what happened) from *state-updating
  logic* (how state responds), kept in one pure function outside the
  component; Immer lets that logic be written as mutations of a proxied
  draft. [src: joy-of-react/05-happy-practices/07-use-reducer#intro-to-usereducer]
  [src: joy-of-react/05-happy-practices/08.01-immer-intro#a-working-draft]
- Error boundaries wall off a slice of the tree so an exception inside it
  swaps that slice for a fallback instead of crashing the page.
  [src: joy-of-react/05-happy-practices/11-error-boundaries]

## Rules of thumb

### Deriving state

1. When a value can be computed from existing state or props, compute it in
   the render body as a plain `const`; do not store it in state and do not
   sync it with `useEffect`. Why: the effect version renders twice per
   change and adds code, while a derived value updates in the same render.
   [src: joy-of-react/05-happy-practices/03.01-deriving-exercises#compose-tweet]
   [src: video:806032669@1:15]
2. Do not pre-compute derived results at the moment you *set* state (e.g.
   turning a guess string into a per-letter status array on submit). Why:
   richer state shapes make every later update (edit, undo) repeat or
   duplicate that computation; an array of strings is trivial to patch.
   [src: joy-of-react/05-happy-practices/03-deriving-state] [src: video:802262916@9:45]
3. Benchmark before "optimising" render-time derivation; if it ever matters,
   reach for `React.memo` / `useMemo` rather than moving the computation
   into state. Why: the Wordle `checkGuess` took ~0.5 microseconds against a
   100 ms perceptibility budget, so memoisation is the right tool if a real
   cost appears. [src: joy-of-react/05-happy-practices/03-deriving-state]
   [src: video:802262916@6:13]
4. Keep a value in state even when it is technically derivable if it is a
   separate *concern* in your mental model (e.g. `gameStatus` vs `guesses`),
   and prefer the smallest honest split (`running | over` in state, win/loss
   derived). Why: tying independent concepts together makes the next feature
   (intro screen, pause, reveal animation) a refactor rather than an
   addition. [src: joy-of-react/05-happy-practices/03.02-breaking-the-rules]
5. Collapse duplicated unit representations into one unitless value plus a
   mode, converting (and rounding) at the moment the mode flips. Why: two
   synced state variables (celsius + fahrenheit) plus an effect produce
   floating-point drift and double renders; one value keeps increments exact
   in the active unit.
   [src: joy-of-react/05-happy-practices/03.01-deriving-exercises#thermostat]
   [src: video:806122345@5:09]

### Lifting content up and ownership

6. To stop a middle component from forwarding a prop it never uses, create
   the element in the component that has the data and pass it through
   `children` (or a named slot prop); the DOM order is unchanged because the
   middle component still decides *where* it renders. Why: ownership, not
   nesting, decides who sets props, and this often slides the middle
   component toward a more reusable, generic wrapper.
   [src: joy-of-react/05-happy-practices/04-lifting-content-up#solution]
   [src: video:806845243@1:00]
7. Name the slot after its role (`actions`, `aside`) when `children` would
   misdescribe it or when a component has several slots. Why: `children`
   is not special; a semantic name keeps the consumer-side API readable.
   [src: video:807283919@2:34]
8. Do not lift content up only because "prop drilling is bad". Why: it can
   make the consumer's job harder (import another component, learn a slot
   name) for a single numeric prop; it pays off when different pages need
   different content in that slot. [src: video:807283919@3:20]
   [src: joy-of-react/05-happy-practices/04.01-lifting-content-up-exercises#art-store]
9. Decide whether a key-driven remount animation is baked into the component
   (`key` on an internal span) or opted into by the consumer (`key` on the
   element). Why: internal keys make the behaviour universal; consumer keys
   let it vary per usage. [src: video:807283919@4:38]

### Single source of truth and least privilege

10. Make a component controlled when a consumer must read or change its
    value from outside; otherwise leave it uncontrolled and self-contained.
    Never do both (internal state + `value` prop + sync effect). Why: two
    sources of truth require bidirectional synchronisation, and React bails
    out of a `setValue(25)` when the parent's copy is already 25, so the
    reset button silently stops working.
    [src: joy-of-react/05-happy-practices/05-single-source-of-truth]
    [src: video:807974389@4:40] [src: video:807974389@6:47]
11. Copying a prop into state is fine when the prop is explicitly an
    *initial* value (`initialVal`, like `defaultValue` on an input) and
    later changes to it are ignored. Why: there is nothing to synchronise,
    so there is still one source of truth.
    [src: joy-of-react/05-happy-practices/05.01-sst-exercises#counter-20-revisited]
    [src: video:808500116@1:16]
12. A "sketchpad" input that hands its value to the parent on submit and
    then clears itself is an uncontrolled component with a callback, not a
    sync. Why: the tentative text and the committed list are two different
    concerns; adding an `onSubmit`-style handler does not make a component
    controlled, binding a value does.
    [src: joy-of-react/05-happy-practices/05.01-sst-exercises#shopping-list-revisited]
    [src: video:808502870@2:06]
13. Pass narrow handler functions (`handleAddItem(label)`,
    `handleToggleTodo(id)`) down to children instead of the state setter.
    Why: a setter lets a stranger to the codebase wipe the array or set it
    to a number; a handler can only do its one job, and the handlers group
    all business logic in one readable place at the top.
    [src: joy-of-react/05-happy-practices/06-principle-of-least-privilege]
    [src: joy-of-react/05-happy-practices/06.01-least-privilege-exercises#todo-list-application]
    [src: video:808869657@3:12]
14. Inside those handlers prefer `setItems([...items, newItem])` over the
    callback form unless you are working around a stale closure. Why: the
    callback form signals "stale value workaround" to readers; keep it for
    that case. [src: video:808869657@0:55]

### useReducer

15. Reach for `useReducer` when a component has several related state
    transitions or an object holding multiple fields; stay with `useState`
    for simple cases. Why: reducers force all updating logic into one
    function that can be unit-tested without mounting, at the price of
    boilerplate, and the hook is rarely needed (3 uses vs 300 `useState` in
    the course platform).
    [src: joy-of-react/05-happy-practices/07-use-reducer#intro-to-usereducer]
    [src: video:809578568@8:06]
16. Name actions after events (`increment`, `big-increment`, `add-topping`,
    `remove-topping`), not after mutations (`set-count`, `update-x`), and
    err on the side of more, finer actions. Why: the reducer decides how
    state changes; a single `update-count` action with precomputed values
    moves the logic back into JSX and defeats the point.
    [src: joy-of-react/05-happy-practices/07.02-use-reducer-exercises#counter-20-one-last-time]
    [src: video:810318952@0:00] [src: video:812153201@3:52]
17. Keep reducers pure: generate ids (`crypto.randomUUID()`), random
    numbers and anything read from outside in the event handler and pass
    them in on the action. Why: React may re-run a reducer with the same
    state + action (e.g. around Suspense) and an impure reducer then yields a
    different id. [src: joy-of-react/05-happy-practices/07-use-reducer#reducers-should-be-pure-functions]
    [src: video:810318952@5:48]
18. Guard-type side effects (an `alert` when the limit is reached) belong in
    the handler before `dispatch`, not in the reducer. Why: the reducer
    should only map (state, action) to state.
    [src: video:810336170@1:15]
19. Give the reducer the minimum data it needs (an array of slugs rather than
    whole objects, an index rather than an id when the index is already in
    hand). Why: least privilege applies to reducers too, and an index lets
    Immer code become `draft[index].done = !draft[index].done` or
    `splice(index, 1)`; an index passed in an action is safe because it is
    consumed immediately, unlike index-as-key.
    [src: video:812153201@11:46] [src: video:811118156@2:53]
20. Write reducers as `switch (action.type)` with braces around every
    `case`, end each case with `return` (or `break` under Immer), and drop
    the ESLint `default-case` rule for `useReducer`. Why: braces give each
    case its own scope for `const`, fall-through otherwise runs the next
    cases (Immer then throws on an undefined index), and `useReducer` does
    not need a default case the way Redux does.
    [src: joy-of-react/05-happy-practices/07.01-switch-case#added-brackets]
    [src: joy-of-react/05-happy-practices/07.01-switch-case#fall-through]
    [src: joy-of-react/05-happy-practices/07.01-switch-case#default-cases]
    [src: video:811108286@2:10]
21. When merging several state variables into one reducer, declare an
    `INITIAL_STATE` constant that shows the shape, destructure it in the
    component, and spread `...state` before overriding one field in each
    case. Why: the shape is visible at a glance and cases stay short as
    fields accumulate.
    [src: joy-of-react/05-happy-practices/07.02-use-reducer-exercises#gradient-generator-revisited]
    [src: video:810336170@1:15] [src: video:810336170@2:31]
22. Pass values a reducer needs from props (e.g. `initialVal` for a reset)
    through the action, and call `dispatch` directly in JSX when the
    component is small. Why: the reducer has no access to props, and the
    reducer itself already serves as the "menu" of actions.
    [src: video:810318952@3:20] [src: video:810318952@1:15]

### Immer

23. Use Immer's `produce` for nested or array-heavy updates (remove an
    invitee from `events[2].metadata.invitees`), wrapping the whole reducer
    `switch` in one `produce` call. Why: hand-written immutable updates to
    nested data are long and error-prone; a one-line `splice` on the draft
    is clearer, and Immer still returns a new object via structural sharing
    (only changed branches are recreated, ~3-5 kB gzip).
    [src: joy-of-react/05-happy-practices/08-immer#phew]
    [src: joy-of-react/05-happy-practices/08.01-immer-intro#performance]
    [src: video:811108286@0:00]
24. Do not `return` from a `produce` callback; mutate the draft and let
    Immer unwrap it. Why: Immer already owns the draft; returning is
    optional and mixing returns with mutations is a known error source.
    [src: video:811108286@3:25]
25. To inspect a draft while debugging, log `current(draft)`, never the
    proxy itself, and remove it before shipping. Why: a logged Proxy shows
    `[[Target]]: null` and is unreadable.
    [src: joy-of-react/05-happy-practices/08.01-immer-intro#drawbacks]
26. For set-like state use an object map and `delete draft.toppings[slug]`
    when removing, rather than setting `false`. Why: one representation of
    "absent" avoids a mix of `false` and `undefined` keys; always coerce the
    lookup to a boolean (`!!state.toppings[slug]`) for `checked` so a
    checkbox never flips from uncontrolled to controlled.
    [src: video:812153201@7:55] [src: video:812153201@9:13]
27. Prefer explicit `produce` over `useImmer` / `useImmerReducer` unless the
    team wants the shorthand. Why: with the hook the reducer's draft
    parameter looks like ordinary state, so newer developers cannot tell
    whether mutation is allowed. [src: joy-of-react/05-happy-practices/08.03-use-immer]

### Error boundaries

28. Keep one reusable class-based `ErrorBoundary` component per codebase
    and wrap non-critical slices (a stock ticker, a comments section, each
    playground) with a `fallback`. Why: an uncaught render error in an
    unimportant widget otherwise blanks the whole page; the boundary flips
    `hasError` via `getDerivedStateFromError` and renders the fallback.
    [src: joy-of-react/05-happy-practices/11-error-boundaries]
    [src: video:813628745@2:34]
29. Nest boundaries strategically: errors bubble to the nearest ancestor
    boundary, so place them where failure should be contained (around
    `Discussion`, not around `Article`). Why: minimises damage radius.
    [src: joy-of-react/05-happy-practices/11-error-boundaries#drawing-logical-boundaries]
30. Still write ordinary error handling (`if (!json.data) throw`) and hook
    `componentDidCatch` to an error tracker (Sentry, LogRocket). Why: the
    boundary is a safety net for errors you did not anticipate, not a
    replacement for handling the ones you did.
    [src: video:813628745@1:15]
    [src: joy-of-react/05-happy-practices/11-error-boundaries#error-tracking]

## Patterns

```jsx
// 1. Derive in render, no effect
const charsRemaining = MAX - message.length;

// 13. Narrow handler instead of a setter
function handleAddItem(label) {
  setItems([...items, { id: crypto.randomUUID(), label }]);
}
<AddNewItemForm handleAddItem={handleAddItem} />
```

```jsx
// 6-7. Lift content up through a slot
function Header({ actions }) {
  return <header><Logo />{actions}</header>;
}
<Header actions={<CartButton count={cartItems.length} />} />
```

```jsx
// 17, 20, 23. Pure reducer wrapped in produce
function reducer(state, action) {
  return produce(state, (draft) => {
    switch (action.type) {
      case 'add-topping': { draft.toppings[action.slug] = true; break; }
      case 'remove-topping': { delete draft.toppings[action.slug]; break; }
      case 'delete-todo': { draft.todos.splice(action.index, 1); break; }
    }
  });
}
dispatch({ type: 'create-todo', value, id: crypto.randomUUID() });
```

```jsx
// 28. Wall off a non-critical slice
<ErrorBoundary fallback={<p className="error">Ticker unavailable</p>}>
  <Ticker />
</ErrorBoundary>
```

## Gotchas

- Rendering the same element variable twice gives two independent
  component instances; swapping between `<Counter />` and
  `<Counter color={c} />` in a ternary keeps one instance (React only sees
  a prop change). [src: video:805708188@7:32] [src: video:805708188@9:48]
- A `setValue(25)` when the state is already `25` is a no-op, so a stale
  parent copy of a child's state makes "reset" buttons silently fail.
  [src: video:807974389@4:40]
- Flipping a thermostat between C and F necessarily rounds the stored
  temperature (24 C -> 75 F); accept the half-degree drift rather than
  storing both units. [src: video:806122345@6:24]
- `switch` fall-through under Immer surfaces as "Immer only supports setting
  array indices and the 'length' property" on a line in the *next* case.
  [src: video:811108286@2:10]
- Impure reducers appear to work today; the breakage shows up only when
  React replays the reducer (Suspense) or in a future version.
  [src: joy-of-react/05-happy-practices/07-use-reducer#reducers-should-be-pure-functions]
- Immer v10 exports `produce` as a named export; older solution videos use
  the default import. [src: joy-of-react/05-happy-practices/08.02-immer-exercises#gradient-generator]
- The dev error overlay still shows errors that a boundary caught, so you
  cannot verify a boundary in the course playground; production behaves
  correctly. [src: joy-of-react/05-happy-practices/11-error-boundaries]
- A `<button>` inside a `<form>` submits it; give secondary buttons
  `type="button"` instead of `preventDefault`.
  [src: joy-of-react/05-happy-practices/08.02-immer-exercises#pizza-toppings]
- `JSON.stringify(state, null, 2)` is the quick way to inspect reducer state
  in an `alert`. [src: video:812153201@6:09]

## Exercises worth redoing

- Compose Tweet, Checkout flow, Thermostat (derive, no effects).
  [src: joy-of-react/05-happy-practices/03.01-deriving-exercises#compose-tweet]
  [src: joy-of-react/05-happy-practices/03.01-deriving-exercises#checkout-flow]
  [src: joy-of-react/05-happy-practices/03.01-deriving-exercises#thermostat]
- Parents vs owners (news article) and Art Store slot refactor.
  [src: joy-of-react/05-happy-practices/04-lifting-content-up]
  [src: joy-of-react/05-happy-practices/04.01-lifting-content-up-exercises#art-store]
- Controlled vs uncontrolled thermostat; Counter 2.0 and Shopping List
  thought experiments. [src: joy-of-react/05-happy-practices/05-single-source-of-truth]
  [src: joy-of-react/05-happy-practices/05.01-sst-exercises]
- Todo list least-privilege refactor.
  [src: joy-of-react/05-happy-practices/06.01-least-privilege-exercises#todo-list-application]
- Art Store, Counter finale and Gradient Generator with `useReducer`.
  [src: joy-of-react/05-happy-practices/07.02-use-reducer-exercises#art-store-revisited]
  [src: joy-of-react/05-happy-practices/07.02-use-reducer-exercises#counter-20-one-last-time]
  [src: joy-of-react/05-happy-practices/07.02-use-reducer-exercises#gradient-generator-revisited]
- Calendar invitee removal (immutable, then with Immer); Gradient, Todo and
  Pizza Toppings with Immer.
  [src: joy-of-react/05-happy-practices/08-immer#solution]
  [src: joy-of-react/05-happy-practices/08.02-immer-exercises#todo-list]
  [src: joy-of-react/05-happy-practices/08.02-immer-exercises#pizza-toppings]

## Sources

- kb/courses/joy-of-react/05-happy-practices/00-introduction.md
- kb/courses/joy-of-react/05-happy-practices/02-elements.md
- kb/courses/joy-of-react/05-happy-practices/03-deriving-state.md
- kb/courses/joy-of-react/05-happy-practices/03.01-deriving-exercises.md
- kb/courses/joy-of-react/05-happy-practices/03.02-breaking-the-rules.md
- kb/courses/joy-of-react/05-happy-practices/04-lifting-content-up.md
- kb/courses/joy-of-react/05-happy-practices/04.01-lifting-content-up-exercises.md
- kb/courses/joy-of-react/05-happy-practices/05-single-source-of-truth.md
- kb/courses/joy-of-react/05-happy-practices/05.01-sst-exercises.md
- kb/courses/joy-of-react/05-happy-practices/06-principle-of-least-privilege.md
- kb/courses/joy-of-react/05-happy-practices/06.01-least-privilege-exercises.md
- kb/courses/joy-of-react/05-happy-practices/07-use-reducer.md
- kb/courses/joy-of-react/05-happy-practices/07.01-switch-case.md
- kb/courses/joy-of-react/05-happy-practices/07.02-use-reducer-exercises.md
- kb/courses/joy-of-react/05-happy-practices/08-immer.md
- kb/courses/joy-of-react/05-happy-practices/08.01-immer-intro.md
- kb/courses/joy-of-react/05-happy-practices/08.02-immer-exercises.md
- kb/courses/joy-of-react/05-happy-practices/08.03-use-immer.md
- kb/courses/joy-of-react/05-happy-practices/11-error-boundaries.md
- kb/videos/805334439.md, 805708188.md, 802262916.md, 806032669.md, 806021627.md, 806122345.md, 806550444.md, 806845243.md, 807283919.md, 807974389.md, 808500116.md, 808502870.md, 808810046.md, 808869657.md, 809578568.md, 810310895.md, 810318952.md, 810336170.md, 811108286.md, 811118156.md, 812153201.md, 813628745.md
