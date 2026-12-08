---
topic: responsive-css-and-queries
title: "Responsive CSS: mobile viewport, media/container/feature queries, breakpoints"
courses: [css-for-js]
lessons:
  - css-for-js/00-recap/03-media-queries
  - css-for-js/05-responsive-css/01-introduction
  - css-for-js/05-responsive-css/02-mobile-landscape
  - css-for-js/05-responsive-css/03-mobile-testing
  - css-for-js/05-responsive-css/04-media-queries
  - css-for-js/05-responsive-css/05-exercises
  - css-for-js/05-responsive-css/06-other-queries
  - css-for-js/05-responsive-css/07-breakpoints
  - css-for-js/05-responsive-css/18-container-queries
  - css-for-js/05-responsive-css/18.01-container-query-patterns
  - css-for-js/05-responsive-css/18.02-important-note
  - css-for-js/05-responsive-css/19-feature-queries
  - css-for-js/05-responsive-css/20-workshop-intro
  - css-for-js/05-responsive-css/20.01-workshop-solution
videos: [541129468, 541867609, 541862577, 542263712, 542289887, 542640125, 542638662, 544361936, 544543038]
related: [css-units-variables-and-fluid-values, css-grid, flexbox, images-and-media]
skill: jwc-css-layout
status: draft
---

# Responsive CSS: mobile viewport, media/container/feature queries, breakpoints

## Mental model

- Responsive design: every client receives the *same* HTML, and CSS adapts
  it. This replaced "adaptive" design (separate m. sites per user agent).
  Users also differ in input device, preferences, zoom/font size and device
  performance, not just screen size.
  [src: css-for-js/05-responsive-css/02-mobile-landscape] [src: css-for-js/05-responsive-css/01-introduction]
- Phones are high-DPI: the device pixel ratio (3 on a recent iPhone) maps one
  CSS pixel to 9 hardware pixels. CSS only sees software pixels.
  [src: css-for-js/05-responsive-css/02-mobile-landscape#more-pixels]
- `<meta name="viewport" content="width=device-width, initial-scale=1">`
  stops mobile browsers pretending to be a 980px desktop window and then
  shrinking the page. [src: css-for-js/05-responsive-css/02-mobile-landscape#the-magical-meta-tag]
- A media query is an `if` that *merges* declarations (nothing is
  "either/or"); it adds no specificity, so source order still decides ties.
  [src: css-for-js/05-responsive-css/04-media-queries]
- `min-width`/`max-width` in a query are media *features*, not CSS properties,
  even though they look alike; not every property has one.
  [src: css-for-js/00-recap/03-media-queries#valid-conditions]
- Media queries measure global, immutable state (viewport, preferences).
  Container queries measure an element's container, which creates a possible
  infinite loop, solved by making the container's size independent of its
  content (containment, `container-type`).
  [src: css-for-js/05-responsive-css/18-container-queries#solving-an-impossible-problem]
- Golden rule of container queries: you cannot change what you measure.
  `container-type: inline-size` makes width a safe measurement and leaves
  height content-driven; `size` collapses the container to 0 height.
  [src: css-for-js/05-responsive-css/18-container-queries#our-first-container-query]
- Feature queries (`@supports`) apply a *group* of CSS on browser support of
  any declaration, a finer tool than duplicated fallback properties.
  [src: css-for-js/05-responsive-css/19-feature-queries]

## Rules of thumb

### Viewport and testing

1. Keep the viewport meta tag in every page template; only restrict zoom
   (`user-scalable`, max scale) for apps that implement their own gestures,
   because disabling zoom hurts accessibility.
   [src: css-for-js/05-responsive-css/02-mobile-landscape#the-magical-meta-tag]
2. Test regularly on real devices, including a cheap low-end Android phone, and
   make it low-friction: expose localhost through a tunnel (ngrok/localtunnel;
   LAN IP is hit-or-miss) and use remote debugging (Safari Develop menu for
   iOS, Chrome DevTools for Android). iOS Chrome is Safari underneath, so
   one engine to check on iOS. Why: layout bugs rarely appear in a desktop
   narrowed window. [src: css-for-js/05-responsive-css/03-mobile-testing] [src: css-for-js/05-responsive-css/03-mobile-testing#remote-debugging]

### Writing media queries

3. Nest media queries inside the element's own rule (styled-components, Sass,
   or native CSS nesting) so all styles for an element live in one place,
   instead of one chunk of CSS per breakpoint. Flatten with a preprocessor if
   you need the widest browser support.
   [src: css-for-js/05-responsive-css/04-media-queries#with-styled-components] [src: css-for-js/00-recap/03-media-queries#nested-media-queries]
4. Pick mobile-first (`min-width`) or desktop-first (`max-width`) per project
   and use only that direction. Mobile-first is easier when designing
   (adding is easier than removing); desktop-first is easier when
   converting an existing desktop UI, as the exercise solutions show.
   Mixing the two complicates the mental model.
   [src: css-for-js/05-responsive-css/04-media-queries#mobile-first-vs-desktop-first] [src: video:541129468@0:00] [src: video:541867609@1:15]
5. To show/hide variants, hide with `display: none` in the base rule and
   undo it in the query with `display: revert` (not a hard-coded `block`), so
   the element returns to its natural display. `display: none` also removes
   it from keyboard navigation. Avoid pairing a `max-width` and a `min-width` query at
   adjacent integer widths, since fractional viewport widths exist.
   [src: css-for-js/05-responsive-css/04-media-queries#mixing-patterns] [src: video:541129468@0:00] [src: video:541129468@1:16] [src: video:542289887@3:07]
6. Write media queries in `rem` (or `em`), not `px`. When users raise the
   default font size, the layout then switches to the roomier narrow layout
   instead of cramming huge text into a desktop layout. Keep thinking in
   pixels by dividing by 16 in code (`bp / 16`).
   [src: css-for-js/05-responsive-css/04-media-queries#media-queries-and-units] [src: css-for-js/05-responsive-css/07-breakpoints#rem-breakpoints] [src: video:542263712@2:08] [src: video:542263712@3:03]
7. Order matters for desktop-first stacked queries: list the broadest
   (`laptopAndSmaller`) first and the narrowest last, otherwise the broad
   query overwrites narrower ones. Why: every matching query is applied in
   source order and the last wins.
   [src: video:542263712@4:20] [src: video:542263712@5:37]
8. Gate hover styles with `@media (hover: hover) and (pointer: fine)`, not a
   min-width. Touch screens trigger sticky hover on tap, while large
   desktop windows can be narrow and small touch screens exist. `hover` and
   `pointer` are dynamic and the table in the lesson shows keyboards and
   styluses report differently. [src: css-for-js/05-responsive-css/06-other-queries#hovering]
9. Wrap motion in `prefers-reduced-motion` and consult `prefers-color-scheme`
   for themes; media queries express user preferences, not just sizes. Use
   `orientation` rarely: it conflicts with width queries.
   [src: css-for-js/05-responsive-css/06-other-queries#preference-based-media-queries]
10. Use a comma for "or" in queries and `and` for conjunctions; `screen` is
    rarely needed. [src: css-for-js/05-responsive-css/06-other-queries#boolean-logic-in-media-queries]

### Breakpoints

11. Choose a small set of breakpoints in "dead zones" between real device
    widths, so similar devices share a layout (course set: mobile under 550,
    tablet 550-1100, laptop 1100-1500, desktop above, later 600/950/1300 in the
    workshop). Fit them to your design; they are not universal.
    [src: css-for-js/05-responsive-css/07-breakpoints#picking-breakpoint-values] [src: video:542263712@0:00]
12. Store breakpoints once (a `BREAKPOINTS` object plus a `QUERIES` object of
    ready-made strings such as `phoneAndSmaller`) and interpolate them; CSS
    itself cannot hold a breakpoint variable in a query. Use cumulative
    "and smaller/and up" names rather than exclusive ranges, and undo in the
    next query for the rare range-only style.
    [src: css-for-js/05-responsive-css/07-breakpoints#managing-breakpoints] [src: video:542263712@0:50] [src: video:542263712@3:03]
13. Treat names like "tablet" as assumptions: a desktop user with a small
    window lands in the phone bucket, and a landscape tablet in laptop. Do not
    use width to infer capabilities such as hover.
    [src: css-for-js/05-responsive-css/07-breakpoints#managing-breakpoints]
14. An occasional custom one-off width is fine; if you need them often the
    breakpoints are wrong (target 80-90% reuse).
    [src: css-for-js/05-responsive-css/07-breakpoints#deviating-from-our-breakpoints]
15. Use the same breakpoints across components so unrelated parts flip at the
    same moment (header padding and page padding line up).
    [src: video:542640125@10:08] [src: video:542640125@11:24]

### Container queries

16. Reach for a container query when a component's layout should depend on
    the space *it* receives, not the viewport (profile card in a flex grid, a
    metadata column). Declare the container with `container-type: inline-size`
    on the wrapper, then `@container (min-width: 15rem) {...}` on the child.
    Remember a container cannot style itself by its own query.
    [src: css-for-js/05-responsive-css/18-container-queries#a-practical-use-case] [src: css-for-js/05-responsive-css/18-container-queries#our-first-container-query]
17. Never use `container-type: size` casually and never query height with
    `inline-size`; `size` makes the box ignore its content and collapse.
    [src: css-for-js/05-responsive-css/18-container-queries#our-first-container-query]
18. The "killer pattern": use media queries for top-level layout (two columns
    to one) and container queries *inside* columns whose width does not
    track the viewport (a column gets wider on mobile). One intentional
    container breakpoint replaces fragile viewport ranges that break if
    padding or gaps change.
    [src: css-for-js/05-responsive-css/18.01-container-query-patterns]
19. Write container queries with `min-width` so old browsers keep the
    condensed styles and degrade gracefully.
    [src: css-for-js/05-responsive-css/18.01-container-query-patterns]
20. With multiple container ancestors, name the one you mean with
    `container-name` / `container: name / inline-size`; the nearest one is
    the default. [src: css-for-js/05-responsive-css/18.01-container-query-patterns#named-containers]
21. styled-components v6 supports `@container` nested like `@media`. Earlier
    exercise solutions predate container queries, so try them where a
    solution uses fragile breakpoints.
    [src: css-for-js/05-responsive-css/18.02-important-note]

### Feature queries

22. Put a coherent group of modern CSS (grid properties plus shared
    properties like `align-content`) in `@supports (display: grid)`, and use
    a duplicated property fallback only for single values (`hsl` then
    `oklch`). Browsers without `@supports` ignore the block, which is the
    desired fallback.
    [src: css-for-js/05-responsive-css/19-feature-queries]

### Workshop practice (Sole&Ankle responsive)

23. For each design variant, start from the biggest structural difference
    (hide the super header and desktop nav, show mobile action buttons), fix
    container alignment (`justify-content: space-between; align-items:
    center`), then spacing and optical details. Icons that perform actions
    are `<button>`s with visually hidden text, not clickable icons.
    [src: css-for-js/05-responsive-css/20.01-workshop-solution#exercise-2-mobile-header] [src: video:542289887@0:00] [src: video:542289887@4:26] [src: video:542289887@5:43]
24. When a layout rule from desktop breaks mobile (flex: 1 "side" that
    pushes icons to the middle), rename and `flex: revert` it in the query,
    rather than building a second structure. Change only the side padding in
    a breakpoint so top/bottom values keep one source of truth.
    [src: video:542289887@7:01] [src: video:542289887@9:20] [src: video:542289887@11:53]
25. If a component must appear in two places (breadcrumbs under the title on
    tablet, in the sidebar on laptop), render it twice and toggle with
    `display: none` rather than moving it with transforms. A wrapper element
    around a component is fine when the component forwards props to an inner
    node, since composing the styled component would hide the wrong element.
    [src: video:542640125@1:16] [src: video:542640125@12:42]
26. Overlay your build screenshot on the design (at half size on retina) to
    spot spacing differences invisible by eye; match the scrollbar width.
    [src: video:542640125@5:42] [src: video:542640125@6:57]
27. Modal on mobile: switch from a centred box to full-screen (`width/height:
    100%`, reset `border-radius`), move the close button inside (Flexbox
    header with space-between, big tap target via padding), and use a library
    (Reach UI then Radix Dialog) for focus trapping, escape to close and
    restore focus, since those are hard to build. Style it yourself and
    check contrast.
    [src: css-for-js/05-responsive-css/05-exercises#mobile-modal] [src: video:541867609@0:00] [src: video:541867609@5:20] [src: video:541862577@0:00] [src: video:541862577@4:30]
28. Fixed full-screen mobile menu: `position: fixed` with zero offsets (no
    z-index needed with portal ordering), flex layout with equal growing
    fillers above/below to centre the nav, and a close button with padding
    for a larger target offset by negative position values.
    [src: css-for-js/05-responsive-css/20.01-workshop-solution#exercise-4-mobile-menu-modal] [src: video:542638662@2:29] [src: video:542638662@4:51] [src: video:542638662@7:27] [src: video:542638662@12:47]
29. Make navigation resilient to content changes: remove fixed header heights,
    put `overflow: auto` on the bar as a last resort, and make the gap
    between items fluid (`clamp`-style value from a fluid calculator) so
    items tighten before scrolling is needed.
    [src: css-for-js/05-responsive-css/20.01-workshop-solution#exercise-5-fluid-desktop-navigation] [src: video:544361936@2:35] [src: video:544361936@3:36] [src: video:544361936@6:40] [src: video:544361936@9:13]
30. Migrate JS colour constants to CSS variables on `:root` in global styles;
    derive semi-transparent tokens (e.g. `--color-backdrop`) from the JS
    source values so a single change propagates.
    [src: css-for-js/05-responsive-css/20.01-workshop-solution#exercise-6-theming-with-css-variables] [src: video:544543038@0:00] [src: video:544543038@4:54] [src: video:544543038@5:54]

## Patterns

```css
/* 4-5. Mobile-first with revert */
.sidebar { display: none; }
@media (min-width: 43.75rem) { .sidebar { display: revert; } }

/* 3. Nested query (native nesting or Sass/styled-components) */
.wrapper { padding: 16px; @media (min-width: 34.375rem) { padding: 32px; } }

/* 8. Hover only for real pointers */
@media (hover: hover) and (pointer: fine) { .btn:hover { background: var(--hover); } }

/* 16-19. Container query */
.card-wrap { container-type: inline-size; }
.card { display: block; }
@container (min-width: 15rem) { .card { display: flex; gap: 16px; } }

/* 22. Feature query group */
@supports (display: grid) { .layout { display: grid; grid-template-columns: 1fr 2fr; } }
```

```js
// 12. Breakpoint table (rem output, pixel input)
const BREAKPOINTS = { phone: 600, tablet: 950, laptop: 1300 };
const QUERIES = {
  phoneAndSmaller: `(max-width: ${BREAKPOINTS.phone / 16}rem)`,
  tabletAndSmaller: `(max-width: ${BREAKPOINTS.tablet / 16}rem)`,
  laptopAndSmaller: `(max-width: ${BREAKPOINTS.laptop / 16}rem)`,
};
```

## Gotchas

- Pixel queries ignore the user's font-size setting; the course's early
  lessons and some solutions still use px. [src: css-for-js/05-responsive-css/04-media-queries#media-queries-and-units]
- Media queries do not raise specificity; a later rule can silently beat an
  earlier query. [src: css-for-js/05-responsive-css/04-media-queries]
- The iframe-based playgrounds trigger queries at the preview size, not the
  window. [src: css-for-js/00-recap/03-media-queries]
- Container queries on a `size` container collapse its height; nothing inside
  affects its size. [src: css-for-js/05-responsive-css/18-container-queries#our-first-container-query]
- A media query placed on a component that renders into a portal does not
  apply to the portalled DOM; put the query on the portalled element.
  [src: video:562291194@25:49]
- Older iOS Safari needed two taps on elements whose hover revealed content;
  fixed in 2019. [src: css-for-js/05-responsive-css/06-other-queries#hovering]
- `gap` support caveats in early videos are outdated (see flexbox).
  [src: video:542289887@10:36]
- `transform: translateX(-2px)` moves an icon without touching siblings or
  flow, which makes it handy for optical alignment fixes.
  [src: video:542289887@14:11]

## Exercises worth redoing

- Disappearing sidebar (mobile-first and desktop-first).
  [src: css-for-js/05-responsive-css/05-exercises#disappearing-sidebar]
- Mobile modal and the accessible-modal bonus video.
  [src: css-for-js/05-responsive-css/05-exercises#mobile-modal] [src: css-for-js/05-responsive-css/05-exercises#bonus-building-accessible-modals]
- Workshop Sole&Ankle revisited: breakpoints setup, mobile header, main view,
  mobile menu, fluid navigation, CSS-variable theming.
  [src: css-for-js/05-responsive-css/20-workshop-intro] [src: css-for-js/05-responsive-css/20.01-workshop-solution]

## Sources

- kb/courses/css-for-js/00-recap/03-media-queries.md
- kb/courses/css-for-js/05-responsive-css/01-introduction.md, 02-mobile-landscape.md,
  03-mobile-testing.md, 04-media-queries.md, 05-exercises.md,
  06-other-queries.md, 07-breakpoints.md, 18-container-queries.md,
  18.01-container-query-patterns.md, 18.02-important-note.md,
  19-feature-queries.md, 20-workshop-intro.md, 20.01-workshop-solution.md
- kb/videos/541129468.md, 541867609.md, 541862577.md, 542263712.md,
  542289887.md, 542640125.md, 542638662.md, 544361936.md, 544543038.md
  (plus 562291194.md for the portal gotcha)
