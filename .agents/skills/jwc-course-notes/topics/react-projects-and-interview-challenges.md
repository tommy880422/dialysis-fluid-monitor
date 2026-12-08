---
topic: react-projects-and-interview-challenges
title: "Projects (Wordle, Toast, MDX blog) and interview-style challenges: recurring decisions and solution walkthroughs"
courses: [joy-of-react]
lessons:
  - joy-of-react/project-wordle/01-introduction
  - joy-of-react/project-wordle/02-strategies
  - joy-of-react/project-wordle/04-overview
  - joy-of-react/project-wordle/06-solution
  - joy-of-react/project-toast/01-introduction
  - joy-of-react/project-toast/02-getting-started
  - joy-of-react/project-toast/03-hints
  - joy-of-react/project-toast/05-solution
  - joy-of-react/project-toast/06-whats-next
  - joy-of-react/project-blog/00-introduction
  - joy-of-react/project-blog/01-mdx
  - joy-of-react/project-blog/01.02-mdx-in-next
  - joy-of-react/project-blog/02-getting-started
  - joy-of-react/project-blog/03.01-solution
  - joy-of-react/bonus-job-hunting-kit/05-interview-challenges
  - joy-of-react/bonus-job-hunting-kit/05.01-fizz-buzz
  - joy-of-react/bonus-job-hunting-kit/05.03-todo-app
  - joy-of-react/bonus-job-hunting-kit/05.04-euler
  - joy-of-react/bonus-job-hunting-kit/05.05-starfield-hold-button
  - joy-of-react/bonus-job-hunting-kit/05.08-trello
videos: [704316783, 704317139, 704315813, 704875246, 704875025, 704884775, 704885318, 779908458, 779908685, 779908882, 779909373, 779909786, 779928576, 852438938, 852147499, 850976390, 850976801, 850977295, 850977976, 850978217, 850978975, 850979908, 851346953, 851345974, 888881621, 890021888, 890615822, 890661540, 888881767]
related: [react-context-modals-and-portals, react-state-events-and-forms, react-server-rendering-nextjs-and-suspense]
skill: jwc-react-patterns
status: draft
---

# Projects and interview challenges: recurring decisions

## Mental model

- Projects are built in small exercises against a README with acceptance
  criteria and a provided `end-result.html` + CSS; the React/JS decisions
  are the challenge, not the markup. Work exercise by exercise, 15-30
  minutes before watching a solution, and treat failure as the productive
  part. [src: joy-of-react/project-wordle/02-strategies]
  [src: joy-of-react/project-wordle/04-overview]
  [src: joy-of-react/project-wordle/01-introduction#housekeeping]
  [src: joy-of-react/project-toast/01-introduction#choose-your-own-adventure]
  [src: joy-of-react/project-toast/02-getting-started]
  [src: joy-of-react/project-blog/02-getting-started#getting-comfortable-with-the-project]
- The Wordle clone takes guesses through a real text input and form instead
  of global keypress listeners, because the original's window listener
  (with default prevented) breaks Tab navigation for keyboard users.
  [src: joy-of-react/project-wordle/01-introduction] [src: video:704316783@1:17]
- The final blog is a Next.js App Router + React Server Components site
  with MDX widgets, lazy-loaded per post, a perfect Lighthouse score and a
  flicker-free cookie-based dark mode; its architecture is meant to stay
  fast as content grows. [src: joy-of-react/project-blog/00-introduction]
  [src: video:852438938@2:10]
- "Transferring" state is not duplicating it: a tentative value lives in a
  child input until submit, then moves into the parent's locked-in array.
  Name the two differently (`tentativeGuess` vs `guesses`).
  [src: video:704875246@7:25] [src: video:704875246@8:35]
- Design a component from the consumer side first (what should
  `<Toast variant>...</Toast>` feel like?), then implement; expose
  declarative actions (`createToast`, `dismissToast`) rather than setters.
  [src: video:779908685@0:00] [src: video:779909373@3:25]
- Build foundational components (toast, modal) yourself at least once; do
  not depend on any third-party component you could not rebuild.
  [src: joy-of-react/project-toast/01-introduction#no-third-party-components]
- Content-heavy sites choose between content-as-code (JSX per post) and
  content-as-data (Markdown/CMS); MDX gives Markdown authoring plus embedded
  React components, and keeps posts aggregatable through frontmatter.
  [src: joy-of-react/project-blog/01-mdx] [src: video:852147499@2:12]
- In interviews, optimise for clarity over cleverness, narrate trade-offs,
  and explain what you would do next (a11y, edge cases) even if you do not
  implement it. [src: video:888881621@2:32] [src: video:888881767@21:32]
  [src: joy-of-react/bonus-job-hunting-kit/05-interview-challenges#about-the-challenges]

## Rules of thumb

### State shape and transfer (Wordle, Toast, Todo)

1. Keep the raw input state in the input component and hand the committed
   value up through a `handleSubmit(value)` callback, then clear the input.
   Why: lifting the live input up would mirror keystrokes into the results;
   the two are different concerns.
   [src: joy-of-react/project-wordle/06-solution#exercise-2-keeping-track-of-guesses]
   [src: video:704875246@3:50] [src: video:890021888@4:25]
2. When a boolean "is shown" no longer fits (multiple toasts), switch to an
   array of objects with a generated `id` (`crypto.randomUUID()`), append
   with spread and remove with `filter`. Why: ids are required as keys and
   for targeted dismissal; message+variant are not unique.
   [src: joy-of-react/project-toast/03-hints#exercise-3-toast-shelf]
   [src: video:779908882@3:25]
3. Index keys are acceptable for lists that are never reordered or deleted
   (locked-in guesses, letter cells); otherwise attach an id at creation
   time. Why: keys exist so React can track identity across reorders.
   [src: video:704875246@9:52] [src: video:704875025@3:44]
4. Render a fixed number of slots with `range(N)` and index into the data
   (`guesses[num]`), guarding `undefined` for empty slots. Why: the UI
   shows all 6 rows / 5 cells regardless of how much data exists.
   [src: joy-of-react/project-wordle/06-solution#exercise-3-guess-slots]
   [src: video:704875025@5:00]
5. After `setState`, use the value you just computed (`nextGuesses`) for any
   logic in the same handler. Why: the state variable is stale until the
   next render, so `guesses.length` is off by one.
   [src: video:704885318@3:32]
6. Pass components the minimum they need (`numOfGuesses`, not `guesses`;
   `title` + `publishedOn`, not the whole frontmatter). Why: least privilege
   keeps components simple and intentions legible. Spreading a props object
   is fine for a summary card that will grow with the data.
   [src: video:704885318@8:08] [src: video:850976801@2:34]
   [src: video:850976390@3:24]
7. Prefer a generic primitive plus thin specific wrappers (`Banner` ->
   `WonBanner`/`LostBanner`) over one component with props used in only
   half the cases. Why: composition keeps each component small and the
   primitive reusable. [src: video:704885318@11:18] [src: video:704885318@14:57]

### Forms and inputs

8. Initialise controlled inputs with `''` and pick defaults from the
   options array (`VARIANT_OPTIONS[0]`), not literals. Why: React warns when
   an input flips from uncontrolled to controlled, and the constant stays
   correct when options change. [src: video:779908458@0:00]
9. Generate radio groups with `.map`, naming the callback parameter
   differently from the state variable (`option`, not `variant`). Why:
   shadowing hides the state value you need for `checked`.
   [src: joy-of-react/project-toast/03-hints#exercise-1-wiring-up-form-controls]
   [src: video:779908458@1:17]
10. Use a `<form onSubmit>` with `preventDefault` instead of a button
    `onClick` once an action "submits" several fields, and read values from
    controlled state, not `event.target` (which is the form). Why: Enter-key
    submission and semantics come free; `event.target.value` on a form is
    undefined. [src: video:779908882@7:15] [src: video:890021888@3:08]
11. Validate with HTML attributes (`required`, `pattern="[a-zA-Z]{5}"` with
    `title`) rather than JS alerts. Why: React defers to the platform;
    `minLength` is unreliable when `.toUpperCase()` rewrites the value.
    [src: joy-of-react/project-wordle/06-solution#exercise-1-guessinput]
    [src: video:704315813@7:41]
12. Build dynamic class names via `styles[variant]` and pick icons via a
    lookup map assigned to a capitalised variable (`const Icon = ICONS[v]`).
    Why: `styles.variant` is a literal key, and JSX compiles `<Icon />` to
    `createElement(Icon)`.
    [src: joy-of-react/project-toast/03-hints#exercise-2-live-editable-toast-preview]
    [src: video:779908685@1:17]

### Providers, hooks and accessibility (Toast)

13. Move shared state into a `ToastProvider` that exposes `toasts`,
    `createToast(message, variant)` and `dismissToast(id)` through context;
    consume at the lowest component that needs the data. Why: toasts are
    created from anywhere; exposing `setToasts` gives consumers too much
    power and makes them repeat low-level work.
    [src: joy-of-react/project-toast/03-hints#exercise-4-context]
    [src: video:779909373@4:44]
14. Put global keyboard behaviour (Escape clears all toasts) in the
    provider, in a `useEffect` with cleanup. Why: the provider owns the
    data, so every rendering of toasts gets the shortcut for free.
    [src: video:779909786@2:04]
15. Extract repeated effect boilerplate into a hook (`useKeydown(key,
    callback)`), list `callback` in the deps, and memoise the callback with
    `useCallback` at the call site. Why: omitting the dep reads a stale
    callback; including it re-subscribes on every render unless memoised.
    [src: joy-of-react/project-toast/03-hints#exercise-6-extracting-a-custom-hook]
    [src: video:779928576@2:07] [src: video:779928576@5:44]
16. Do not move focus for toasts; mark the list `role="region"
    aria-live="polite" aria-label="Notifications"`, put the variant in
    visually hidden text, and label the close button with `aria-label` (not
    visually hidden text) to avoid "Dismiss message" being read twice. Why:
    toasts are non-urgent; live regions announce DOM insertions.
    [src: video:779909786@7:12] [src: video:779909786@10:35]
    [src: video:779909786@11:52]

### MDX blog (Next.js App Router)

17. Use `next-mdx-remote/rsc` (or the maintained `next-mdx-remote-client`
    fork / `@next/mdx`) in an async Server Component: read the file,
    parse frontmatter, pass `source` to `<MDXRemote>`. Why: the server owns
    the file system, and the RSC version has the simplest mental model.
    [src: joy-of-react/project-blog/01.02-mdx-in-next#the-big-idea]
    [src: video:850976801@1:18]
18. Keep one `COMPONENT_MAP` helper file that remaps built-in tags (`pre`
    -> `CodeSnippet`) and registers custom components; lazy-load each heavy
    widget inside its own `index.js` with `dynamic()` (plus `"use client"`).
    Why: `next-mdx-remote` cannot import inside MDX, and eager imports ship
    every widget to every post; lazy loading does not affect SSR.
    [src: joy-of-react/project-blog/01.02-mdx-in-next#custom-components]
    [src: video:850978217@2:34] [src: video:850978217@5:10]
    [src: joy-of-react/project-blog/03.01-solution#5a-rendering-embedded-components]
19. Export generic `metadata` from the root layout and `generateMetadata`
    from dynamic routes; wrap shared loaders in `React.cache` so page and
    metadata do not read the file twice. Why: metadata merges like the CSS
    cascade (page beats layout), and both call sites hit the loader.
    [src: video:850977295@0:00] [src: video:850977295@5:39]
20. For layout animations, give every item a globally unique `layoutId`
    built from `useId()` plus a stable index, wrap siblings in
    `LayoutGroup`, and honour reduced motion once via a `"use client"`
    wrapper around `MotionConfig reducedMotion="user"` in the root layout.
    Why: `0` is a falsy layoutId, multiple instances would swap items, and
    `MotionConfig` needs a client owner while the layout must stay a server
    component to export metadata. [src: video:850978975@4:39]
    [src: video:850978975@8:08]
21. Implement flicker-free dark mode with a cookie read on the server
    (`cookies().get(...)`), theme tokens as CSS variables on `<html>` plus a
    `data-color-theme` attribute, and a client toggle that sets the cookie
    (`expires`), updates `root.style.setProperty` and the attribute. Why:
    the server render already has the right colours; the attribute lets CSS
    change more than variable values. [src: video:851345974@2:22]
    [src: video:851345974@9:22]

### Interview technique

22. Translate requirements line by line into code and keep the readable
    version; mention the clever alternatives (`n % 15`, string building)
    but do not submit them. Why: production code is read by peers who may
    not have the spec. [src: joy-of-react/bonus-job-hunting-kit/05.01-fizz-buzz#solution]
    [src: video:888881621@2:32]
23. Measure before optimising (`console.time`), then still show one or two
    real optimisations (hoist the invariant `range` out of the loop, start
    the search at `rangeEnd`, rely on `every` short-circuiting). Why:
    front-end bottlenecks are rarely algorithmic, but interviewers want to
    see you can. [src: video:890615822@6:12] [src: video:890615822@8:31]
24. For press-and-hold interactions: track `isHoldingKeyDown` to ignore
    key-repeat, run the interval in an effect keyed on that flag, store the
    interval id and start time in refs, compute progress from
    `Date.now() - start` rather than incrementing, and fire the completion
    from an effect on `progress`, not inside the state setter. Why:
    key-repeat spams keydown, intervals drift, and setters must stay pure.
    [src: joy-of-react/bonus-job-hunting-kit/05.05-starfield-hold-button]
    [src: video:890661540@6:02] [src: video:890661540@9:05]
    [src: video:890661540@16:45]
25. For drag-and-drop without a library: columns as `{ columnId, name,
    cards[] }` in state, a `draggingId` state, `onMouseDown` to start,
    `onMouseEnter` on a column to move (via Immer `splice`/`push`),
    `onMouseUp` to commit; pass indexes around when you keep needing them,
    and name variables by role (`hoveringOverColumnIndex`). Why: the native
    DnD API is awkward in React; index/id juggling is the main source of
    bugs. [src: joy-of-react/bonus-job-hunting-kit/05.08-trello]
    [src: video:888881767@15:37] [src: video:888881767@19:21]
    [src: video:888881767@22:49]

## Patterns

```jsx
// 1. Transfer, don't duplicate
function GuessInput({ handleSubmitGuess }) {
  const [tentativeGuess, setTentativeGuess] = React.useState('');
  return <form onSubmit={(e) => { e.preventDefault();
    handleSubmitGuess(tentativeGuess); setTentativeGuess(''); }}>...</form>;
}
```

```jsx
// 13. Provider exposing actions, not setters
const value = { toasts, createToast, dismissToast };
<ToastContext.Provider value={value}>{children}</ToastContext.Provider>
```

```jsx
// 15. Generic keydown hook
function useKeydown(key, callback) {
  React.useEffect(() => {
    const h = (e) => { if (e.code === key) callback(e); };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [key, callback]);
}
```

```jsx
// 18. Lazy widget baked into its index.js
'use client';
import dynamic from 'next/dynamic';
export default dynamic(() => import('./DivisionGroupsDemo'));
```

```jsx
// 24. Time-based progress
const elapsed = Date.now() - holdStartTime.current;
setProgress(elapsed / HOLD_DURATION);
```

## Gotchas

- `minLength` silently fails when the input value is transformed
  (`toUpperCase`); use `pattern`. [src: joy-of-react/project-wordle/06-solution#exercise-1-guessinput]
- Interpolating `undefined` into a class string yields the literal class
  `undefined`; branch on the value first. [src: video:704884775@7:21]
- JSX collapses whitespace between an expression and text; add `{' '}` or
  build the string. [src: video:704885318@9:03]
- VoiceOver still sometimes reads the close button label on toast
  insertion; NVDA/JAWS do not with `aria-label` + `aria-live="off"`.
  [src: video:779909786@10:35]
- Adding `"use client"` to a `dynamic()` wrapper causes a flash of
  unstyled content with CSS Modules in current Next; consider disabling
  lazy loading until fixed.
  [src: joy-of-react/project-blog/03.01-solution#5a-rendering-embedded-components]
- `.reverse()` on a throwaway `range()` array is fine (not state); a
  `flex-direction: row-reverse` is the nicer CSS fix.
  [src: video:850979908@7:51] [src: joy-of-react/project-blog/03.01-solution#5c-wiring-up-the-remainder]
- Server components still get key-warnings from the linter even though
  they never re-render; use the slug. [src: video:850976390@2:07]
- `js-cookie` without `expires` creates a session cookie that vanishes on
  close. [src: video:851345974@7:14]
- Next 15 made `params`/`cookies` async and Framer Motion is now
  `motion/react`; the videos predate both.
  [src: joy-of-react/project-blog/03.01-solution]
- Project repos use one folder per component (`Game/Game.js` +
  `index.js`); scaffold with `npm run new-component Name` rather than by
  hand. [src: joy-of-react/project-wordle/04-overview] [src: video:704317139@2:32]
- Playgrounds cannot add dependencies; open in CodeSandbox to install
  (Immer is preinstalled for Todo/Trello).
  [src: joy-of-react/bonus-job-hunting-kit/05-interview-challenges#getting-stuck]
  [src: joy-of-react/bonus-job-hunting-kit/05.08-trello#rules]

## Exercises worth redoing

- Wordle exercises 1-5 and the stretch goals (visible keyboard, restart).
  [src: joy-of-react/project-wordle/06-solution#stretch-goals]
- Toast exercises 3 (shelf), 4 (context), 5 (keyboard/screen reader).
  [src: joy-of-react/project-toast/05-solution#exercise-3-toast-shelf]
  [src: joy-of-react/project-toast/05-solution#exercise-5-keyboard-and-screen-reader-support]
- Blog exercises 5 (division widget), 6 (circular colours), 7 (dark mode)
  and the RSS/404 stretch goals.
  [src: joy-of-react/project-blog/03.01-solution#exercise-6-circular-colors-widget]
  [src: joy-of-react/project-blog/03.01-solution#exercise-7-dark-mode]
- Unguided practice ideas: extend the gradient generator, rebuild a Radix
  primitive, scratch your own itch.
  [src: joy-of-react/project-toast/06-whats-next#my-recommendation]
- Interview challenges in order: FizzBuzz, Todo, Euler, Starfield, Trello
  (60-minute cap). [src: joy-of-react/bonus-job-hunting-kit/05-interview-challenges#time-limit]
  [src: joy-of-react/bonus-job-hunting-kit/05.03-todo-app]
  [src: joy-of-react/bonus-job-hunting-kit/05.04-euler]

## Sources

- kb/courses/joy-of-react/project-wordle/{01-introduction,02-strategies,04-overview,06-solution}.md
- kb/courses/joy-of-react/project-toast/{01-introduction,02-getting-started,03-hints,05-solution,06-whats-next}.md
- kb/courses/joy-of-react/project-blog/{00-introduction,01-mdx,01.02-mdx-in-next,02-getting-started,03.01-solution}.md
- kb/courses/joy-of-react/bonus-job-hunting-kit/{05-interview-challenges,05.01-fizz-buzz,05.03-todo-app,05.04-euler,05.05-starfield-hold-button,05.08-trello}.md
- kb/videos/704316783.md, 704317139.md, 704315813.md, 704875246.md, 704875025.md, 704884775.md, 704885318.md, 779908458.md, 779908685.md, 779908882.md, 779909373.md, 779909786.md, 779928576.md, 852438938.md, 852147499.md, 850976390.md, 850976801.md, 850977295.md, 850977976.md, 850978217.md, 850978975.md, 850979908.md, 851346953.md, 851345974.md, 888881621.md, 890021888.md, 890615822.md, 890661540.md, 888881767.md
