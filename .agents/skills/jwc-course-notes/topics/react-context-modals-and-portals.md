---
topic: react-context-modals-and-portals
title: "Context and provider components, modals (focus, escape, a11y), unstyled libraries, portals"
courses: [joy-of-react]
lessons:
  - joy-of-react/04-component-design/08-context
  - joy-of-react/04-component-design/08.01-prop-drilling
  - joy-of-react/04-component-design/08.02-syntax
  - joy-of-react/04-component-design/08.03-syntax-exercises
  - joy-of-react/04-component-design/08.04-provider-component
  - joy-of-react/04-component-design/09-modals
  - joy-of-react/04-component-design/09.01-modal-exercises
  - joy-of-react/04-component-design/10-unstyled-libraries
  - joy-of-react/04-component-design/10.01-leveraged-modal
  - joy-of-react/04-component-design/10.02-library-exercises
  - joy-of-react/05-happy-practices/09-portals
  - joy-of-react/05-happy-practices/09.01-portals-exercises
videos: [745563261, 745918335, 745930422, 758889798, 760093067, 761246579, 762010854, 762342841, 762343590, 762400616, 802878835, 803267198, 812900267]
related: [react-component-api-design, react-performance-and-memoization, positioned-layout, react-projects-and-interview-challenges]
skill: jwc-react-patterns
status: draft
---

# Context, modals, unstyled libraries and portals

## Mental model

- Props only flow down, so state needed by two distant components lives in
  their closest shared ancestor, often `App`, and gets threaded through every
  layer in between ("prop drilling"). The pain is twofold: wiring it, and
  cleaning it up when the tree is rearranged, which leaves dead props that
  suggest false complexity. [src: joy-of-react/04-component-design/08.01-prop-drilling]
  [src: video:745563261@5:50]
- Context is an express train that skips intermediate stops
  [src: joy-of-react/04-component-design/08-context]: create it once, a provider supplies a
  value, any descendant tunes in with `useContext(ThatContext)`. Passing the
  state setter in the same value lets descendants update it.
  [src: joy-of-react/04-component-design/08.02-syntax#step-1-providing]
  [src: joy-of-react/04-component-design/08.02-syntax#updating-values-in-context]
- React 19 lets the context object act as its own provider and `use(Context)`
  replaces `useContext` (callable after early returns); React 18 syntax keeps
  working. [src: joy-of-react/04-component-design/08.02-syntax#step-2-consuming]
- A `Provider` component (a wrapper you write) bundles state, fetching and
  helpers for one concern around the raw `Context.Provider` from React.
  [src: joy-of-react/04-component-design/08.04-provider-component]
  [src: video:758889798@3:35]
- A modal looks easy (state plus a fixed-position box) but carries a
  checklist of keyboard, focus and screen-reader behaviour; libraries exist
  because the checklist is long. [src: joy-of-react/04-component-design/09-modals]
  [src: video:760093067@0:00]
- Unstyled (headless) libraries supply behaviour and accessibility with no
  design system; you still write the CSS, including "functional" CSS like
  `position: fixed`. [src: joy-of-react/04-component-design/10-unstyled-libraries]
  [src: video:762010854@5:44]
- A portal renders React output into a different DOM container, breaking the
  React-tree/DOM-tree symmetry so floating UI escapes ancestor CSS (a
  `transform` or `will-change` on an ancestor re-bases `position: fixed`).
  [src: joy-of-react/05-happy-practices/09-portals] [src: video:802878835@2:32]

## Rules of thumb

### Context

1. Reach for context only when data is drilled through several layers that do
   not use it; if the data travels one hop, keep passing props, even if the
   same data is also in context. Why: context adds indirection with no
   payoff for a short path.
   [src: joy-of-react/04-component-design/08.03-syntax-exercises#passing-a-user-object]
   [src: video:745930422@0:00]
2. Create the context object at module level, outside any component, and
   export it by name. Why: creating it inside a component makes a new context
   every render, so consumers lose the link.
   [src: video:745918335@0:00]
3. Always pass the specific context to `useContext`; do not pull from a
   global object. Why: many contexts can be live at once.
   [src: video:745918335@1:16]
4. Make one context per discrete concern (user, theme, playback rate) rather
   than one `AppContext` holding everything. Why: components subscribed to
   one concern then avoid re-rendering for unrelated changes, and each
   concern's code stays organized.
   [src: joy-of-react/04-component-design/08.04-provider-component]
   [src: video:758889798@0:00]
5. To let descendants change shared state, put both the value and its setter
   in the context value (`{ playbackRate, setPlaybackRate }`), then remove the
   props they replace. Why: this is the lifting-state-up pattern without the
   drilling. [src: joy-of-react/04-component-design/08.02-syntax#updating-values-in-context]
   [src: video:745930422@1:15]
6. Once a concern has fetching, effects, derived data or helper callbacks,
   move it into an `XProvider` component that renders `X.Context.Provider`
   around `children`; export the context by name and the provider as default,
   and update consumers' imports. Why: everything about the concern sits in
   one file and `App` reads as a list of nested providers.
   [src: joy-of-react/04-component-design/08.04-provider-component]
   [src: video:758889798@2:19] [src: video:758889798@4:27]
7. Prefer helper functions (`logOut`, `toggleTheme`) exposed through the
   provider over making every consumer reimplement the update logic.
   [src: joy-of-react/04-component-design/08.04-provider-component]
8. Library providers that hold global configuration (Radix `Tooltip.Provider`
   with `delayDuration`) belong near the app root, not inside each component;
   individual roots may still override the default.
   [src: video:762400616@0:00] [src: video:762400616@4:38]

### Building an accessible modal by hand

9. Make the close control a real `<button>` (reset its background and border
   in CSS), never a `div` with `onClick`. Why: a div is unreachable by
   keyboard, so keyboard users could open the modal and never leave.
   [src: video:760093067@1:17]
10. Move focus into the modal when it opens (focus the close button in a
    mount effect) and restore focus to the previously focused element when it
    closes: read `document.activeElement` on mount and call `.focus()` on it
    in the effect cleanup. Why: when the focused element is destroyed, focus
    resets to the top of the document.
    [src: video:760093067@2:35] [src: video:760093067@3:51]
11. Trap focus inside the dialog with a library (`react-focus-lock`) rather
    than hand-rolling it, and block page scroll with `react-remove-scroll`
    while it is open; the wrap order does not matter. Why: otherwise keyboard
    users wander into the obscured page and the page scrolls behind the
    overlay. [src: video:760093067@6:04] [src: video:760093067@7:13]
    [src: video:761246579@3:33]
12. Support dismissal by clicking the backdrop and pressing Escape (window
    `keydown` listener registered in an effect, with cleanup). A click handler
    on a non-button backdrop is acceptable because the close button already
    gives keyboard users the same action. Extract the Escape listener into a
    `useEscapeKey(callback)` hook designed from the consumer side.
    [src: video:760093067@8:32] [src: video:761246579@4:51] [src: video:761246579@6:09]
13. Screen-reader support: give the close icon button hidden text (a
    `VisuallyHidden` component, preferred over `aria-label`), set
    `role="dialog"`, `aria-modal="true"` and a title (`aria-label` or a
    visible heading wired via `aria-labelledby`). Why: otherwise a user hears
    only "button group" with no idea a modal opened.
    [src: video:760093067@11:22] [src: video:762010854@2:23]
14. Choose the initial focus target by the primary action: a modal's close
    button comes first and is the usual next step, but a navigation drawer
    should focus its first link (let the lock focus the first interactive
    child) and use `returnFocus`. Why: opening a menu means "go somewhere", not
    "dismiss". [src: video:761246579@2:16] [src: joy-of-react/04-component-design/09.01-modal-exercises#hamburger-navigation]
15. Put reusable accessibility work in the low-level component (`Drawer`,
    `Modal`) and the semantic markup specific to the use in the caller: a
    hamburger menu is a `nav` containing the toggle button (with
    `aria-expanded` and hidden "Open main menu" text), and decorative icons get
    `aria-hidden="true"` and `focusable="false"` (icons that delegate props
    accept them). [src: video:761246579@8:24] [src: video:761246579@9:42]

### Unstyled libraries

16. In production prefer an unstyled accessible library (Radix Primitives is
    the author's first choice; Headless UI, Ariakit, Base UI, React Aria hooks
    are alternatives; Reach UI is unmaintained) over building complex widgets
    (tooltip, accordion, dialog) from scratch. Why: they solve focus,
    keyboard and positioning edge cases, with no imposed look; mixing
    libraries is fine because they tree-shake.
    [src: joy-of-react/04-component-design/10-unstyled-libraries#radix-primitives]
    [src: joy-of-react/04-component-design/10-unstyled-libraries#reach-ui]
    [src: joy-of-react/04-component-design/10-unstyled-libraries#react-aria]
17. Wrap third-party primitives in your own component (`Modal` over `Dialog`)
    and keep your own prop names (`isOpen`, `handleDismiss`). Why: one
    consistent API across libraries, your styles and backdrop live in one
    place, and swapping libraries touches one file.
    [src: joy-of-react/04-component-design/10.01-leveraged-modal]
    [src: video:762010854@9:15]
18. Expect to write the "functional" CSS yourself (fixed positioning, backdrop,
    panel styling); a headless dialog renders inline at the bottom of the page
    without it. [src: video:762010854@5:44]
19. Learn to assemble a library component from its docs: copy the anatomy
    example, map data to items with a `key`, check which props are required
    (asterisk), and look for exposed data attributes (`data-state="open"`) to
    style internal state from CSS, e.g. rotating a chevron inside the trigger.
    Why: the library hides its state, but data attributes expose it.
    [src: video:762342841@0:00] [src: video:762343590@0:00]
    [src: joy-of-react/04-component-design/10.02-library-exercises#building-a-faq]
20. Tune library defaults deliberately (e.g. tooltip delay: the default is
    slow; about 200ms is snappy without accidental flicker).
    [src: video:762400616@3:20]
    [src: joy-of-react/04-component-design/10.02-library-exercises#building-a-tooltip]

### Portals

21. Render floating UI (modals, tooltips, dropdowns, toasts) through
    `createPortal(element, container)` from `react-dom` into a container
    outside the app root. Why: an ancestor with `transform`, `will-change` or
    similar turns `position: fixed` into positioning relative to that
    ancestor, clipping and mis-centering the overlay, and no CSS fix exists
    short of removing the property. [src: joy-of-react/05-happy-practices/09-portals]
    [src: video:802878835@2:32] [src: video:802878835@4:41]
22. Add the target node (`<div id="modal-root">`) to the HTML next to the app
    root; for a reusable `Portal` component either target `document.body` or
    create a host node. Why: React expects sole ownership of its own root, but
    portals into `body` are accepted in practice (docs and MUI do so).
    [src: joy-of-react/05-happy-practices/09.01-portals-exercises#a-portal-component]
    [src: video:802878835@7:23]
23. If you create the host node dynamically, do it in `useEffect`, store it in
    state, return `null` until it exists, remove it in the cleanup, and tag it
    (`data-react-portal-host`) for debugging. Why: creating DOM nodes is a side
    effect and doing it during render leaks a div per render (twice in Strict
    Mode). [src: video:812900267@0:00] [src: video:812900267@2:33] [src: video:812900267@4:31]
24. Remember the DOM and React trees differ when debugging: library components
    appear far from where you rendered them.
    [src: video:802878835@10:47]

## Patterns

```jsx
/* 2, 6. Context plus provider component (named context, default provider) */
export const UserContext = React.createContext();
export default function UserProvider({ children }) {
  const { data: user } = useSWR(ENDPOINT, fetcher);
  return <UserContext.Provider value={{ user }}>{children}</UserContext.Provider>;
}
```

```jsx
/* 4, 6. Composition at the root */
<UserProvider><ThemeProvider><PlaybackRateProvider>
  <Homepage />
</PlaybackRateProvider></ThemeProvider></UserProvider>
```

```jsx
/* 10. Restore focus on unmount */
React.useEffect(() => {
  const prev = document.activeElement;
  closeBtnRef.current.focus();
  return () => prev?.focus();
}, []);
```

```jsx
/* 12. Escape key hook */
function useEscapeKey(callback) {
  React.useEffect(() => {
    const onKey = (e) => { if (e.code === 'Escape') callback(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [callback]);
}
```

```css
/* 19. Style hidden library state through its data attribute */
.trigger[data-state='open'] svg { transform: rotate(180deg); }
```

```jsx
/* 21-22. Portal */
return createPortal(<div className="modal">{children}</div>, document.querySelector('#modal-root'));
```

## Gotchas

- `createPortal` must be given a real DOM node; omitting it throws "Target
  container is not a DOM element". [src: video:803267198@0:00]
- Putting `createPortal(` after a bare `return` with no parenthesis breaks
  because of automatic semicolon insertion; the parenthesis both groups and
  calls. [src: video:803267198@1:15]
- `createPortal` returns a description object (`$$typeof: react.portal`
  with `children` and `containerInfo`), like an element describes UI.
  [src: joy-of-react/05-happy-practices/09-portals#peeking-under-the-hood]
- Strict Mode runs the creation code twice in development, doubling stray
  nodes. [src: video:812900267@1:18]
- With the portal inside the library's root, your CSS transform on ancestors
  still affects normal content but no longer the portaled overlay.
  [src: video:803267198@3:51]
- Required library props are easy to miss (Accordion `type`, Item `value`;
  `collapsible` defaults to false). [src: video:762342841@2:11]
- Put the chevron inside the `Trigger`, not the `Header`, so clicking it
  toggles the item. [src: video:762343590@0:00]
- Headless UI examples in the course use v1.7.3; v2 has breaking changes.
  [src: joy-of-react/04-component-design/10.01-leveraged-modal]
- A Tooltip is semantically a tip for a button; a Popover suits an arbitrary
  asterisk note better. [src: joy-of-react/04-component-design/10.02-library-exercises#building-a-tooltip]
- A focus lock steals focus from the code editor while open, which is an
  annoyance when experimenting. [src: video:760093067@7:13]

## Exercises worth redoing

- Pass a `user` object and a video `playbackRate` through context.
  [src: joy-of-react/04-component-design/08.03-syntax-exercises#passing-a-user-object]
  [src: joy-of-react/04-component-design/08.03-syntax-exercises#video-playback-rate]
- Extract `ThemeProvider` and `PlaybackRateProvider`.
  [src: joy-of-react/04-component-design/08.04-provider-component#practice---extracting-two-more-provider-components]
- Open-ended modal audit: find every usability/a11y flaw.
  [src: joy-of-react/04-component-design/09-modals#building-a-modal]
- Hamburger navigation with focus lock, scroll lock, Escape and backdrop.
  [src: joy-of-react/04-component-design/09.01-modal-exercises#hamburger-navigation]
- Convert the modal to Headless UI `Dialog`.
  [src: joy-of-react/04-component-design/10.01-leveraged-modal]
- FAQ accordion (with chevron stretch goal) and tooltip with Radix.
  [src: joy-of-react/04-component-design/10.02-library-exercises#building-a-faq]
  [src: joy-of-react/04-component-design/10.02-library-exercises#stretch-goal-add-an-icon]
  [src: joy-of-react/04-component-design/10.02-library-exercises#building-a-tooltip]
- Portal the `ToastShelf`; write a reusable `Portal` component.
  [src: joy-of-react/05-happy-practices/09.01-portals-exercises#toastshelf-portal]
  [src: joy-of-react/05-happy-practices/09.01-portals-exercises#a-portal-component]

## Sources

- kb/courses/joy-of-react/04-component-design/08-context.md, 08.01 to 08.04,
  09-modals.md, 09.01-modal-exercises.md, 10-unstyled-libraries.md, 10.01, 10.02
- kb/courses/joy-of-react/05-happy-practices/09-portals.md, 09.01-portals-exercises.md
- kb/videos/745563261.md, 745918335.md, 745930422.md, 758889798.md,
  760093067.md, 761246579.md, 762010854.md, 762342841.md, 762343590.md,
  762400616.md, 802878835.md, 803267198.md, 812900267.md
- Not included: 08.06-context-performance (belongs to the performance topic).
