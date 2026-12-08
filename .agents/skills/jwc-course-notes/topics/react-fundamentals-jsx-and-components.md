---
topic: react-fundamentals-jsx-and-components
title: "React fundamentals: JSX, expression slots, components, props, children, fragments, app structure"
courses: [joy-of-react, css-for-js]
lessons:
  - joy-of-react/01-fundamentals/00-magic-of-react
  - joy-of-react/01-fundamentals/01-about-react-19
  - joy-of-react/01-fundamentals/01-hello-react
  - joy-of-react/01-fundamentals/01.01-byor
  - joy-of-react/01-fundamentals/02-jsx
  - joy-of-react/01-fundamentals/02.01-expression-slots
  - joy-of-react/01-fundamentals/02.02-differences-from-HTML
  - joy-of-react/01-fundamentals/02.03-fix-the-converter
  - joy-of-react/01-fundamentals/02.04-whitespace
  - joy-of-react/01-fundamentals/02.05-jsx-exercises
  - joy-of-react/01-fundamentals/02.06-jsx-vs-template
  - joy-of-react/01-fundamentals/03-components
  - joy-of-react/01-fundamentals/03.01-thinking-in-components
  - joy-of-react/01-fundamentals/03.02-basic-syntax
  - joy-of-react/01-fundamentals/03.03-props
  - joy-of-react/01-fundamentals/03.04-children
  - joy-of-react/01-fundamentals/03.05-component-exercises
  - joy-of-react/01-fundamentals/04-app-structure
  - joy-of-react/01-fundamentals/05-fragments
  - css-for-js/bonus/02-intro-to-react
videos: [802073094, 717975636, 712407825, 713337190, 854751946, 854809238, 714753105, 710992641, 710985469, 714767163, 520705247]
related: [react-lists-keys-and-conditional-rendering, react-state-events-and-forms, javascript-primer]
skill: jwc-react-patterns
status: draft
---

# React fundamentals: JSX, expression slots, components, props, children, fragments, app structure

## Mental model

- React's value proposition: you describe what the UI should look like for
  the current data, and React makes the DOM match. You stop hand-syncing JS
  state with several UI locations. [src: joy-of-react/01-fundamentals/00-magic-of-react]
- A React element is a plain JS object (`type`, `props` including
  `children`, plus `key`/`ref` and internal fields) that *describes* a
  node. `root.render(element)` is the machine that turns descriptions into
  real DOM nodes using ordinary `createElement`/`setAttribute`/`appendChild`
  calls. [src: joy-of-react/01-fundamentals/01-hello-react#2-create-a-react-element]
  [src: joy-of-react/01-fundamentals/01-hello-react#3-render-the-application]
  [src: video:717975636@3:30] [src: video:717975636@4:47]
- `react` is platform-agnostic; a renderer (`react-dom` for web,
  `react-native`, `react-three-fiber`) supplies the primitives and the
  `createRoot`/`render` bridge. [src: joy-of-react/01-fundamentals/01-hello-react#1-import-dependencies]
- JSX is not HTML and not a template language. It is compiled (Babel or
  similar, in a build step) into `React.createElement` / `_jsx` calls;
  everything inside `{}` is copied over *unevaluated* and runs later in the
  browser. [src: joy-of-react/01-fundamentals/02-jsx#compiling-jsx-into-javascript]
  [src: joy-of-react/01-fundamentals/02.01-expression-slots#attribute-expression-slots]
  [src: joy-of-react/01-fundamentals/02.06-jsx-vs-template#comparing-jsx-to-template-languages]
- Because JSX is just JavaScript underneath, every JavaScript rule still
  applies: slots hold expressions only, and a function returns exactly one
  expression. [src: video:712407825@2:34] [src: video:714767163@1:03]
- A component is a bundle of markup, styles and logic that owns one part of
  the UI. It replaces partials (HTML), classes (CSS) and functions (JS) as
  the unit of reuse. [src: joy-of-react/01-fundamentals/03-components#mechanisms-of-reuse]
  [src: video:520705247@7:42]
- A component is a function that React calls with a `props` object and whose
  return value it puts in the DOM; `<Foo name="x" />` compiles to
  `createElement(Foo, { name: 'x' })` with the *function* as the type.
  [src: video:714753105@3:00] [src: video:714753105@4:18]
  [src: joy-of-react/01-fundamentals/03.02-basic-syntax#the-big-component-rule]
- A typical app has one entry file that calls `createRoot(...).render(<App />)`
  once, plus an `App` component as home base, split into ES-module files.
  [src: joy-of-react/01-fundamentals/04-app-structure]
- React 19 (Dec 2024) is mostly an incremental release; Server Components
  stabilised and Actions were added, but the course material stays
  relevant. [src: joy-of-react/01-fundamentals/01-about-react-19]

## Rules of thumb

### JSX syntax

1. Put dynamic values in `{}` slots, both as children and as attribute
   values (`id={uniqueId}`, `src={user.avatarSrc}`); never paste literal
   data that you would not know at build time. Why: in real apps the data
   comes from a fetch, so hard-coded copies silently go stale.
   [src: joy-of-react/01-fundamentals/02.01-expression-slots#attribute-expression-slots]
   [src: video:854809238@0:50]
2. Only put JavaScript *expressions* in a slot (calls, ternaries, `&&`,
   template literals); move `if`/`for` statements above the `return` or into
   a helper. Why: the slot content is pasted into a function-call argument
   list, where statements are a syntax error.
   [src: joy-of-react/01-fundamentals/02.01-expression-slots] [src: video:712407825@2:34]
3. Comment inside JSX with `{/* ... */}`, never `//`. Why: a line comment
   swallows the closing `}` of the slot.
   [src: joy-of-react/01-fundamentals/02.01-expression-slots#comments-in-jsx]
4. When a slot expression gets long (a template literal for an href, a
   multi-step computation), assign it to a variable above the JSX and
   reference the variable. Why: too much syntax inside the markup hurts
   readability and the result is identical (the course frames it as taste).
   [src: video:854809238@3:12]
5. Write `className` and `htmlFor`, even though plain `class`/`for` appear to
   work on native tags. Why: they are JS reserved words and break as soon as
   you hit a custom component, where you cannot name a variable `class`.
   [src: joy-of-react/01-fundamentals/02.02-differences-from-HTML#reserved-words]
   [src: video:854751946@2:32]
6. Close every tag; void elements (`img`, `input`, `br`) need `/>`. Why: JSX
   has no HTML-style implicit closing. [src: joy-of-react/01-fundamentals/02.02-differences-from-HTML#self-closing-tags]
7. camelCase multi-word attributes (`autoPlay`, `tabIndex`, `onClick`,
   `dateTime`, `strokeDasharray`) but keep `data-*` and `aria-*` hyphenated.
   Why: React warns on the first group and requires the dashes in the
   second; trust the console warning rather than memorising.
   [src: joy-of-react/01-fundamentals/02.02-differences-from-HTML#case-sensitive-attributes]
   [src: video:854751946@1:15] [src: video:854809238@4:05]
8. Give `style` an object with camelCase keys: `style={{ fontSize: '2rem' }}`
   (outer braces = slot, inner = object). Vendor prefixes capitalise the
   first letter (`WebkitFontSmoothing`). Why: JSX does not parse a CSS string.
   [src: joy-of-react/01-fundamentals/02.02-differences-from-HTML#inline-styles]
   [src: video:520705247@5:05]
9. In inline-style objects, bare numbers become `px` for most properties,
   but watch unitless ones: `lineHeight: 20` means 20x font size, `flex: 1`
   stays a ratio. Use strings with units when unsure. Why: React only
   appends `px` where the CSS property expects a length.
   [src: joy-of-react/01-fundamentals/02.02-differences-from-HTML#inline-styles]
10. Reserve inline styles for genuinely dynamic values (computed numbers,
    CSS-variable hand-offs), not as the primary styling method. Why: they
    are an escape hatch like `!important`; the course nevertheless
    endorses them for CSS variables. [src: joy-of-react/01-fundamentals/02.02-differences-from-HTML#inline-styles]
    [src: video:520705247@3:47]
11. Write boolean attributes explicitly (`required={true}`), not as a bare
    attribute. Why: bare `{ name }` in JS means `name: name`, so the bare
    form is ambiguous for people reading JSX with a JS lens.
    [src: joy-of-react/01-fundamentals/02.01-expression-slots#type-coercion]
12. Whenever a text node and a neighbouring slot or element must be
    separated by a visible space on a new line, add `{' '}` explicitly (or
    let Prettier add it). Why: JSX treats line-break whitespace as
    indentation and drops it; HTML would have rendered a space, but flexbox
    drops it too, so the JSX rule is consistent with modern layout.
    [src: joy-of-react/01-fundamentals/02.04-whitespace] [src: video:713337190@2:13]
    [src: video:854809238@4:05]
13. When porting HTML to JSX, let the compiler and console lead: paste the
    HTML, fix the first error (usually an unclosed tag), then clear console
    warnings one at a time and refresh to reset the console. Why: faster and
    more reliable than a manual word-by-word audit.
    [src: video:854751946@0:00] [src: joy-of-react/01-fundamentals/02.05-jsx-exercises#search-form]
14. Always provide `alt` on images, and reference it from data
    (`alt={message.author.avatarDescription}`). Why: the lint rule flags
    missing alt, and hard-coding the string defeats dynamic data.
    [src: video:854809238@0:00] [src: joy-of-react/01-fundamentals/02.05-jsx-exercises#critter]
15. Import `React` when writing JSX if you like the habit, but know it is not
    required for JSX itself under the modern transform (React 17+). Why: the
    compiler injects `react/jsx-runtime`; you still need the import for
    hooks and other APIs unless you import them by name.
    [src: joy-of-react/01-fundamentals/02-jsx#skipping-the-react-import]
16. `.js` files may contain JSX; use `.jsx` only if your team or tool (Vite)
    insists. Why: compilers assume any `.js` may contain JSX, except Vite.
    [src: joy-of-react/01-fundamentals/02-jsx#compiling-jsx-into-javascript]

### Components and props

17. Name components in PascalCase and render them like tags. Why: the
    compiler uses leading case to choose between a string type (`'h1'`) and a
    function reference (`FriendlyGreeting`), which also survives new HTML
    tags being added. [src: joy-of-react/01-fundamentals/03.02-basic-syntax#the-big-component-rule]
    [src: video:520705247@7:42]
18. Write components as plain functions (declaration or arrow, equivalent
    here); never class components in new code. Why: classes are legacy.
    [src: joy-of-react/01-fundamentals/03.02-basic-syntax]
19. Destructure props in the signature: `function Card({ name, job })`. Why:
    less typing and the full prop list is visible at the top.
    [src: video:714753105@2:05] [src: joy-of-react/01-fundamentals/03.03-props]
20. Give optional props a default in the destructuring
    (`{ size = '100px' }`), not `||` inside the body or `defaultProps`. Why:
    defaults live in one place, apply everywhere the prop is read, and
    `||` also overrides legitimate falsy values such as `0`. Reach for `??`
    only when a default cannot be expressed in the signature.
    [src: joy-of-react/01-fundamentals/03.03-props#default-values]
21. When you see repeated markup that differs only in a few values, extract
    a component and turn each varying value into a prop (copy one instance,
    find the dynamic bits, add props, then substitute). Why: callers read
    like a spec (`<ContactCard name=... job=... />`) and layout lives in one
    place. [src: video:710992641@0:00] [src: joy-of-react/01-fundamentals/03.05-component-exercises#building-a-crm]
22. Accept content between the open and close tags via `children`, not a
    `contents`/`text` prop. Why: it mirrors native elements
    (`<button>Cancel</button>`), and `children` is an ordinary prop with
    sugar, so `children` passed as an attribute also works (the tag body
    wins if both are present).
    [src: joy-of-react/01-fundamentals/03.04-children] [src: video:710985469@1:02]
    [src: css-for-js/bonus/02-intro-to-react#the-children-prop]
23. Design a component's props around meaning, not appearance, when a visual
    choice is really a semantic one: `status="cancel" | "confirm"` that
    maps to a colour is safer than `color="red"`. Why: a redesign changes
    one lookup, not every call site. Throw on unknown values so typos fail
    loudly. Simpler `color`/`borderColor` props are also valid when callers
    truly need control; collapse two props that must stay in sync into one
    (`themeColor`). [src: video:710985469@2:19] [src: video:710985469@3:38]
    [src: video:710985469@4:54] [src: joy-of-react/01-fundamentals/03.05-component-exercises#creating-a-button-component]
24. A component whose root is `<li>` (or any tag with parent constraints)
    is only valid inside a matching parent; accept that for purpose-built
    components, and defer arbitrary-tag polymorphism until needed. Why: the
    course defers "render as another tag" to a later module.
    [src: video:710992641@1:17]
25. Return multiple siblings with a Fragment (`<>...</>` or
    `<React.Fragment>`), not a wrapper `div`. Why: a function can return one
    expression; a stray div adds DOM noise and can break layout and
    validity (e.g. `div` inside a flex `ul` or between `ul` and `li`).
    [src: joy-of-react/01-fundamentals/05-fragments] [src: video:714767163@1:03]
    [src: joy-of-react/01-fundamentals/05-fragments#shorthand]

### Structure

26. Keep `index.js` for setup only: global CSS import, error logging,
    providers, and a single `createRoot(...).render(<App />)`. Why: it is
    the one place that talks to `react-dom`; app UI belongs in components.
    [src: joy-of-react/01-fundamentals/04-app-structure#index]
27. Treat `App` as the readable map of the application (layout shell,
    top-level routes) and one-component-per-file via ES modules. Why: any
    component should trace back to `App`, and new developers start there.
    [src: joy-of-react/01-fundamentals/04-app-structure#app]
    [src: joy-of-react/01-fundamentals/04-app-structure#modules]
28. Use `createRoot` from `react-dom/client`, not legacy `ReactDOM.render`
    (React 17 and earlier). Why: the API changed in React 18 and some course
    videos still show the old call. [src: joy-of-react/01-fundamentals/01-hello-react#3-render-the-application]
29. Assume React needs a build step; do not add a script tag for your code
    or for React. Why: JSX must be compiled, bundling matters at React-app
    scale, and modern JS gets down-levelled.
    [src: joy-of-react/01-fundamentals/01-hello-react#build-systems] [src: video:802073094@2:18]

## Patterns

```jsx
// 1, 4, 14. Slots for data; derive complex strings above the JSX
const profileUrl = `/users/${message.author.handle}`;
<a href={profileUrl}>{message.author.name}</a>
<img alt={message.author.avatarDescription} src={message.author.avatarSrc} />
```

```jsx
// 12. Explicit space between text and an adjacent slot/element
<footer>
  Posted{' '}
  <time dateTime={message.published}>{formatDate(message.published)}</time>
</footer>
```

```jsx
// 19, 20, 22. Props destructured with defaults, children for content
function Button({ status = 'confirm', children }) {
  return <button className={`btn btn-${status}`}>{children}</button>;
}
```

```jsx
// 23. Semantic prop mapped to a style in one place
const COLORS = { cancel: 'red', confirm: 'black' };
function Button({ status, children }) {
  const color = COLORS[status];
  if (!color) throw new Error(`Unrecognized status: ${status}`);
  return <button style={{ color, borderColor: color }}>{children}</button>;
}
```

```jsx
// 25. Fragment instead of a wrapper div
function Intro() {
  return (<><h1>Welcome</h1><p>Sign the guestbook.</p></>);
}
```

```jsx
// 26. Entry file
createRoot(document.querySelector('#root')).render(<App />);
```

## Gotchas

- `for`/`class` warn but appear to work on native tags; the failure only
  shows on custom components. [src: joy-of-react/01-fundamentals/02.02-differences-from-HTML#reserved-words]
- `aria-label` is *not* camelCased, which surprises people after learning
  that attributes are camelCase. [src: video:854751946@1:15]
- The console is not cleared when you fix a warning; refresh the preview
  before concluding that a warning is still live.
  [src: joy-of-react/01-fundamentals/02.05-jsx-exercises#search-form]
- JSX compile does not evaluate anything: `userEmail.replace('@', '-')`
  inside a slot is copied verbatim and runs at run-time.
  [src: joy-of-react/01-fundamentals/02.01-expression-slots#attribute-expression-slots]
- `React.createElement` / `_jsx` nesting hides why two top-level elements
  fail; convert to function calls mentally to debug.
  [src: joy-of-react/01-fundamentals/05-fragments]
- Property-value shorthand (`{ color, borderColor }`) in style objects is
  plain modern JS, not a JSX feature.
  [src: joy-of-react/01-fundamentals/03.05-component-exercises#creating-a-button-component]
- Searching "React default props" returns outdated `defaultProps` material;
  the destructured-default form is the current recommendation.
  [src: joy-of-react/01-fundamentals/03.03-props#default-values]
- Prefer `<dl>/<dt>/<dd>` for key-value data (as in the CRM card); the
  starter markup in that exercise has swapped `dt`/`dd` that you must fix
  while extracting the component.
  [src: joy-of-react/01-fundamentals/03.05-component-exercises#building-a-crm]
- Video/article drift: some videos use `ReactDOM.render` (React 17) and the
  Button exercise video uses a green Confirm button that the article later
  replaced with black for colour-blind users.
  [src: joy-of-react/01-fundamentals/03.05-component-exercises#creating-a-button-component]
  [src: joy-of-react/01-fundamentals/01-hello-react#3-render-the-application]

## Exercises worth redoing

- Build Your Own React (write `render(element, container)` with
  `createElement`/`setAttribute`/`appendChild`).
  [src: joy-of-react/01-fundamentals/01.01-byor#solution] [src: video:717975636@0:00]
- Fix the Converter (interactive game on HTML-to-JSX differences; no text
  content harvested). [src: joy-of-react/01-fundamentals/02.03-fix-the-converter]
- Thinking in Components (interactive; no text content harvested).
  [src: joy-of-react/01-fundamentals/03.01-thinking-in-components]
- Search Form and Critter (HTML to JSX with expression slots).
  [src: joy-of-react/01-fundamentals/02.05-jsx-exercises#search-form]
  [src: joy-of-react/01-fundamentals/02.05-jsx-exercises#critter]
- CRM `ContactCard` and the `Button` component with three prop designs.
  [src: joy-of-react/01-fundamentals/03.05-component-exercises#extract-components]

## Sources

- kb/courses/joy-of-react/01-fundamentals/ : 00-magic-of-react, 01-about-react-19, 01-hello-react, 01.01-byor, 02-jsx, 02.01-expression-slots, 02.02-differences-from-HTML, 02.03-fix-the-converter, 02.04-whitespace, 02.05-jsx-exercises, 02.06-jsx-vs-template, 03-components, 03.01-thinking-in-components, 03.02-basic-syntax, 03.03-props, 03.04-children, 03.05-component-exercises, 04-app-structure, 05-fragments
- kb/courses/css-for-js/bonus/02-intro-to-react.md
- kb/videos/802073094.md, 717975636.md, 712407825.md, 713337190.md, 854751946.md, 854809238.md, 714753105.md, 710992641.md, 710985469.md, 714767163.md, 520705247.md
