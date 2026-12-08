---
topic: javascript-primer
title: "Modern JavaScript for React: expressions, arrow functions, destructuring, modules, array methods, truthiness, logical operators, mutation, rest/spread, timers, async/await, fetch and HTTP"
courses: [joy-of-react]
lessons:
  - joy-of-react/10-javascript-primer/00-introduction
  - joy-of-react/10-javascript-primer/01-dom-operations
  - joy-of-react/10-javascript-primer/02-statements-vs-expressions
  - joy-of-react/10-javascript-primer/03-string-interpolation
  - joy-of-react/10-javascript-primer/04-arrow-functions
  - joy-of-react/10-javascript-primer/05-object-destructuring
  - joy-of-react/10-javascript-primer/05-property-value-shorthand
  - joy-of-react/10-javascript-primer/06-array-destructuring
  - joy-of-react/10-javascript-primer/07-javascript-modules
  - joy-of-react/10-javascript-primer/08-array-iteration-methods
  - joy-of-react/10-javascript-primer/08.01-performance
  - joy-of-react/10-javascript-primer/09-truthy-falsy
  - joy-of-react/10-javascript-primer/10-logical-operators
  - joy-of-react/10-javascript-primer/11-assignment-vs-mutation
  - joy-of-react/10-javascript-primer/12-rest-spread
  - joy-of-react/10-javascript-primer/13-intervals-and-timeouts
  - joy-of-react/10-javascript-primer/14-global-events
  - joy-of-react/10-javascript-primer/15-async-await
  - joy-of-react/10-javascript-primer/16-http-methods
  - joy-of-react/10-javascript-primer/17-fetch
  - joy-of-react/10-javascript-primer/18-http-status-codes
videos: []
related: [react-fundamentals-jsx-and-components, react-state-events-and-forms, react-hooks-effects-and-data-fetching]
skill: jwc-react-patterns
status: draft
---

# Modern JavaScript for React

The primer is a reference module, meant to be dipped into when React code
shows unfamiliar syntax, not read front to back.
[src: joy-of-react/10-javascript-primer/00-introduction#how-to-use-this-module]

## Mental model

- React leans on plain modern JavaScript far more than other frameworks do;
  things like `{...props}` or `{ icon: Icon }` are language features, not
  React magic. [src: joy-of-react/10-javascript-primer/00-introduction]
- **Expressions produce a value; statements are instructions with
  "expression slots".** JSX braces, function arguments, the right side of
  `=`, an arrow's short-form body and `${}` in a template string are all
  expression slots, so only expressions fit there.
  [src: joy-of-react/10-javascript-primer/02-statements-vs-expressions#statements]
  [src: joy-of-react/10-javascript-primer/03-string-interpolation]
- A short-form arrow function (`n => n + 1`) is "one expression, returned
  automatically"; adding braces switches to a block of statements where
  `return` is manual. [src: joy-of-react/10-javascript-primer/04-arrow-functions#short-form-vs-long-form]
- **Variable names are labels pointing at data.** `const` blocks
  re-pointing the label, never editing the data; objects and arrays can be
  mutated through a `const`, while primitives (numbers, strings, booleans)
  cannot be mutated at all. [src: joy-of-react/10-javascript-primer/11-assignment-vs-mutation#reassigning-our-labels]
  [src: joy-of-react/10-javascript-primer/11-assignment-vs-mutation#primitive-data-types]
- **`&&` and `||` are control-flow operators, not boolean operators.** They
  resolve to one of their operands: `&&` stops at the first falsy operand
  (or the last one), `||` stops at the first truthy one, and anything after
  the stopping point is never evaluated. [src: joy-of-react/10-javascript-primer/10-logical-operators]
- Every value is truthy or falsy. The falsy set is short: `false`, `null`,
  `undefined`, `''`, `0` (and `-0`), `NaN`. Empty arrays and objects are
  truthy. [src: joy-of-react/10-javascript-primer/09-truthy-falsy]
- JSX has no iteration syntax of its own, so lists come from the array
  method family (`forEach`, `filter`, `map`, `find`, `every`, `reduce`),
  all of which share the same callback-plus-optional-index shape.
  [src: joy-of-react/10-javascript-primer/08-array-iteration-methods#a-common-format]
- Modules isolate files by default; `import`/`export` are the only bridges.
  A file has any number of named exports and at most one default export,
  which is why default imports can be renamed freely and named ones cannot.
  [src: joy-of-react/10-javascript-primer/07-javascript-modules#default-exports]
- HTTP methods and status codes are conventions that the back-end author
  chooses; the one hard technical rule is that GET carries no body.
  [src: joy-of-react/10-javascript-primer/16-http-methods#technical-differences]
  [src: joy-of-react/10-javascript-primer/18-http-status-codes]

## Rules of thumb

### Expressions, functions and strings

1. In JSX braces (and any other expression slot) write only expressions.
   If you need an `if`, a loop or a variable declaration, do it in the
   component body before the `return`, or express it as a ternary, `&&` or
   `.map()`. Why: statements are instructions, not values, so they cause a
   syntax error where a value is expected.
   [src: joy-of-react/10-javascript-primer/02-statements-vs-expressions#expressions]
2. When you cannot tell whether a snippet is an expression, try it inside
   `console.log(...)`. Why: function arguments must be expressions, so if it
   runs it is an expression, and the console shows what it evaluates to.
   [src: joy-of-react/10-javascript-primer/02-statements-vs-expressions#a-handy-trick]
3. Use short-form arrows for one-liner callbacks (`items.map(x => x.id)`)
   and long-form with an explicit `return` when the body needs statements.
   Never write `return` after a short-form arrow. Why: the short form only
   accepts an expression, and `return` is a statement.
   [src: joy-of-react/10-javascript-primer/04-arrow-functions#short-form-vs-long-form]
4. To return an object literal implicitly, wrap it in parentheses:
   `() => ({ hi: 5 })`. Parentheses are also the way to push a long
   short-form body onto its own line. Why: after `=>` a bare `{` is parsed
   as a block, but a parenthesised `{}` can only be an expression.
   [src: joy-of-react/10-javascript-primer/04-arrow-functions#implicitly-returning-objects]
5. Build dynamic strings with backtick template literals and `${expr}`
   rather than `+` concatenation. Why: concatenation is clunky and easy to
   get wrong (a missing space); the segment accepts any expression, e.g.
   `${age + 1}`. [src: joy-of-react/10-javascript-primer/03-string-interpolation]

### Objects, destructuring and spread

6. Destructure component props (and any options object) in the parameter
   list: `function Card({ title, footer })`. When a function would take
   several positional arguments, take one options object instead.
   Why: destructured names document what is expected, and an object call
   site (`track({ userId, version })`) labels every value, emulating the
   named arguments JavaScript lacks.
   [src: joy-of-react/10-javascript-primer/05-object-destructuring#destructuring-function-parameters]
7. Rename while destructuring with a colon (`{ name: userName }`) to avoid
   a clash with an existing variable, and use the same trick to turn a
   lowercase prop into a capitalised component name (`{ icon: Icon }`).
   Why: JSX only treats capitalised names as components, and a `const` that
   redeclares an existing name throws.
   [src: joy-of-react/10-javascript-primer/05-object-destructuring#renaming-function-parameters]
   [src: joy-of-react/10-javascript-primer/05-object-destructuring#renaming-extracted-values]
8. Give destructured parameters defaults with `=`; if *every* property has a
   default and the argument may be omitted, also default the parameter
   itself: `function f({ a = 1, b = 2 } = {})`. Why: with no argument the
   destructuring source is `undefined` and throws a TypeError.
   [src: joy-of-react/10-javascript-primer/05-object-destructuring#default-parameter-values]
9. Use property-value shorthand (`{ name, age }`) when the key and variable
   share a name. Why: it is identical to `{ name: name }` and removes
   repetition; recognising it also stops `{ count }` in object literals
   from looking like magic. [src: joy-of-react/10-javascript-primer/05-property-value-shorthand]
10. Use array destructuring for tidy unpacking (`const [first, second] =
    list`), but fall back to `list[4]` when you would need several comma
    gaps. Why: the gap syntax (`[, , , , fifth]`) gets hard to read faster
    than it saves keystrokes. [src: joy-of-react/10-javascript-primer/06-array-destructuring]
11. When merging with spread, put defaults first and overrides last:
    `{ ...defaults, ...overrides }`. Why: spread is applied in sequence and
    later keys win, so reversing the order silently lets the defaults
    clobber the caller's values.
    [src: joy-of-react/10-javascript-primer/12-rest-spread#conflicts]
12. Use `[...arr]` / `{ ...obj }` to make a shallow copy (new identity,
    same contents) and to build extended versions without editing the
    original. Why: the copy is a different array/object, which is what you
    want whenever you must not touch the source.
    [src: joy-of-react/10-javascript-primer/12-rest-spread#spread-syntax]
    [src: joy-of-react/10-javascript-primer/12-rest-spread#usage-with-objects]

### Modules

13. Pick one export convention and keep it: the course default is that a
    file's single obvious main thing (a component) is the default export,
    while helpers and constants are named exports. Why: default imports
    take any local name and need no braces, so the "main" export is cheap
    to consume, and either style is otherwise valid.
    [src: joy-of-react/10-javascript-primer/07-javascript-modules#when-to-use-which]
14. Resolve identical imported names with `as` (`import { Wrapper as
    HeaderWrapper } from './Header'`). Why: named exports are only unique
    per file, so two modules may export the same name.
    [src: joy-of-react/10-javascript-primer/07-javascript-modules#renaming-imports]

### Arrays and iteration

15. Render lists with `.map()` and filter first when items must be skipped
    (`list.filter(...).map(...)`). Why: `map` always returns an array of
    the same length, so returning nothing for an item yields `undefined`
    entries rather than skipping it, and `forEach` returns nothing usable.
    [src: joy-of-react/10-javascript-primer/08-array-iteration-methods#map]
16. Do not replace `map`/`filter`/`forEach` with `for` loops for speed.
    Why: front-end lists are tens to thousands of items, where both
    approaches finish in under a millisecond; the benchmarks that favour
    loops use millions of items. Spend optimisation effort on animations,
    asset size, lazy loading and virtualization instead.
    [src: joy-of-react/10-javascript-primer/08.01-performance]

### Truthiness, logic and mutation

17. Use `a || b || fallback` for fallback chains and `cond && doThing()` as
    a guard, but remember the result is an operand, not a boolean. Convert
    explicitly with `Boolean(x)` (clearer) or `!!x` when a real boolean is
    needed. Why: `&&` can hand back `''` or `0` and `||` hands back the last
    operand even if falsy.
    [src: joy-of-react/10-javascript-primer/10-logical-operators#the-or-operator]
    [src: joy-of-react/10-javascript-primer/09-truthy-falsy#converting-to-boolean]
18. Do not treat `const` as immutability. Reassignment is blocked,
    mutation (`push`, `obj.key = ...`) is not; use `Object.freeze` only when
    you need a hard guarantee, and remember it is shallow. Why: `const`
    pins the label, not the data behind it.
    [src: joy-of-react/10-javascript-primer/11-assignment-vs-mutation#reassigning-our-labels]
19. Use `let` only for names you intend to re-point and `const` otherwise.
    Why: `const` tells readers (and the engine) that the label never moves,
    while still allowing in-place edits you may choose to avoid.
    [src: joy-of-react/10-javascript-primer/11-assignment-vs-mutation#reassigning-our-labels]

### Timers, events and the DOM

20. Write interval and timeout durations as arithmetic (`3 * 60 * 1000`)
    rather than a magic number (`180000`). Why: the unit is readable at a
    glance. [src: joy-of-react/10-javascript-primer/13-intervals-and-timeouts]
21. Always keep the id returned by `setInterval`/`setTimeout` and call
    `clearInterval`/`clearTimeout` when the work is no longer needed.
    Why: an interval runs until the tab closes, and several can be running,
    so the id is the only way to say which one to stop.
    [src: joy-of-react/10-javascript-primer/13-intervals-and-timeouts#cancelling-intervals]
22. Use JSX props (`onSubmit`, `onClick`) for events on elements React
    renders and `window.addEventListener` only for global events (scroll,
    resize, keydown, mousemove). Pair every listener with
    `removeEventListener` using a *named* function reference. Why: removal
    requires the same function object, which an inline arrow cannot supply.
    [src: joy-of-react/10-javascript-primer/14-global-events#de-registering-event-listeners]
23. Do not reach for hand-written DOM calls (`querySelector`,
    `createElement`, `appendChild`) in React components. Why: React does
    those operations for you, and heavy manual DOM manipulation tends to
    become spaghetti; know them only to understand what React does
    underneath. [src: joy-of-react/10-javascript-primer/01-dom-operations#letting-react-do-it-for-us]

### Async, fetch and HTTP

24. Write asynchronous code with `async`/`await` inside `try`/`catch`
    instead of `.then()` chains. Why: `try/catch` cannot catch a rejection
    from a promise that is not awaited, and the sequential style reads in
    execution order.
    [src: joy-of-react/10-javascript-primer/15-async-await#basic-idea]
25. When calling `fetch`, `await` twice (`await fetch(...)`, then `await
    response.json()`), pass non-GET methods and headers in the second
    argument, put GET data in the query string and POST/PUT/PATCH data in
    `body: JSON.stringify(...)`. Why: `json()` is itself a promise because
    the body can stream, and the network only carries strings.
    [src: joy-of-react/10-javascript-primer/17-fetch#retrieving-data]
    [src: joy-of-react/10-javascript-primer/17-fetch#query-and-body-params]
26. Pick HTTP methods by convention and by what the API documents: GET to
    read, POST to create, PUT/PATCH to modify (PATCH sends only changed
    fields), DELETE to delete. Why: methods mostly let one route serve
    several operations; GET cannot have a body, so its inputs go in the URL.
    [src: joy-of-react/10-javascript-primer/16-http-methods#conventions]
    [src: joy-of-react/10-javascript-primer/16-http-methods#technical-differences]
27. Branch on the five status-code families (2xx ok, 3xx redirect, 4xx
    client mistake, 5xx server fault) instead of memorising individual
    codes, and do not assume the server uses them precisely. Why: status
    codes are chosen by each back-end developer and some servers return 200
    for everything. [src: joy-of-react/10-javascript-primer/18-http-status-codes]

## Patterns

Rule 3/4: one-liner, then an object-returning arrow.

```js
const ids = users.map(user => user.id);
const toPoint = (x, y) => ({ x, y });
```

Rule 6/8: options-object function whose arguments are all optional.

```jsx
function Avatar({ src, size = 48, rounded = true } = {}) {
  return <img src={src} width={size} className={rounded ? 'round' : ''} />;
}
```

Rule 7: capitalise a prop so JSX can render it as a component.

```jsx
function IconButton({ icon: Icon, children }) {
  return <button><Icon />{children}</button>;
}
```

Rule 11: defaults first, caller overrides last.

```js
const settings = { ...DEFAULTS, ...userSettings, id: nextId };
```

Rule 15: skip items by filtering before mapping.

```jsx
{users.filter(u => u.name).map(u => <li key={u.id}>{u.name}</li>)}
```

Rule 17: fallback chain and explicit boolean.

```js
const src = user.avatar || team.avatar || '/img/default.png';
const hasItems = Boolean(items.length);
```

Rule 20/21/22: timers and a removable listener.

```js
const id = window.setInterval(poll, 10 * 1000);
function onScroll() { /* ... */ }
window.addEventListener('scroll', onScroll);
// cleanup: window.clearInterval(id); window.removeEventListener('scroll', onScroll);
```

Rule 24/25: awaiting a POST.

```js
async function login(username, password) {
  const res = await fetch('/api/login', { method: 'POST', body: JSON.stringify({ username, password }) });
  return await res.json();
}
```

## Gotchas

- `const x = () => { a: 1 };` is a block with a label, not an object: it
  fails to parse, and the fix is `({ a: 1 })`.
  [src: joy-of-react/10-javascript-primer/04-arrow-functions#implicitly-returning-objects]
- `myAge < 50 && myAge` evaluates to `35`, not `true`; a chain of `&&`
  resolves to the first falsy operand, which may be `''` or `0`, and the
  right-hand function is never called when the chain stops early. In JSX
  this is the "stray 0" bug: `count && <List />` renders `0`, so make the
  left side a real boolean (`count > 0 &&`).
  [src: joy-of-react/10-javascript-primer/10-logical-operators#quiz]
  [src: joy-of-react/01-fundamentals/07.02-and-and#common-gotcha-the-number-zero]
- `[]` and `{}` are truthy, so `if (list)` is true for an empty list; check
  `.length` instead. [src: joy-of-react/10-javascript-primer/09-truthy-falsy]
- `forEach` returns `undefined`, so `const out = arr.forEach(...)` is
  always `undefined`. [src: joy-of-react/10-javascript-primer/08-array-iteration-methods#map]
- `export default const x = 1` is a syntax error (default exports are an
  expression), a file can have only one default export, and
  `import { thing }` does not import a default export.
  [src: joy-of-react/10-javascript-primer/07-javascript-modules#default-exports]
- `rest` parameters must be last and there can be only one.
  [src: joy-of-react/10-javascript-primer/12-rest-spread#rest-parameters]
- A `createElement` node is invisible until appended inside `<body>`.
  [src: joy-of-react/10-javascript-primer/01-dom-operations#creating-and-appending-nodes]
- `clearTimeout` after the timeout has fired does nothing.
  [src: joy-of-react/10-javascript-primer/13-intervals-and-timeouts#timeouts]
- Passing an inline arrow to `addEventListener` leaves nothing to hand to
  `removeEventListener`.
  [src: joy-of-react/10-javascript-primer/14-global-events#de-registering-event-listeners]
- Automatic semicolon insertion is not foolproof; a missing semicolon can
  occasionally change meaning. [src: joy-of-react/10-javascript-primer/02-statements-vs-expressions#expressions-as-statements]

## Exercises worth redoing

The primer has no exercises. The one self-test is the `&&` quiz in
[src: joy-of-react/10-javascript-primer/10-logical-operators#quiz]; the
"console.log it" test in
[src: joy-of-react/10-javascript-primer/02-statements-vs-expressions#a-handy-trick]
is a good drill to run on unfamiliar snippets.

## Sources

All under `kb/courses/joy-of-react/10-javascript-primer/`: 00-introduction,
01-dom-operations, 02-statements-vs-expressions, 03-string-interpolation,
04-arrow-functions, 05-object-destructuring, 05-property-value-shorthand,
06-array-destructuring, 07-javascript-modules, 08-array-iteration-methods,
08.01-performance, 09-truthy-falsy, 10-logical-operators,
11-assignment-vs-mutation, 12-rest-spread, 13-intervals-and-timeouts,
14-global-events, 15-async-await, 16-http-methods, 17-fetch,
18-http-status-codes. No videos.
