---
topic: react-state-events-and-forms
title: "State and events: useState, the render loop, async updates, props vs state, complex/immutable state, lifting state, forms and data binding, global state tools"
courses: [joy-of-react]
lessons:
  - joy-of-react/02-state/01-introduction
  - joy-of-react/02-state/02-event-handlers
  - joy-of-react/02-state/02.01-args
  - joy-of-react/02-state/02.02-event-exercises
  - joy-of-react/02-state/03-use-state
  - joy-of-react/02-state/03.01-core-react-loop
  - joy-of-react/02-state/03.02-rendering-vs-painting
  - joy-of-react/02-state/03.03-async-updates
  - joy-of-react/02-state/03.04-use-state-exercises
  - joy-of-react/02-state/03.05-why-the-dance
  - joy-of-react/02-state/04-forms
  - joy-of-react/02-state/04.01-data-binding
  - joy-of-react/02-state/04.02-on-click-parable
  - joy-of-react/02-state/04.03-other-form-controls
  - joy-of-react/02-state/04.04-exercises
  - joy-of-react/02-state/05-props-vs-state
  - joy-of-react/02-state/06-complex-state
  - joy-of-react/02-state/06.01-mutation-bugs
  - joy-of-react/02-state/06.02-state-exercises
  - joy-of-react/02-state/08-lifting-state-up
  - joy-of-react/02-state/08.01-lift-exercises
  - joy-of-react/02-state/09-component-instances
  - joy-of-react/02-state/10-global-state
  - joy-of-react/02-state/11-bonus-cheatsheet
  - joy-of-react/bonus-job-hunting-kit/05.07-multi-step-signup
  - joy-of-react/bonus-job-hunting-kit/05.09-multi-checkbox-select
videos: [777688471, 777688431, 859848232, 706192953, 706228713, 711316485, 722642382, 707543409, 777877591, 722264383, 707851431, 708736594, 708736128, 710384430, 710414524, 710473421, 727449175, 891487924, 891639947]
related: [react-hooks-effects-and-data-fetching, react-happy-practices-reducers-and-immer, react-lists-keys-and-conditional-rendering, react-performance-and-memoization]
skill: jwc-react-patterns
status: draft
---

# State and events: useState, forms, immutability, lifting state

## Mental model

- A render is a function call that produces a *snapshot*: a plain-object
  description of the UI for the current props and state. React diffs the new
  snapshot against the previous one (reconciliation) and only then edits the
  DOM (commit). [src: joy-of-react/02-state/03.01-core-react-loop]
- "Render" in React means "work out what the UI should be", not "paint".
  A re-render that yields the same description touches no DOM node and
  repaints nothing, so a re-render is not a rebuild-from-scratch.
  [src: joy-of-react/02-state/03.02-rendering-vs-painting]
- Component functions re-run on every render, so a plain local variable is
  re-initialised each time. State has to live outside the function body; that
  is what `useState` provides, and its setter does two jobs: it schedules the
  new value *and* signals that a re-render is needed. [src: joy-of-react/02-state/03.05-why-the-dance] [src: video:711316485@4:23] [src: video:711316485@6:55]
- State is stored on a *component instance* that React creates when a
  component is first rendered (mounted). Unmounting destroys the instance and
  its state; two rendered copies of one component own separate state.
  A bare element (`<Counter />` that is never rendered) creates no instance.
  [src: joy-of-react/02-state/09-component-instances] [src: video:727449175@2:35]
- The setter is asynchronous: the variable you already hold keeps its
  render-time value for the rest of that render; the new value appears on the
  next render. Updates made in the same handler are batched.
  [src: joy-of-react/02-state/03.03-async-updates]
- Data moves down the tree only (props, or context). State is local to the
  component that declares it; props are the pipes that carry state or static
  values to children. [src: joy-of-react/02-state/05-props-vs-state#props] [src: video:722264383@3:35]
- A form control is *controlled* when you pass `value` (or `checked`); React
  then pins the displayed value to your state. Without it, the control is
  uncontrolled and React stays hands-off. [src: joy-of-react/02-state/04.01-data-binding#controlled-vs-uncontrolled-inputs]
- The module's arc: events trigger state changes, state changes trigger
  re-renders, and forms are just events plus state. [src: joy-of-react/02-state/01-introduction]
- Form libraries are rarely needed; plain controlled inputs cover most forms.
  [src: joy-of-react/02-state/04-forms]
- State identity is by reference for objects and arrays, so "changed" means "a
  new object". That is why state updates must be immutable.
  [src: joy-of-react/02-state/06-complex-state] [src: video:707851431@3:17]

## Rules of thumb

### Events

1. Attach handlers with JSX props (`onClick`, `onChange`, `onSubmit`) rather
   than `addEventListener` plus `querySelector`. Why: React removes listeners
   for you, controls how they are registered, and you stay inside its DOM
   abstraction instead of competing with it. Reserve `addEventListener` for
   window-level events.
   [src: joy-of-react/02-state/02-event-handlers]
2. Give the prop a function *reference*: `onClick={doIt}`, never
   `onClick={doIt()}`. Why: the parentheses run the function during render, so
   the "click" logic fires immediately and again on every re-render.
   [src: joy-of-react/02-state/02-event-handlers#passing-a-function-reference] [src: video:777688471@0:00]
3. When the handler needs an argument, wrap the call in an arrow function:
   `onClick={() => setTheme('dark')}`. Do not worry about the cost of creating
   a new function per render, and do not reach for `.bind`. Why: the prop must
   receive a function value; creating one is negligible and `.bind` is
   unconventional with no benefit.
   [src: joy-of-react/02-state/02.01-args] [src: video:777688431@1:15]
4. Move handlers with more than one statement into a named `handleX` function
   declared above the JSX, and do not pass a handler that expects an argument
   straight to a prop. Why: markup stays readable, and React calls the handler
   with its own synthetic event object, so an omitted argument is not
   `undefined` but an event; code that "works by accident" is surprising to
   the next reader.
   [src: joy-of-react/02-state/02.02-event-exercises#click-the-ball-v2] [src: video:777688471@1:16]

### State and the render loop

5. Inside an event handler, compute `const nextX = ...`, pass it to the setter,
   and use `nextX` for anything that must see the new value (alerts, logs,
   follow-up calls). Do not read the state variable right after calling the
   setter. Why: the setter schedules a change for the next render; the
   variable in scope is a snapshot and still holds the old value.
   [src: joy-of-react/02-state/03.03-async-updates] [src: joy-of-react/02-state/03.04-use-state-exercises#bastions-and-basilisks-bug] [src: video:706192953@3:18]
6. Use `useState` for any value that changes over time and shows up in the UI;
   never mutate a `let` variable and expect the screen to follow. Why:
   JavaScript cannot observe variable assignment, and the function body
   re-runs on each render and resets the variable anyway.
   [src: joy-of-react/02-state/03.05-why-the-dance] [src: video:711316485@1:14]
7. Group related `set` calls in one handler and expect a single re-render.
   Why: batching avoids repeated work and, more importantly, avoids rendering
   half-updated, inconsistent UI between the calls.
   [src: joy-of-react/02-state/03.03-async-updates#why-does-it-work-this-way] [src: video:859848232@2:37]
8. Choose initial values deliberately: pass a function (`useState(() => ...)`)
   when computing the start value is expensive, e.g. reading `localStorage`;
   keep the start value in one named constant or default prop and reuse it for
   "reset". Why: React runs the initializer only on the first render, whereas
   a plain expression is re-evaluated on every render; a shared constant keeps
   reset and initial state in sync.
   [src: joy-of-react/02-state/03-use-state#initial-value] [src: video:706228713@1:15]
9. To keep data alive across hide/show, store it above the conditionally
   rendered component, or keep the data and change what is visible (for
   example store all five colors and track only `numOfVisibleColors`).
   Why: unmounting destroys the instance and its state, and tracking
   "deleted" items separately gets complicated quickly.
   [src: joy-of-react/02-state/09-component-instances] [src: video:727449175@4:55] [src: video:708736128@1:04]

### Forms and data binding

10. Bind a field with both props: `value={state}` and
    `onChange={e => setState(e.target.value)}`. Start text state at `''`, never
    `undefined`, and start select/color state at a valid option. Why: `value`
    alone makes the field read-only, `onChange` alone ignores state-driven
    changes and initial values, and an `undefined` start flips the field from
    uncontrolled to controlled with a warning.
    [src: joy-of-react/02-state/04.01-data-binding] [src: joy-of-react/02-state/04.01-data-binding#controlled-vs-uncontrolled-inputs] [src: video:722642382@5:58] [src: video:722642382@7:15]
11. Wrap fields in a `<form>`, handle `onSubmit`, and call
    `event.preventDefault()`; do not put the search logic on a button's
    `onClick` plus an Enter-key listener. Buttons that must not submit (step
    navigation, reset) get `type="button"`. Why: the browser already submits on
    click and on Enter and offers `required`/`minLength` validation; without
    `preventDefault` a default submission reloads the page; a bare `<button>`
    inside a form is a submit button.
    [src: joy-of-react/02-state/04.02-on-click-parable#use-a-form] [src: joy-of-react/02-state/04.02-on-click-parable#default-form-behavior] [src: video:777877591@1:15] [src: video:891487924@23:08]
12. Wire every control with the same pattern, choosing the bound prop by
    type. Text, textarea, select, range, color: `value` + `onChange` (for
    `<select>` put `value` on the select, not `selected` on options).
    Checkbox and radio: `checked` + `onChange`. A radio group also needs a
    shared `name`, a distinct `value` per radio, and `id`/`htmlFor` for the
    label; do not leave out `value`. Why: React normalises the odd native
    shapes, and a missing `name`, `id` or `value` breaks grouping, label
    clicks or non-React fallback.
    [src: joy-of-react/02-state/04.03-other-form-controls] [src: joy-of-react/02-state/11-bonus-cheatsheet#radio-buttons] [src: joy-of-react/02-state/04.04-exercises#generative-art]
13. For a checkbox group, hold one object keyed by option
    (`{ anchovies: false, ... }`), flip a key on change by copying with spread,
    and map over the option list. When mapping options in a radio group,
    name the parameter `option`, not the same name as your state variable.
    Why: one value cannot represent several ticks; shadowing the state name
    silently compares an option with itself.
    [src: joy-of-react/02-state/11-bonus-cheatsheet#multiple-checkbox-example] [src: joy-of-react/02-state/11-bonus-cheatsheet#iterative-controlled-example]
14. Convert slider and number values with `Number(event.target.value)` before
    storing them. Why: every DOM input value is a string, including
    `type="number"`; coercion back to a string for `value` is automatic.
    [src: joy-of-react/02-state/11-bonus-cheatsheet#specialty-inputs]
15. Generate `<option>` lists from a single source of truth (for an object use
    `Object.entries` and destructure `[id, label]`); use the id as `value` and
    key, look the label up from the id when displaying. Add a blank first
    option with `value=""` plus `required` so "nothing chosen" is invalid
    rather than defaulting to the first country. Why: hand-typed options drift
    from the state's initial value; an empty value fails native validation.
    [src: joy-of-react/02-state/11-bonus-cheatsheet#select] [src: video:707543409@1:16] [src: video:707543409@6:22]
16. In reusable components, create ids with `React.useId()` and derive input
    ids and radio `name`s from it. Why: hard-coded ids collide across
    instances, so labels toggle the wrong field and separate radio groups share
    one selection.
    [src: video:891639947@1:53] [src: video:891487924@19:11]
17. Do not disable a submit/step button as the only validation signal. Keep it
    clickable, guard at the top of the handler with an early return, and tell
    the user why nothing happened (error state rendered as UI; `window.alert`
    is a placeholder). Why: a greyed-out button gives no reason and is an
    accessibility problem; early returns keep the main path unindented.
    [src: joy-of-react/02-state/05-props-vs-state] [src: video:708736594@6:20] [src: video:708736594@7:36] [src: joy-of-react/02-state/06.02-state-exercises]
18. For multi-step forms, keep the current step as a numeric state, render
    only that step, make the whole thing a `<form>`, block moving forward until
    the earlier steps are valid, and keep per-step data in the parent. Why:
    `required` only guards inputs that are mounted, so jumping ahead through a
    step list otherwise skips validation.
    [src: joy-of-react/bonus-job-hunting-kit/05.07-multi-step-signup#my-attempt] [src: video:891487924@0:55] [src: video:891487924@31:27]

### Props, immutability

19. Treat props as the only pipe for state to reach children, and pass either
    a static value or a state variable; pass the state *setter or a handler*
    when the child must change it. Why: state is not global, and a child
    cannot reach into a parent.
    [src: joy-of-react/02-state/05-props-vs-state#state] [src: video:722264383@2:19]
20. Never mutate arrays or objects held in state, not even "mutate then copy".
    Clone first (`[...colors]` or `{ ...obj }`), change the clone, then set it.
    Don't skip immutability for speed; copying small arrays costs microseconds
    (measure if unsure). Why: React detects change by reference, mutation of
    state objects can leave parts of the UI stale or scramble the DOM, and the
    bugs are hard to trace.
    [src: joy-of-react/02-state/06.01-mutation-bugs#never-mutate-react-state-even-when-it-seems-to-work] [src: joy-of-react/02-state/06.01-mutation-bugs#but-isnt-this-inefficient] [src: video:707851431@5:53] [src: video:707851431@7:09]

### Lifting state

21. When two components need the same state, move it to their *closest common
    ancestor*, not to the app root, and pass the value and a way to change it
    down. Why: state can only travel parent-to-child, and a higher owner
    re-renders more components than necessary. The component that owns the
    state re-renders when it changes, even if a child called the setter.
    [src: joy-of-react/02-state/08-lifting-state-up] [src: video:710384430@3:38] [src: video:710384430@6:14] [src: video:710384430@7:30]
22. Keep state as low as it can be: temporary input text stays in the form
    component and only the finalised item goes up, as `handleAddItem(label)`,
    rather than handing the form the raw `setItems`. Clear the controlled input
    afterwards with `setLabel('')`. Why: nothing else needs the half-typed
    value, and a purpose-named handler narrows what the child can do (the
    course defers the full argument to its principle-of-least-privilege
    lesson).
    [src: joy-of-react/02-state/08.01-lift-exercises#why-not-pass-the-setter-function-directly] [src: video:710473421@7:17] [src: video:710473421@6:01]
23. Key list items by a stable unique id stored on the item, not the array
    index, whenever items can be reordered or deleted. Why: index keys attach
    to positions, so the wrong rows are reused after a change.
    [src: video:710473421@0:55] [src: video:710473421@3:27]

### Global state

24. Pick the state tool by app type: few globals (blogs, marketing) use React
    alone with context; client-heavy editors may justify Redux; server-heavy
    CRUD apps need a data-fetching layer (SWR, react-query) because their
    problems are caching, revalidation, optimistic updates and pagination,
    which Redux does not solve. Why: matching the tool to the dominant
    challenge avoids boilerplate that buys nothing.
    [src: joy-of-react/02-state/10-global-state#the-right-tool-for-the-job] [src: joy-of-react/02-state/10-global-state#application-types]

## Patterns

```jsx
// Rules 5, 8: compute next value once, use it twice
function levelUp() {
  const nextStr = strength + 1;
  setStrength(nextStr);
  announce(nextStr);
}
```

```jsx
// Rules 10, 11: controlled field inside a form
const [term, setTerm] = React.useState('');
<form onSubmit={(e) => { e.preventDefault(); runSearch(term); }}>
  <input value={term} onChange={(e) => setTerm(e.target.value)} />
</form>
```

```jsx
// Rule 12: radio group
{OPTIONS.map((option) => (
  <input key={option} type="radio" name="size" value={option}
    checked={option === size}
    onChange={(e) => setSize(e.target.value)} />
))}
```

```jsx
// Rules 13, 20: toggle one key immutably
setToppings({ ...toppings, [name]: !toppings[name] });
```

```jsx
// Rules 17, 3: early return, wrapper arrow
function addColor() {
  if (colors.length >= 5) { setError('Max 5 colors'); return; }
  setColors([...colors, '#FF0000']);
}
<button onClick={addColor}>Add</button>
```

```jsx
// Rules 21, 22: owner holds state, child receives a handler
const [items, setItems] = React.useState([]);
function handleAddItem(label) {
  setItems([...items, { id: crypto.randomUUID(), label }]);
}
<AddItemForm handleAddItem={handleAddItem} />
```

## Gotchas

- Logging a state variable right after `setX` prints the old value; same cause
  as the stale alert in the level-up exercise.
  [src: joy-of-react/02-state/03.03-async-updates]
- A controlled input briefly accepts the typed character, then React snaps it
  back to the state value after the handler finishes; you never see it, but
  `event.target.value` is available inside `onChange`.
  [src: video:722642382@4:43]
- `setX(Math.random())` style demos show decimals in an input; for a 1 to 100
  value use `Math.floor(Math.random() * 100) + 1`.
  [src: joy-of-react/02-state/03.04-use-state-exercises#counter-20]
- Events are React's synthetic objects; `event.nativeEvent` is the DOM event.
  Event pooling and `persist()` references are obsolete.
  [src: joy-of-react/02-state/04.01-data-binding]
- Native `<input type="color">` quality varies by browser (Safari weak at the
  time of recording); test before relying on it.
  [src: video:707851431@1:15]
- Replacing `onChange` on checkboxes with `onMouseDown` (drag-to-select) breaks
  keyboard users unless you add `onKeyDown`; end the drag with a window-level
  mouseup listener in an effect, because `onMouseUp` on the item misses
  releases outside it. The author warns against changing default input
  behaviour in real apps without heavy testing.
  [src: joy-of-react/bonus-job-hunting-kit/05.09-multi-checkbox-select#my-attempt] [src: video:891639947@16:09] [src: video:891639947@18:45]
- Lifting every state to the top is "possible" but wastes renders on components
  that do not care. [src: video:710384430@7:30]
- React 19 form Actions skip controlled inputs, but you still need controlled
  state whenever the UI shows the value before submit.
  [src: joy-of-react/02-state/04.01-data-binding#controlled-vs-uncontrolled-inputs]

## Exercises worth redoing

- Click the ball v1/v2 (handler reference vs wrapper arrow): `joy-of-react/02-state/02.02-event-exercises#click-the-ball-v2`.
- Bastions and Basilisks (stale snapshot): `joy-of-react/02-state/03.04-use-state-exercises#bastions-and-basilisks-bug`; Counter 2.0: `#counter-20`.
- Country picker, 2FA form, generative art (all control types): `joy-of-react/02-state/04.04-exercises`.
- Gradient generator and its stretch goal (immutable arrays, visible-count trick): `joy-of-react/02-state/06.02-state-exercises#gradient-generator`, `#stretch-goal`.
- Toonie clicker, shopping list (lifting state): `joy-of-react/02-state/08.01-lift-exercises`.
- Job-hunting kit: multi-step signup and multi-checkbox select (`joy-of-react/bonus-job-hunting-kit/05.07-multi-step-signup`, `05.09-multi-checkbox-select`).

## Sources

kb/courses/joy-of-react/02-state/ lessons 01 to 11 (07 key-generation and
07.01 key-gotchas belong to the lists topic); kb/courses/joy-of-react/bonus-job-hunting-kit/05.07 and 05.09;
videos listed in the front matter (707367523, the generative-art solution, has
no captions; its content is covered by the lesson's own bullet summary).
