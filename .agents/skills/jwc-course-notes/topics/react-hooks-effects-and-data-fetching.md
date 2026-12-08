---
topic: react-hooks-effects-and-data-fetching
title: "Hooks: rules of hooks, useId, refs, useEffect lifecycle/cleanup/stale closures/strict mode, custom hooks, data fetching"
courses: [joy-of-react]
lessons: [
  joy-of-react/03-hooks/00-introduction, joy-of-react/03-hooks/01-use-id,
  joy-of-react/03-hooks/02-rules-of-hooks, joy-of-react/03-hooks/02.01-rule-exercises,
  joy-of-react/03-hooks/03-immutability, joy-of-react/03-hooks/04-refs,
  joy-of-react/03-hooks/04.01-ref-exercises, joy-of-react/03-hooks/05-effects,
  joy-of-react/03-hooks/05.01-use-effect-hook, joy-of-react/03-hooks/05.02-initial-effect-exercises,
  joy-of-react/03-hooks/05.03-effect-lint-rules, joy-of-react/03-hooks/05.04-running-on-mount,
  joy-of-react/03-hooks/05.05-on-mount-exercises, joy-of-react/03-hooks/05.06-cleanup,
  joy-of-react/03-hooks/05.07-cleanup-exercises, joy-of-react/03-hooks/05.08-stale-values,
  joy-of-react/03-hooks/05.08.B-state-setter-callback, joy-of-react/03-hooks/05.09-stale-values-exercises,
  joy-of-react/03-hooks/05.10-strict-mode, joy-of-react/03-hooks/06-custom-hooks,
  joy-of-react/03-hooks/06.01-custom-hook-exercises, joy-of-react/03-hooks/07-data-fetching,
  joy-of-react/03-hooks/07.01-fetching-on-event, joy-of-react/03-hooks/07.02-fetching-on-mount,
  joy-of-react/03-hooks/07.03-fetch-exercises, joy-of-react/03-hooks/07.04-async-await,
  joy-of-react/05-happy-practices/10-refs-revisited,
  joy-of-react/bonus-job-hunting-kit/05.02-scroll-position,
  joy-of-react/bonus-job-hunting-kit/05.08-use-on-click-outside-hook,
  joy-of-react/bonus-job-hunting-kit/05.10-race-condition,
  joy-of-react/bonus-job-hunting-kit/05.11-use-effect-skip-mount
]
videos: [733721093, 730065958, 750449786, 750431193, 750510211, 746671674, 746998016, 749685537, 749709167, 754402232, 726547906, 750106340, 750131480, 750541288, 750554625, 750747066, 750764991, 750775957, 750934211, 750949252, 751283927, 751363216, 751382704, 751419142, 751431441, 731147310, 752197503, 752219672, 753089931, 752670702, 752694337, 734773994, 734990836, 753039795, 735004104, 735231287, 735507570, 754039846, 737993787, 754068946, 812417081, 890059305, 890361336, 889246086, 889245651, 889247148, 890821292]
related: [react-state-events-and-forms, react-performance-and-memoization, react-server-rendering-nextjs-and-suspense, javascript-primer]
skill: jwc-react-patterns
status: draft
---

# Hooks: rules, refs, effects, custom hooks, data fetching

## Mental model

- Hooks are plain functions that "hook into" the component instance. They
  only make sense when React is calling your component (or another hook), and
  React matches each hook call to its stored value by call order.
  [src: joy-of-react/03-hooks/02-rules-of-hooks#rules-of-hooks]
  [src: video:750449786@0:00]
- Every render is a snapshot: props and state are constants captured for that
  render, plus the JSX it returned. A state setter creates a new object; unchanged
  state (an array, say) is carried over by reference. Reference equality is how
  React tells whether something changed.
  [src: joy-of-react/03-hooks/03-immutability#what-are-these-snapshots-exactly]
  [src: video:746671674@0:00]
- A ref is a persistent box (`{ current }`) that React hands back unchanged on
  every render. Writing to it never re-renders. Its main job is holding DOM nodes,
  which only exist after the first render. [src: joy-of-react/03-hooks/04-refs]
  [src: video:749709167@2:26]
- `useEffect` runs after render, after the first one always, then again whenever a
  listed dependency changes. React cannot see inside the effect, so anything
  long-running you start (listener, interval, observer, socket) must be stopped by
  a cleanup function you return. [src: joy-of-react/03-hooks/05.01-use-effect-hook#the-useeffect-hook]
  [src: joy-of-react/03-hooks/05.06-cleanup]
- Effect lifecycle: first render = render, effect. Later renders = render, cleanup
  of the previous effect, effect. Unmount = cleanup. Effects must not "stack".
  [src: joy-of-react/03-hooks/05.06-cleanup#cleanup-with-dependencies]
  [src: video:751363216@0:00]
- Closures over a snapshot go stale: an effect that runs once only sees the first
  snapshot's values. You fix it by adding the dependency (re-subscribe) or by
  asking React for the freshest value through a state-setter callback.
  [src: joy-of-react/03-hooks/05.03-effect-lint-rules]
  [src: joy-of-react/03-hooks/05.08-stale-values#stale-values]
- Strict Mode (dev only) runs effect, cleanup, effect on the same instance to
  expose missing cleanups. It surfaces bugs; it does not cause them.
  [src: joy-of-react/03-hooks/05.10-strict-mode#strict-mode]
- Custom hooks bundle several hooks into a named unit that is organised and
  reusable and also integrates with the React lifecycle, which a plain function
  cannot. [src: joy-of-react/03-hooks/06-custom-hooks#not-as-scary-as-it-sounds]
- Network state is a small state machine (`idle | loading | success | error`),
  not a pile of booleans; on-mount fetching is better delegated to a library such
  as SWR, which owns caching and revalidation while you still write the fetch.
  [src: joy-of-react/03-hooks/07.01-fetching-on-event#loading-success-and-error-statuses]
  [src: joy-of-react/03-hooks/07.02-fetching-on-mount#intro-to-swr]

## Rules of thumb

### Rules of hooks and useId

1. Call hooks only at the top level of a component or custom hook: never inside
   `if`, `switch`, loops, nested callbacks, or after an early `return`. Why: React
   identifies each hook by call order, so a changed order makes one variable receive
   another's state. Indentation is a quick tell: an indented hook is suspect.
   [src: joy-of-react/03-hooks/02-rules-of-hooks#rules-of-hooks] [src: video:750449786@0:00]
   [src: video:750510211@0:00]
2. Put all hooks above any early return, or move the branch into the parent so the
   child always renders the same hooks. Why: an early return skips later hooks on
   some renders. Also consider a component that wrestles with conditional hooks as
   a hint it does too much and should be split.
   [src: joy-of-react/03-hooks/02.01-rule-exercises#fix-another-violation]
   [src: video:750510211@1:15] [src: video:750431193@2:02]
3. Prefer calling a cheap hook unconditionally (`const generated = useId();
   const id = props.id || generated;`) over making it conditional. Why: `useId`
   costs nothing noticeable and the rule is non-negotiable.
   [src: joy-of-react/03-hooks/02-rules-of-hooks#rules-of-hooks] [src: video:750431193@1:15]
4. Use `useId` to derive element ids (`${id}-email`) for any reusable component
   with labels/inputs, never `Math.random()` or a hard-coded string. Why: ids must be
   globally unique, `useId` is stable across re-renders (random changes every render)
   and matches between server and client renders.
   [src: joy-of-react/03-hooks/01-use-id#the-useid-hook] [src: video:730065958@6:15]
   [src: video:730065958@2:24]

### Refs

5. Get DOM nodes with `useRef` + the `ref` attribute, never `document.querySelector`.
   Why: that reaches around React's abstraction, may find nothing, and a ref is
   created once instead of a callback ref re-running every render.
   [src: joy-of-react/03-hooks/04-refs] [src: video:750934211@0:00]
6. Read the node from `ref.current` inside event handlers or effects, never during
   render. Why: `current` is `undefined` until after the first render, so render-time
   access throws. [src: joy-of-react/03-hooks/05.04-running-on-mount#running-on-mount]
   [src: video:749709167@2:26]
7. Always go through `.current` (`videoRef.current.playbackRate = value`); assigning
   on the ref object itself silently does nothing useful.
   [src: joy-of-react/03-hooks/04.01-ref-exercises#solution] [src: video:749685537@1:16]
8. When the UI must change as an imperative DOM thing changes (audio playing), keep
   a state variable and let it drive the icon; a ref mutation does not re-render.
   Why: "if the UI should update, use state". Do not derive icons from
   `audioRef.current.paused`. [src: joy-of-react/03-hooks/04.01-ref-exercises#media-player]
   [src: video:749709167@1:10] [src: video:749709167@2:26]
9. Pass the whole ref object into custom hooks (`useIsOnscreen(ref)`), not
   `ref.current`. Why: at call time `current` is still `undefined`; passing the object
   passes a reference that React mutates later, passing `.current` copies `undefined`
   forever. [src: joy-of-react/05-happy-practices/10-refs-revisited#refs-revisited]
   [src: video:812417081@2:07] [src: video:812417081@7:59]
10. Leave a `<select>` or input uncontrolled when its value is only pushed to a DOM
    API (e.g. `playbackRate`, which cannot be set by attribute) and not used in the UI.
    Why: controlling it adds state with no benefit.
    [src: joy-of-react/03-hooks/04.01-ref-exercises#solution] [src: video:749685537@0:00]
11. Refs and state setters never go stale, so they do not need to be listed as
    dependencies inside the same file; the linter only asks for a ref that arrives as
    a parameter or prop, because it cannot see across files. Adding it is harmless.
    Why: a ref is the same object on every render. [src: video:750934211@2:33]
    [src: video:753039795@3:28] [src: video:890361336@4:31]

### Effects: basics

12. Use an effect for work that must sync with something outside React (title,
    localStorage, network, global listeners, observers). Do it in the effect rather
    than in render so it does not run on every render.
    [src: joy-of-react/03-hooks/05-effects#side-effects]
    [src: joy-of-react/03-hooks/05.01-use-effect-hook#the-useeffect-hook]
    [src: video:750131480@1:16]
13. List every reactive value the effect reads in the dependency array; never silence
    `react-hooks/exhaustive-deps` with `eslint-disable`. Why: omitting it freezes the
    effect on the first snapshot; the lint rule exists to prevent that. A disable
    comment is a red flag even in reviews.
    [src: joy-of-react/03-hooks/05.03-effect-lint-rules] [src: video:750541288@0:00]
    [src: video:753089931@0:00]
14. `[]` means "run once after the first render", the shape for setup that should
    live for the component's whole life; no array means after every render, which
    multiplies subscriptions. [src: joy-of-react/03-hooks/05.04-running-on-mount#subscriptions]
    [src: video:750747066@0:00]
15. Give each effect one concern and use as many effects as needed rather than one
    effect with mixed deps. Why: each is simpler and re-runs only for its own deps.
    [src: joy-of-react/03-hooks/05.02-initial-effect-exercises#solution] [src: video:750106340@2:27]
16. Focus an input on mount with a ref plus an effect (`[]`) calling `.focus()`;
    do not rely on the `autofocus` attribute. Why: it only works for elements present
    at initial page load, and React elements are almost always injected later.
    [src: joy-of-react/03-hooks/05.04-running-on-mount#running-on-mount]
17. Never make the effect callback `async`; define `async function runEffect()`
    inside and call it, keeping the cleanup return outside of it. Why: an async
    function returns a promise, so React would receive no cleanup function.
    [src: joy-of-react/03-hooks/07.04-async-await#async-effect-gotcha]
18. Persisted state (localStorage): read once with a lazy `useState(() => ...)`
    initializer (parse JSON, default `false`), write in an effect keyed on the value.
    Why: storage reads on every render are wasteful and values are stored as strings.
    This pattern breaks under server rendering. [src: joy-of-react/03-hooks/05.02-initial-effect-exercises#locally-persisted-state]
    [src: video:750131480@2:34] [src: video:750131480@3:50]
19. When using early returns inside an effect to bail out of a branch (`if (isOn)
    return;`), do so to keep the main purpose readable; dependencies cannot say "only
    when value becomes false", so filter inside. Why: effects re-run on any change of
    a dependency, regardless of direction.
    [src: joy-of-react/03-hooks/05.07-cleanup-exercises#useless-machine]
    [src: video:731147310@2:32]
20. Logging or persistence that must happen whenever a value changes belongs in an
    effect rather than every event handler (course preference; the React docs say
    the opposite for event-caused work, see Conflicts). Why: an effect cannot be
    forgotten when a second trigger is added later.
    [src: joy-of-react/03-hooks/05.02-initial-effect-exercises#solution] [src: joy-of-react/03-hooks/05.02-initial-effect-exercises#solution-1]

### Cleanup

21. Every effect that starts something long-running gets a cleanup that stops it:
    `removeEventListener`, `clearInterval`/`clearTimeout`, `observer.disconnect()`,
    close sockets. Why: React cannot see into the effect; without cleanup you leak
    listeners and the component instance (garbage collection is blocked by the
    callback's reference to the setter), and symptoms only appear weeks later.
    [src: joy-of-react/03-hooks/05.06-cleanup#cleanup] [src: video:751382704@0:00]
    [src: video:751419142@0:00] [src: video:751431441@1:19]
22. Treat subscribe/unsubscribe as a symmetric pair written side by side, keeping
    the handler in the effect scope so cleanup can reference it.
    [src: joy-of-react/03-hooks/05.06-cleanup#cleanup] [src: video:751382704@0:00]
23. To turn a subscription on and off, put the `if` inside the effect and add the
    flag to deps; never wrap the hook in an `if`. Why: the cleanup of the previous
    run removes the old listener before the next run decides whether to add one.
    [src: joy-of-react/03-hooks/05.06-cleanup#cleanup-with-dependencies]
    [src: video:751363216@0:00]
24. Use `setTimeout` for one-shot delays and always clear it in cleanup; that makes
    rapid toggling debounce naturally (each change cancels the pending one). Use
    `setInterval` for repeating ticks; keep the id from the call for clearing.
    [src: joy-of-react/03-hooks/05.07-cleanup-exercises#digital-clock]
    [src: video:731147310@3:49] [src: video:731147310@4:57]
25. A long-lived `IntersectionObserver` should wrap a stationary tracking element
    (not the one that animates away) and `disconnect()` on cleanup.
    [src: joy-of-react/03-hooks/05.05-on-mount-exercises#toasty]
    [src: video:750949252@0:00] [src: video:751419142@0:00]

### Stale values and strict mode

26. If an effect with `[]` needs the current value of state, use the functional
    update (`setX(currentX => ...)`) or add the variable to the deps. Both are valid:
    functional updates keep one subscription for the component's life; adding the dep
    is simpler when re-subscribing is cheap. Pick the one that reads best.
    Why: the closure only holds the first snapshot. [src: joy-of-react/03-hooks/05.08-stale-values#solution]
    [src: video:752197503@5:34] [src: video:752197503@10:02]
27. Name the callback parameter `currentX`/`currentValue`, not the state variable.
    Why: shadowing hides the stale-vs-fresh distinction.
    [src: joy-of-react/03-hooks/05.08-stale-values#stale-values] [src: video:752197503@10:53]
28. Default to the plain setter form in ordinary code and only reach for the
    callback when a stale value bites. Why: reflex use of callbacks delays building
    intuition for renders and effects. [src: joy-of-react/03-hooks/05.08.B-state-setter-callback#when-to-use-the-callback-syntax]
29. When two things must stay in sync (React state and a DOM audio element), make
    the state the single source of truth and sync the DOM in a dedicated effect keyed
    on it; event handlers just set state. Why: no second code path can diverge.
    [src: joy-of-react/03-hooks/05.08-stale-values#stale-values] [src: video:752197503@2:27]
30. Interval counters: either `setCount(c => c + 1)` in a once-only interval, or a
    `setTimeout` loop with `count` in deps. Both clean up correctly; the interval
    version avoids per-tick resubscribing. [src: joy-of-react/03-hooks/05.09-stale-values-exercises#interval-counter]
    [src: video:753089931@0:00] [src: video:753089931@3:20]
31. Keep Strict Mode on and make effects survive effect, cleanup, effect. Fix the
    effect by adding or correcting the cleanup, never by removing `<StrictMode>`.
    Why: it only runs in development and it turns silent leaks into visible bugs.
    [src: joy-of-react/03-hooks/05.10-strict-mode#the-new-default]
    [src: video:752670702@2:32] [src: video:752670702@5:00] [src: video:752670702@6:19]
32. A global key handler on a button's page double-fires: focused buttons turn Space
    into a click. Call `event.stopPropagation()` in the button's `onKeyDown` for Space
    so the window handler never sees it. Why: events bubble to `window`.
    [src: joy-of-react/03-hooks/05.08-stale-values#solution] [src: video:752219672@1:17]

### Custom hooks

33. Extract a custom hook whenever state + effect form one capability
    (`useTime`, `useMousePosition`, `useScrollPosition`); name it `useX` or the lint
    rules will reject hook calls inside it. Why: organisation and reuse, and the
    lifecycle comes with it. [src: joy-of-react/03-hooks/06-custom-hooks#not-as-scary-as-it-sounds]
    [src: video:734990836@0:00]
34. Expose only what consumers should change: return the value but not the setter
    for read-only data (mouse position), return a toggle function instead of a raw
    setter. Why: fewer ways to misuse it.
    [src: joy-of-react/03-hooks/06.01-custom-hook-exercises#usemouseposition] [src: video:734990836@1:15]
    [src: video:735004104@2:31]
35. Return tuples (`[value, ref]`) for hooks with two outputs, as `useState` does.
    Why: callers can rename freely when using the hook several times. Either the
    hook or the component can own the ref; pick one consistently within a codebase.
    [src: joy-of-react/03-hooks/06.01-custom-hook-exercises#useisonscreen]
    [src: video:753039795@5:56] [src: video:753039795@7:05]
36. Make generic hooks drop-in compatible with built-ins: default the initial value,
    accept initializer functions, validate argument types, and use the setter callback
    form since the caller's context is unknown.
    [src: joy-of-react/03-hooks/06.01-custom-hook-exercises#usetoggle]
    [src: video:735004104@3:42] [src: video:735004104@5:00]
37. When a hook takes a callback that is a dependency, the identity changes each
    render and re-runs the effect. Consumer fix: `useCallback`. Hook-side fix: store
    the latest callback in a ref assigned each render and call `ref.current()`, so the
    callback leaves the deps. Why: refs are persistent mutable boxes (the pattern
    `useEffectEvent` is meant to replace).
    [src: joy-of-react/bonus-job-hunting-kit/05.11-use-effect-skip-mount#useeffectskipmount]
    [src: joy-of-react/bonus-job-hunting-kit/05.08-use-on-click-outside-hook#clicking-outside]
    [src: video:890821292@4:12] [src: video:890361336@10:47]
38. To skip an effect on mount, track `hasMounted` in a ref set by a separate
    mount effect, and reset it to `false` in that effect's cleanup. Why: otherwise
    Strict Mode's second run sees `true`.
    [src: joy-of-react/bonus-job-hunting-kit/05.11-use-effect-skip-mount#solution]
    [src: video:890821292@8:04] [src: video:890821292@10:39]
39. For a click-outside hook, put the ref on a parent containing both trigger and
    popover (or stop propagation), test `ref.current && !ref.current.contains(event.target)`,
    and memoise the callback. [src: joy-of-react/bonus-job-hunting-kit/05.08-use-on-click-outside-hook#solution]
    [src: video:890361336@6:54] [src: video:890361336@9:30] [src: video:890361336@12:02]
40. High-frequency event hooks (scroll) need `Math.round` of values and throttling
    before they are production ready; track x and y together as one object.
    [src: joy-of-react/bonus-job-hunting-kit/05.02-scroll-position#solution]
    [src: video:890059305@1:18] [src: video:890059305@4:35]

### Data fetching

41. Event-triggered fetch: `preventDefault` on submit, `method: 'POST'`,
    `JSON.stringify` the body (otherwise `"[object Object]"` is sent), and
    `await response.json()` since the body may stream.
    [src: joy-of-react/03-hooks/07.01-fetching-on-event] [src: video:735231287@1:16]
    [src: video:735231287@2:31]
42. Model request progress as `status` (`idle`, `loading`, `success`, `error`);
    disable inputs and change the button label while loading; clear the textarea on
    success; show a generic error. Why: blocks double submits and communicates state.
    [src: joy-of-react/03-hooks/07.01-fetching-on-event#loading-success-and-error-statuses]
    [src: video:735507570@0:00] [src: video:735507570@2:13] [src: video:735507570@4:29]
43. Judge success from the response body (`json.ok`) rather than the HTTP status
    code, and wrap in `try/catch` for network failures; HTTP errors do not throw.
    [src: joy-of-react/03-hooks/07.01-fetching-on-event#loading-success-and-error-statuses]
    [src: video:735507570@1:15]
44. Rely on HTML validation (`required`, `type`, `minLength`) for field errors;
    keep server-side validation without polishing messages for bypassers.
    [src: video:735507570@5:45]
45. Build query strings with `encodeURIComponent` or `URLSearchParams`; avoid a
    trailing slash before `?` on this API. Use stable data ids (`isbn`) as `key`.
    [src: joy-of-react/03-hooks/07.03-fetch-exercises#book-search] [src: video:737993787@5:27]
46. Handle "empty results" by extracting a `SearchResultList` with an early return,
    instead of nesting ternaries or a fifth status.
    [src: joy-of-react/03-hooks/07.03-fetch-exercises#solution] [src: video:737993787@9:14]
47. Fetch on mount through SWR (`useSWR(key, fetcher)`): the fetcher is yours, stays
    generic by taking the key, and must `throw` for failures (e.g. `!json.ok`) or SWR
    sees success. Use `isLoading`/`error`; optional-chain `data` on first render.
    [src: joy-of-react/03-hooks/07.02-fetching-on-mount#loading-and-error-states]
    [src: video:754039846@1:07] [src: video:754068946@3:31]
48. Without a library, race conditions appear: slow earlier responses can overwrite
    later ones. Store an incrementing `fetchIndex` in a ref, capture it locally at
    effect start, and only set state if it still matches; add a `calculating` status.
    Use a ref, not state: state would loop forever or go stale.
    [src: joy-of-react/bonus-job-hunting-kit/05.10-race-condition#solution]
    [src: video:889245651@3:12] [src: video:889245651@8:12] [src: video:889247148@0:58]
49. `AbortController` can cancel requests too, but the course finds it clunkier than the
    ref index; either way ignore or cancel stale responses. Why: random latency
    reorders responses.
    [src: video:889245651@2:10]

## Patterns

```jsx
// 4: derive ids per instance
const id = React.useId();
<label htmlFor={`${id}-email`}>Email</label>
<input id={`${id}-email`} />
```

```jsx
// 16 + 21: effect with ref, subscription, cleanup
React.useEffect(() => {
  function onMove(e) { setPos({ x: e.clientX, y: e.clientY }); }
  window.addEventListener('mousemove', onMove);
  return () => window.removeEventListener('mousemove', onMove);
}, []);
```

```jsx
// 17: async inside the effect
React.useEffect(() => {
  async function runEffect() { /* await ... */ }
  runEffect();
  return () => { /* cleanup */ };
}, []);
```

```jsx
// 26: freshest value without a dependency
setIsPlaying((currentIsPlaying) => !currentIsPlaying);
```

```jsx
// 48: ignore stale responses
const fetchIndex = React.useRef(0);
// in the effect:
const mine = ++fetchIndex.current;
const data = await (await fetch(url)).json();
if (mine === fetchIndex.current) setPrice(data.price);
```

## Gotchas

- Third-party code (SWR, observers, DOM APIs) cannot see component lifecycle; the
  intuition that unmounting stops effects is wrong.
  [src: joy-of-react/03-hooks/05.06-cleanup#cleanup]
- The `useEffect` title delay is the browser's, not React's.
  [src: joy-of-react/03-hooks/05.01-use-effect-hook#the-useeffect-hook]
- A simulated Strict Mode (manual unmount/remount) hides bugs because it creates a
  fresh instance, whereas the real one reuses the same instance.
  [src: joy-of-react/03-hooks/05.10-strict-mode#simulating-strict-mode] [src: video:752694337@0:50]
- Hot reloaders re-run module code without cleaning global listeners, so listener
  sandboxes can misbehave after edits; refresh fully when testing subscriptions.
  [src: joy-of-react/03-hooks/05.04-running-on-mount#subscriptions]
- `localStorage` returns `null` for missing keys and strings otherwise.
  [src: video:750131480@2:34]
- `useId` values look like `:r0:`; do not use them as CSS selectors.
  [src: joy-of-react/03-hooks/01-use-id#the-useid-hook]
- `window.setInterval` returns the id you need; clearing an expired timeout is a harmless
  no-op. [src: video:753089931@2:05]
- Hooks in optional UI: the early-return rule also hits "already logged in" branches.
  [src: joy-of-react/03-hooks/02.01-rule-exercises#fix-another-violation]
- `fetch` rejects only when the network fails; a 500 response still resolves normally.
  [src: video:735507570@0:00]
- Controlled `<video playbackRate={...}>` attribute does not exist.
  [src: joy-of-react/03-hooks/04.01-ref-exercises#solution]
- Introduction context: hooks replaced render props/wrapper hell.
  [src: joy-of-react/03-hooks/00-introduction#another-tool-in-the-toolbox] [src: video:733721093@0:00]
- Best-practice anxiety: do not treat imperfect effects as shameful.
  [src: joy-of-react/03-hooks/05-effects#about-best-practices] [src: video:754402232@0:00]
- Data-fetching setup uses a test API with 1-2 s latency and `simulatedError`.
  [src: joy-of-react/03-hooks/07-data-fetching#test-api]
- The `ref` callback may return a cleanup in React 19.
  [src: joy-of-react/03-hooks/05.06-cleanup#cleanup-with-dependencies]

## Exercises worth redoing

- Fix the violation / fix another violation (search slider, early-return login).
  [src: joy-of-react/03-hooks/02.01-rule-exercises#fix-the-violation]
- Video playback speed and media player.
  [src: joy-of-react/03-hooks/04.01-ref-exercises#video-playback-speed]
- Logging a value; locally persisted dark mode.
  [src: joy-of-react/03-hooks/05.02-initial-effect-exercises#logging-a-particular-value]
- Window dimensions, Toasty (+ cleanup fixes), digital clock, useless machine.
  [src: joy-of-react/03-hooks/05.05-on-mount-exercises#toasty]
  [src: joy-of-react/03-hooks/05.07-cleanup-exercises#digital-clock]
- Media player spacebar shortcut; interval counter.
  [src: joy-of-react/03-hooks/05.09-stale-values-exercises#interval-counter]
- useMousePosition, useIsOnscreen, useToggle.
  [src: joy-of-react/03-hooks/06.01-custom-hook-exercises#usetoggle]
- Contact form; book search; current user card.
  [src: joy-of-react/03-hooks/07.03-fetch-exercises#fetching-the-current-user]
- Interview challenges: scroll position, click outside, race condition, useEffectSkipMount.
  [src: joy-of-react/bonus-job-hunting-kit/05.10-race-condition#my-attempt]

## Sources

- kb/courses/joy-of-react/03-hooks/00-introduction.md ... 07.04-async-await.md (26 lessons, incl. 05.08.B)
- kb/courses/joy-of-react/05-happy-practices/10-refs-revisited.md
- kb/courses/joy-of-react/bonus-job-hunting-kit/05.02, 05.08, 05.10, 05.11
- kb/videos/ transcripts listed in the front matter.
