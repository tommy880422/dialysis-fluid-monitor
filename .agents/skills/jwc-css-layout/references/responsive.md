# Responsive CSS reference (jwc-css-layout)

Source note: `jwc-course-notes/topics/responsive-css-and-queries.md`. Rules:
responsive-1..5. Fluid values and `clamp()`: jwc-css-styling.

## Mental model

- Every client receives the same HTML; CSS adapts it. Users differ in
  input device, preferences, zoom/font size and device speed, not just
  screen size. [src: css-for-js/05-responsive-css/02-mobile-landscape]
- Phones are high-DPI (device pixel ratio 3 maps one CSS pixel to 9
  hardware pixels); CSS only sees software pixels.
  [src: css-for-js/05-responsive-css/02-mobile-landscape#more-pixels]
- A media query is an `if` that merges declarations; it adds no
  specificity, so source order decides ties. `min-width` in a query is a
  media feature, not the property.
  [src: css-for-js/05-responsive-css/04-media-queries] [src: css-for-js/00-recap/03-media-queries#valid-conditions]
- Media queries measure global state; container queries measure an
  element's container, which is only possible because `container-type`
  makes the container's size independent of its content.
  [src: css-for-js/05-responsive-css/18-container-queries#solving-an-impossible-problem]

## Viewport and testing (responsive-1)

- Restrict zoom only for apps with their own gestures.
  [src: css-for-js/05-responsive-css/02-mobile-landscape#the-magical-meta-tag]
- Tunnel localhost (ngrok/localtunnel), remote-debug with Safari's Develop
  menu (iOS) or Chrome DevTools (Android); iOS Chrome is Safari underneath.
  [src: css-for-js/05-responsive-css/03-mobile-testing#remote-debugging]

## Writing queries (responsive-2)

```css
.sidebar { display: none; }
@media (min-width: 43.75rem) { .sidebar { display: revert; } }   /* 700 / 16 */
.wrapper { padding: 16px; @media (min-width: 34.375rem) { padding: 32px; } }
```

- Mobile-first is easier when designing (adding beats removing);
  desktop-first is easier when converting an existing desktop UI. Mixing
  directions only for genuinely range-only layouts.
  [src: css-for-js/05-responsive-css/04-media-queries#mobile-first-vs-desktop-first]
  [src: css-for-js/05-responsive-css/07-breakpoints#implementing-breakpoints]
- Avoid pairing `max-width` and `min-width` at adjacent integers:
  fractional viewport widths exist. [src: video:542289887@3:07]
- Keep thinking in pixels by dividing by 16 in code.
  [src: css-for-js/05-responsive-css/07-breakpoints#rem-breakpoints]
- Pixel breakpoints in older lessons predate the author's mid-2022 switch to
  `rem`; the newer guidance (rem or em queries) wins.
  [src: css-for-js/05-responsive-css/04-media-queries#media-queries-and-units]
- Comma means "or", `and` conjoins; `screen` is rarely needed; use
  `orientation` rarely (it fights width queries).
  [src: css-for-js/05-responsive-css/06-other-queries#boolean-logic-in-media-queries]
- Playground iframes trigger queries at the preview size, not the window.
  [src: css-for-js/00-recap/03-media-queries]

## Breakpoints (responsive-3)

```js
const BREAKPOINTS = { phone: 600, tablet: 950, laptop: 1300 };
const QUERIES = {
  phoneAndSmaller:  `(max-width: ${BREAKPOINTS.phone / 16}rem)`,
  tabletAndSmaller: `(max-width: ${BREAKPOINTS.tablet / 16}rem)`,
  laptopAndSmaller: `(max-width: ${BREAKPOINTS.laptop / 16}rem)`,
};
```

- Course sets: mobile < 550, tablet 550-1100, laptop 1100-1500 (lesson) and
  600/950/1300 (workshop); both are design-specific examples.
  [src: css-for-js/05-responsive-css/07-breakpoints#picking-breakpoint-values] [src: video:542263712@0:00]
- An occasional one-off width is fine; needing many means the breakpoints
  are wrong (aim for 80-90% reuse).
  [src: css-for-js/05-responsive-css/07-breakpoints#deviating-from-our-breakpoints]
- Change only the side padding in a breakpoint so top/bottom keep one
  source of truth. [src: video:542289887@11:53]

## Capability and preference queries (responsive-4)

```css
@media (hover: hover) and (pointer: fine) { .btn:hover { background: var(--hover); } }
```

- Keyboards and styluses report differently in the lesson's table; older
  iOS Safari needed two taps on hover-revealed content (fixed 2019).
  [src: css-for-js/05-responsive-css/06-other-queries#hovering]
- `prefers-reduced-motion` (jwc-animation) and `prefers-color-scheme`.
  [src: css-for-js/05-responsive-css/06-other-queries#preference-based-media-queries]
- A component shown in two places (breadcrumbs under the title on tablet,
  in the sidebar on laptop): render it twice and toggle with `display:
  none`; a desktop `flex: 1` side that breaks mobile gets `flex: revert`
  in the query. [src: video:542640125@1:16] [src: video:542289887@7:01]
- A media query on a component that renders into a portal does not reach
  the portalled DOM; put the query on the portalled element.
  [src: video:562291194@25:49]

## Container queries (responsive-5)

```css
.card-wrap { container-type: inline-size; }          /* or: container: card / inline-size */
.card { display: block; }
@container (min-width: 15rem) { .card { display: flex; gap: 16px; } }
```

- Golden rule: you cannot change what you measure. `inline-size` makes
  width safe and leaves height content-driven; `size` collapses the box.
  A container cannot style itself by its own query.
  [src: css-for-js/05-responsive-css/18-container-queries#our-first-container-query]
- Killer pattern: media queries for top-level layout, container queries
  inside columns whose width does not track the viewport.
  [src: css-for-js/05-responsive-css/18.01-container-query-patterns]
- Name containers when several nest; the nearest is the default.
  [src: css-for-js/05-responsive-css/18.01-container-query-patterns#named-containers]
- styled-components v6 nests `@container` like `@media`; older exercise
  solutions use viewport breakpoints where a container query is simpler.
  [src: css-for-js/05-responsive-css/18.02-important-note]

## Feature queries (responsive-5)

```css
@supports (display: grid) { .layout { display: grid; grid-template-columns: 1fr 2fr; } }
```

- Group a coherent set of modern CSS; use a duplicated property only for
  single values (`hsl` then `oklch`). [src: css-for-js/05-responsive-css/19-feature-queries]

## Workshop recipes (Sole&Ankle responsive)

- Mobile header: hide the superheader and desktop nav, show icon
  `<button>`s with visually-hidden text, `justify-content: space-between;
  align-items: center`, then spacing.
  [src: css-for-js/05-responsive-css/20.01-workshop-solution#exercise-2-mobile-header]
- Mobile modal: full-screen (`width/height: 100%`, reset radius), close
  button inside, a library (Radix Dialog; the videos' Reach UI is
  abandoned) for focus trap, Escape and focus restore.
  [src: css-for-js/05-responsive-css/05-exercises#mobile-modal]
- Fixed full-screen menu: `position: fixed; inset: 0`, flex column with
  equal growing fillers above/below the nav, close button padded for a
  bigger target. [src: css-for-js/05-responsive-css/20.01-workshop-solution#exercise-4-mobile-menu-modal]
- Resilient desktop nav: no fixed header height, fluid `gap` so items
  tighten before `overflow: auto` is needed.
  [src: css-for-js/05-responsive-css/20.01-workshop-solution#exercise-5-fluid-desktop-navigation]
- Overlay a screenshot on the design (half size on retina) to spot spacing
  differences. [src: video:542640125@5:42]
