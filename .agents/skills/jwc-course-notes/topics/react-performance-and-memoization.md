---
topic: react-performance-and-memoization
title: "Why React re-renders, React.memo, useMemo, useCallback, alternatives, React Compiler, context performance"
courses: [joy-of-react]
lessons:
  - joy-of-react/03-hooks/08-memoization
  - joy-of-react/03-hooks/08.01-why-react-renders
  - joy-of-react/03-hooks/08.02-pure-components
  - joy-of-react/03-hooks/08.03-use-memo
  - joy-of-react/03-hooks/08.04-use-callback
  - joy-of-react/03-hooks/08.05-memo-exercises
  - joy-of-react/03-hooks/08.06-alternatives
  - joy-of-react/03-hooks/08.07-react-forget
  - joy-of-react/03-hooks/09-additional-hooks
  - joy-of-react/04-component-design/08.06-context-performance
videos: [753165637, 753559774, 739480191, 753927967, 759637168, 759636882]
related: [react-hooks-effects-and-data-fetching, react-context-modals-and-portals, react-happy-practices-reducers-and-immer, react-state-events-and-forms]
skill: jwc-react-patterns
status: draft
---

# Re-renders, memoization and context performance

## Mental model

- The only trigger for a re-render is a state change (a setter call). The
  component that owns the state re-renders, and so does everything it renders
  below it. Siblings and ancestors are untouched.
  [src: joy-of-react/03-hooks/08.01-why-react-renders#the-basic-rule]
- Descendants re-render whether or not the changed value is passed to them.
  React cannot prove a child is pure (it may read the clock, or a mutated ref),
  so it prefers too many renders over a stale UI. Props are not the cause of a
  re-render; they only matter once you opt a component into `React.memo`.
  [src: joy-of-react/03-hooks/08.01-why-react-renders#its-not-about-the-props]
- A render is not a paint: unnecessary renders only cost the comparison work,
  and most are negligible. [src: joy-of-react/03-hooks/08.01-why-react-renders#its-not-about-the-props]
- `React.memo(Component)` makes a component skip renders when its props are
  unchanged (and re-render on own state or consumed context changes). It reuses
  the previous snapshot like a "lazy photographer".
  [src: joy-of-react/03-hooks/08.02-pure-components]
- "Unchanged" means `===`. Strings, numbers and booleans compare by value;
  arrays, objects and functions compare by reference, and are re-created by
  every render of the component that builds them.
  [src: joy-of-react/03-hooks/08.03-use-memo#use-case-2-preserved-references] [src: joy-of-react/03-hooks/08.04-use-callback]
- `useMemo(fn, deps)` is a small cache: it re-runs `fn` only when a dependency
  changes. Two uses: skip heavy computation, and keep a stable reference.
  `useCallback(fn, deps)` is sugar for `useMemo(() => fn, deps)`.
  [src: joy-of-react/03-hooks/08.03-use-memo] [src: joy-of-react/03-hooks/08.04-use-callback]
- Context behaves like "internal props" for a memoised consumer, but the
  *whole* context value object is what gets compared.
  [src: joy-of-react/04-component-design/08.06-context-performance] [src: video:759637168@2:34]
- The React Compiler adds this memoization automatically at build time, so the
  rules explain what runs even when you do not write it.
  [src: joy-of-react/03-hooks/08.07-react-forget]

## Rules of thumb

### Whether to optimise

1. Do not wrap things in `memo`, `useMemo` or `useCallback` by default. Reach
   for them when a component renders rapidly (mouse position, a timer) and
   each render does non-trivial work, or when you can see unwanted renders in a
   log. Why: re-renders are usually cheap, and for a component with many props
   and few descendants, checking props can cost more than rendering. You can
   build production apps without these hooks.
   [src: joy-of-react/03-hooks/08.02-pure-components] [src: joy-of-react/03-hooks/08.04-use-callback#this-stuff-is-hard] [src: video:753165637@0:00]
2. To debug a surprising render, find the component that owns the changed state
   and read down from it; log in the component body, and remember that
   StrictMode doubles each log and that two instances log twice. Why: you will
   otherwise chase phantom renders.
   [src: joy-of-react/03-hooks/08.01-why-react-renders#the-basic-rule] [src: video:753559774@0:00]
3. Restructure before memoising: if one component manages two unrelated pieces
   of state, split it into siblings that each own their state ("push state
   down"). Why: a sibling's state change cannot re-render the other, which
   makes the expensive work disappear from the hot path with no cache.
   [src: joy-of-react/03-hooks/08.06-alternatives] [src: video:753927967@2:31]
4. When state must live high, wrap the *expensive child* in `React.memo`
   instead of caching inside it. A child with no props then re-renders only on
   its own state. Why: it removes the wasted render at the boundary, and
   moves the optimisation to where the cost is.
   [src: joy-of-react/03-hooks/08.06-alternatives] [src: video:753927967@4:38]
5. Memoise at the export (`export default React.memo(Grid)`) for components
   that are slow, are given stable props, and sit under frequent updates.
   Why: this is the cheapest, most local fix.
   [src: joy-of-react/03-hooks/08.05-memo-exercises#a-pure-grid] [src: video:753165637@0:00]

### Keeping references stable

6. If a memoised child still re-renders, inspect each prop: any array, object
   or function created in the parent's body is new every render and defeats
   `memo`. Memoise the prop with `useMemo` / `useCallback`, or hoist constants
   out of the component. Why: `memo` compares by reference.
   [src: joy-of-react/03-hooks/08.03-use-memo#use-case-2-preserved-references] [src: video:753559774@1:16]
7. Use `useMemo` for heavy derived data, list every value the callback reads in
   the dependency array, and heed the lint warning. Derived arrays from
   `.filter`/`.map` passed to a memo child are the common case (list the source
   prop as a dependency). Why: dependencies are the cache-invalidation rule; a
   missing one means stale output.
   [src: joy-of-react/03-hooks/08.03-use-memo#use-case-1-heavy-computations] [src: video:753559774@2:24]
8. Use `useCallback` for functions given to memoised children (or hook
   dependency arrays). When the function updates state from the previous value,
   use the functional setter (`setCount(c => c + 1)`) so the dependency list
   can stay empty. Why: reading `count` directly either goes stale or forces a
   new function whenever `count` changes, which re-renders the child again.
   [src: joy-of-react/03-hooks/08.04-use-callback]
9. Do not add the state setter to dependency arrays; it is already stable.
   Why: React preserves that reference between renders.
   [src: video:739480191@6:14]
10. In a generic, reusable hook that returns functions (e.g. a toggle), wrap
    them in `useCallback` even without a measured problem. Why: you cannot know
    how many consumers will pass them to memoised children; the cost of the
    wrapper is tiny.
    [src: joy-of-react/03-hooks/08.05-memo-exercises#memoized-clock-toggle] [src: video:739480191@8:46]
11. Pair `useCallback` with `React.memo` on the receiver; on its own it only
    saves a function allocation. Why: the stable reference helps only if
    something compares it. Creating inline functions in general is not a
    performance problem.
    [src: joy-of-react/03-hooks/08.05-memo-exercises#memoized-clock-toggle] [src: video:739480191@4:58]

### Context

12. Whenever a provider passes an object or array as `value`, build it with
    `useMemo` and list only the state it depends on. Why: a provider that
    re-renders for any reason would otherwise create a new object and
    re-render every memoised consumer.
    [src: joy-of-react/04-component-design/08.06-context-performance#memoizing-context-values] [src: video:759637168@3:23] [src: video:759637168@4:39]
13. Do not try to optimise a provider with `React.memo`. Why: `children` is a
    prop of freshly created element objects on every parent render, so the
    memo never matches; memoising the elements themselves just moves the
    problem because they depend on parent state.
    [src: joy-of-react/04-component-design/08.06-context-performance#memoizing-the-provider-component] [src: video:759636882@3:50] [src: video:759636882@5:07]
14. Expect a `memo`'d consumer to re-render when any part of the context value
    object changes; split contexts when unrelated values change at different
    rates. Why: destructuring does not narrow what is compared. (The splitting
    advice is an inference from the whole-object comparison, not stated
    verbatim.)
    [src: video:759637168@2:34] [src: joy-of-react/04-component-design/08.06-context-performance]

### Tooling

15. If the codebase can use the React Compiler, enable it and leave existing
    manual memoization alone; it does not double-memoize. Keep learning the
    manual forms: legacy projects, interviews, and debugging all rely on
    understanding the generated code. Why: the compiler produces the same
    `memo`/`useMemo`/`useCallback` you would write.
    [src: joy-of-react/03-hooks/08.07-react-forget#current-status] [src: joy-of-react/03-hooks/08.07-react-forget]
16. Build small utility hooks yourself while learning; use a hooks library for
    repetitive generic ones or ones beyond your skill. Why: constant
    reliance on libraries atrophies skill, but rewriting known utilities
    teaches nothing.
    [src: joy-of-react/03-hooks/09-additional-hooks#leveraging-the-ecosystem]

## Patterns

```jsx
// Rule 5: memoise at the boundary
export default React.memo(Grid);
```

```jsx
// Rule 4: lifted `time` no longer re-runs PrimeCalculator (no props)
function App() {
  const time = useTime();
  return <><Clock time={time} /><PrimeCalculator /></>;
}
export default React.memo(PrimeCalculator);
```

```jsx
// Rules 6, 7: stable array reference, recomputed only when the width changes
const boxes = React.useMemo(() => [
  { flex: boxWidth, background: 'red' },
  { flex: 3, background: 'purple' },
], [boxWidth]);
```

```jsx
// Rules 8, 9: callback with functional setter, empty deps
const boost = React.useCallback(() => setCount(c => c + 1234), []);
```

```jsx
// Rule 12: memoised context value
const value = React.useMemo(
  () => ({ favouriteColor, setFavouriteColor }), [favouriteColor]
);
```

## Gotchas

- A `React.memo` child "protected" by a prop that is an inline array, object
  or function is not protected.
  [src: joy-of-react/03-hooks/08.03-use-memo#use-case-2-preserved-references]
- The `children` prop is not exempt from the rules; two JSX children arrive as
  an array of new element objects every render.
  [src: video:759636882@1:18]
- `useMemo` and `useEffect` look alike (callback plus dependencies), but
  `useMemo` computes a value during render while effects run after it.
  [src: joy-of-react/03-hooks/08.03-use-memo]
- Impure components (current time, mutable refs) are why React renders
  defensively. [src: joy-of-react/03-hooks/08.01-why-react-renders#its-not-about-the-props]
- With StrictMode, render logs appear twice; the exercise videos note this when
  counting renders.
  [src: video:753559774@0:00]
- The context-performance sandbox uses context where plain props would do; it
  is a scaled-down model, not advice to use context there.
  [src: joy-of-react/04-component-design/08.06-context-performance#solution]
- Memoisation lessons are optional on first pass; the author says move on and
  return later. [src: joy-of-react/03-hooks/08-memoization] [src: joy-of-react/03-hooks/08.04-use-callback#this-stuff-is-hard]

## Exercises worth redoing

- A pure grid (memo at the export): `joy-of-react/03-hooks/08.05-memo-exercises#a-pure-grid`.
- Shopping cart (memoise filtered arrays): `joy-of-react/03-hooks/08.05-memo-exercises#shopping-cart`.
- Memoized clock toggle (`useCallback` inside a custom hook plus `memo`): `joy-of-react/03-hooks/08.05-memo-exercises#memoized-clock-toggle`.
- Context memoisation mystery: `joy-of-react/04-component-design/08.06-context-performance#memoizing-context-values`.

## Sources

kb/courses/joy-of-react/03-hooks/08 to 08.07 and 09-additional-hooks;
kb/courses/joy-of-react/04-component-design/08.06-context-performance; videos
753165637, 753559774, 739480191, 753927967, 759637168, 759636882.
