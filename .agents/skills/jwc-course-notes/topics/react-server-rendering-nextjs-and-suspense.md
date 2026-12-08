---
topic: react-server-rendering-nextjs-and-suspense
title: "Full-stack React: SSR/hydration, Server Components, Next.js App Router, SSR gotchas, routing, rendering strategies, cache, Suspense, lazy loading, dark mode"
courses: [joy-of-react]
lessons:
  - joy-of-react/06-full-stack-react/00-introduction
  - joy-of-react/06-full-stack-react/01-server-vs-client-rendering
  - joy-of-react/06-full-stack-react/01.01-hydration
  - joy-of-react/06-full-stack-react/01.02-taste-the-rainbow
  - joy-of-react/06-full-stack-react/02-server-components
  - joy-of-react/06-full-stack-react/03-nextjs
  - joy-of-react/06-full-stack-react/03.01-hello-next
  - joy-of-react/06-full-stack-react/03.02-initial-exercises
  - joy-of-react/06-full-stack-react/03.03-client-components
  - joy-of-react/06-full-stack-react/03.04-client-components-exercises
  - joy-of-react/06-full-stack-react/03.05-ssr-gotchas
  - joy-of-react/06-full-stack-react/03.06-ssr-exercises
  - joy-of-react/06-full-stack-react/04-routing
  - joy-of-react/06-full-stack-react/04.01-page-transitions
  - joy-of-react/06-full-stack-react/04.02-programmatic-routing
  - joy-of-react/06-full-stack-react/04.03-dynamic-segments
  - joy-of-react/06-full-stack-react/04.04-routing-exercises
  - joy-of-react/06-full-stack-react/05-metadata
  - joy-of-react/06-full-stack-react/07-rendering-strategies
  - joy-of-react/06-full-stack-react/07.01-rendering-strategies-exercises
  - joy-of-react/06-full-stack-react/08-react-cache
  - joy-of-react/06-full-stack-react/09-suspense
  - joy-of-react/06-full-stack-react/09.01-exciting-new-world
  - joy-of-react/06-full-stack-react/09.02-graphing-it-out
  - joy-of-react/06-full-stack-react/09.03-understanding-suspense
  - joy-of-react/06-full-stack-react/09.04-the-whole-toolkit
  - joy-of-react/06-full-stack-react/09.05-suspense-in-next
  - joy-of-react/06-full-stack-react/09.06-suspense-exercises
  - joy-of-react/06-full-stack-react/10-lazy-loading
  - joy-of-react/06-full-stack-react/10.01-lazy-loading-in-next
  - joy-of-react/06-full-stack-react/10.02-lazy-by-default
  - joy-of-react/06-full-stack-react/11-dark-mode
  - joy-of-react/project-blog/04-suspense-investigations
  - joy-of-react/project-blog/05-navigation-perf
videos: [821384703, 823778947, 824213668, 823088664, 824245647, 825175154, 825286867, 825541191, 825644661, 826026783, 826512452, 826559791, 867712031, 826680740, 827067276, 827378348, 827724290, 827787264, 827808186, 834556678, 835034518, 835551837, 835988445, 845594018, 845595802, 845745440, 846084423, 852158442]
related: [react-hooks-effects-and-data-fetching, react-tooling-and-project-setup, react-projects-and-interview-challenges, layout-animations-with-motion]
skill: jwc-react-patterns
status: draft
---

# Full-stack React: SSR, Server Components, Next.js App Router, Suspense

Scope: Next.js 13.4+ App Router as the "setting" for modern React features.
The course states it is not a Next course; the transferable ideas are SSR,
hydration, the server/client component split, streaming and Suspense.
[src: joy-of-react/06-full-stack-react/00-introduction]
Version notes: the module was filmed on Next 13/14; Next 15 made `params`,
`searchParams` and `cookies()` asynchronous (see Gotchas and the fragment's
Conflicts).

## Mental model

- A client-only React app ships an empty `<div id="root">`; every user sees
  a "JavaScript disabled" experience (blank page) until the bundle has
  downloaded and run. SSR does the first React render on a server so the
  HTML arrives filled in and content paints long before the JS finishes.
  [src: joy-of-react/06-full-stack-react/01-server-vs-client-rendering]
  [src: video:821384703@3:31] [src: video:821384703@8:35]
- "SSR" is an umbrella for one API (`react-dom/server`) run at different
  times: on demand per request, at build time (SSG), or on first request
  then cached and revalidated (ISR). Same technique, different timing;
  frozen-pizza versus made-to-order.
  [src: joy-of-react/06-full-stack-react/01.02-taste-the-rainbow#a-note-on-terminology]
- Hydration adopts the server's existing DOM: React builds a quick
  "sketch" of the component tree, matches it onto the DOM and attaches
  listeners and refs (`hydrateRoot` instead of `createRoot`). It does not
  reconcile like a re-render, so it assumes the sketch matches the HTML.
  [src: joy-of-react/06-full-stack-react/01.01-hydration]
  [src: joy-of-react/06-full-stack-react/03.05-ssr-gotchas]
- React Server Components (RSC) are an optional mode, separate from SSR
  (usually combined with it). Server Components render only on the server,
  never hydrate or re-render, and cannot use state, effects or context.
  Client Components are ordinary React components and still render on the
  server during SSR before hydrating. [src: joy-of-react/06-full-stack-react/02-server-components]
  [src: video:823778947@7:41] [src: video:823778947@8:56]
- Ownership, not nesting, decides what a Server Component can do: the
  component that creates a React element decides its props and when it
  re-renders. A client component may receive a server component's output
  through `children`/props because the server parent owns it.
  [src: joy-of-react/06-full-stack-react/03.03-client-components]
  [src: video:825175154@13:02] [src: video:825175154@16:25]
- Next App Router: `page.js` publishes a route, `layout.js` wraps pages
  (the whole HTML document is yours, no `index.html`), `loading.js` and
  `metadata`/`generateMetadata` are reserved names. Everything is a Server
  Component unless the file starts with `'use client'`.
  [src: joy-of-react/06-full-stack-react/03.01-hello-next]
  [src: video:824213668@0:00] [src: video:824213668@4:58]
- Each route is built static (HTML generated at build) or dynamic (rendered
  per request). Dev always renders dynamically; production picks per route
  and defaults to static. [src: joy-of-react/06-full-stack-react/07-rendering-strategies]
- Suspense draws a boundary that catches loading states the way an error
  boundary catches errors; in SSR the boundary splits the page into chunks
  that stream separately and hydrate separately. Async Server Components
  signal "not ready" by being promises, so Suspense "just works" with them.
  [src: joy-of-react/06-full-stack-react/09.03-understanding-suspense#a-new-kind-of-boundary]
  [src: joy-of-react/06-full-stack-react/09.04-the-whole-toolkit]
  [src: joy-of-react/06-full-stack-react/09.05-suspense-in-next]
- Suspense is a low-level feature that Next uses for you; understanding it
  is optional "nice-to-have" knowledge, and many production apps never use
  it. [src: joy-of-react/06-full-stack-react/09-suspense]
- Three tools, three bottlenecks: Server Components remove JS entirely,
  lazy loading defers JS, streaming SSR unblocks a slow server.
  [src: joy-of-react/06-full-stack-react/10-lazy-loading#lazy-loading-and-streaming-ssr]

## Rules of thumb

### Choosing a rendering model

1. For content-heavy pages, render on the server (SSR/SSG) rather than
   shipping an empty HTML shell. Why: users see content in about a second
   or two while 6 s of JS downloads, and a dropped connection no longer
   yields a white screen. [src: joy-of-react/06-full-stack-react/01-server-vs-client-rendering]
   [src: video:821384703@3:31]
2. Choose the SSR flavour by data: SSG when everyone gets the same HTML and
   page count is modest; on-demand SSR for personalised, private or fresh
   data or huge page counts; ISR in between. Why: SSG cannot personalise
   (avatar, progress), cannot gate paid content (one HTML for all), goes
   stale until rebuild, and build time scales with page count.
   [src: joy-of-react/06-full-stack-react/01.02-taste-the-rainbow#mini-quiz]
3. Never use SSG for authorised-only content. Why: the pre-built HTML is
   public; either it contains the content (leak) or it does not (SSR
   benefit lost). [src: joy-of-react/06-full-stack-react/01.02-taste-the-rainbow#mini-quiz]

### Server and client components

4. Default to Server Components and add `'use client'` only to files that
   need state, effects, context, event handlers or browser APIs. Why: the
   error messages say exactly this, and server code never reaches the
   bundle. [src: joy-of-react/06-full-stack-react/03.01-hello-next]
   [src: video:824213668@4:58]
5. Do not assume `'use client'` means "client only": the component still
   renders on the server first, so no `window`/`localStorage` in render.
   Why: it is the most common RSC mistake and produces `window is not
   defined`. [src: joy-of-react/06-full-stack-react/03.05-ssr-gotchas]
   [src: video:824213668@6:15]
6. Keep data access (database, `fs`, secrets) in Server Components and call
   it straight from the async component body. Why: the component cannot
   re-render, so none of the effect/dependency machinery is needed.
   [src: joy-of-react/06-full-stack-react/03.02-initial-exercises#hit-counter]
   [src: video:824245647@3:18]
7. When a server component needs interactivity, extract the interactive bit
   into its own small `'use client'` file and push state down to leaf
   components. Why: once a file has `'use client'`, everything it renders
   or imports joins the client bundle, and a Node-only import such as `fs`
   then fails to compile (a try/catch cannot fix a bundling error).
   [src: joy-of-react/06-full-stack-react/03.03-client-components]
   [src: video:825175154@2:13] [src: video:825175154@9:15]
8. To keep a server-side data component inside a client wrapper, create the
   server element in a server parent and pass it as `children` to a
   generic client component (a `Censored`/`Revealable` toggle). Why: the
   server output is immutable, so the client wrapper can re-render without
   re-running it. [src: joy-of-react/06-full-stack-react/03.03-client-components]
   [src: video:825175154@13:02] [src: video:825644661@3:48]
9. Wrap third-party client-runtime code (styled-components, hook-based
   widgets) in its own `'use client'` file and import it from a server page
   that owns the content. Why: it keeps article-sized markup out of the JS
   bundle. [src: joy-of-react/06-full-stack-react/03.04-client-components-exercises#server-components-and-styled-components]
   [src: video:825541191@0:00] [src: video:825286867@2:09]
10. Treat moving components to the server as an 80/20 optimisation: do it
    for heavy dependencies (a syntax highlighter is ~250 kB gzip) or very
    large content, measure with `npm run build` route sizes, and skip it
    elsewhere. Why: in the exercise the saving was 2.2 kB, about 10 ms on
    3G. [src: joy-of-react/06-full-stack-react/03.04-client-components-exercises#solution-1]
    [src: video:825541191@2:05] [src: video:825541191@3:22]
11. To share state between a layout and a page, wrap `{children}` in a
    client Context provider inside `layout.js` and consume it via a custom
    hook. Why: Next renders pages for you, so no parent exists to pass
    props through, and context lets two client islands talk without making
    the server components between them re-render.
    [src: joy-of-react/06-full-stack-react/03.04-client-components-exercises#drum-machine]
    [src: video:826026783@4:39] [src: video:826026783@7:57]
12. Verify where code runs: view page source (present means server
    rendered), add a `console.log` (browser console empty means server
    only), and disable JavaScript. Why: the quickest way to catch an
    accidental client component. [src: joy-of-react/06-full-stack-react/03.02-initial-exercises#server-timestamp]
    [src: video:823088664@1:16] [src: video:823088664@2:28]

### SSR and hydration gotchas

13. Never read browser-only APIs during render or in a `useState`
    initialiser (`window.localStorage` fails on the server). Do not "fix"
    it with `typeof window === 'undefined'` returning a different value.
    Why: the server HTML and first client render then differ, which is a
    hydration mismatch. [src: joy-of-react/06-full-stack-react/03.05-ssr-gotchas]
    [src: video:826512452@1:16] [src: video:826512452@2:32]
14. Obey the golden rule: the first render must produce identical markup
    on server and client. Start from a deterministic value and read
    browser data in a `useEffect` that runs once after hydration. Why:
    hydration does not reconcile; mismatches are sometimes patched and
    sometimes scramble the layout.
    [src: joy-of-react/06-full-stack-react/03.05-ssr-gotchas]
    [src: video:826512452@3:45] [src: video:826512452@5:03]
15. Prefer a two-pass render: initial state `null`, render a placeholder
    (spinner, skeleton, dashes) for it, then fill in after the effect.
    Why: a guessed default (count 0, logged out, "cart empty") flashes the
    wrong content and misleads users.
    [src: joy-of-react/06-full-stack-react/03.05-ssr-gotchas#two-pass-rendering]
    [src: joy-of-react/06-full-stack-react/03.06-ssr-exercises#neighborhood-shop]
    [src: video:867712031@0:00]
16. When the persistence effect should skip the placeholder, guard on the
    sentinel (`if (items !== null) save(items)`), not "skip the first
    render". Why: Strict Mode runs effects twice, so first-render tricks
    are brittle. [src: video:867712031@4:40]
17. For responsive visibility use CSS media queries, not JS hooks like
    `useMediaQuery`. Why: the server has no window width, so JS-driven
    layout mismatches on desktop; CSS works before hydration and lets the
    component stay a Server Component. Hide by default and
    `display: revert` in `@media (min-width: ...)`.
    [src: joy-of-react/06-full-stack-react/03.06-ssr-exercises#artist-interview]
    [src: video:826680740@1:15] [src: video:826680740@2:33]
18. Use `suppressHydrationWarning` only on an element whose sole difference
    is text (timestamps, clocks), and write it as `={true}`. Why: it also
    stops hydration from patching the DOM, so the server value stays until
    a re-render; it hides, not fixes, structural or attribute mismatches.
    A placeholder is the safer default.
    [src: joy-of-react/06-full-stack-react/03.06-ssr-exercises#clock]
    [src: video:826559791@1:55] [src: video:826559791@4:01]
19. Do not ignore errors in the dev server terminal. Why: a server render
    failure silently falls back to client rendering and ships an empty
    body, losing all SSR benefit (deploys also fail on it).
    [src: video:826512452@0:00]

### Routing, metadata and caching

20. Use `next/link` `Link` for internal navigation (it replaces `<a>`;
    never nest an anchor inside) and `useRouter` from `next/navigation`
    for programmatic moves. Why: Link fetches only the new route's JS
    payload (under 1 kB, prefetched on hover), keeps history and
    new-tab behaviour, and announces route changes to screen readers;
    `next/router` is the legacy Pages Router.
    [src: joy-of-react/06-full-stack-react/04-routing]
    [src: joy-of-react/06-full-stack-react/04.01-page-transitions]
    [src: joy-of-react/06-full-stack-react/04.02-programmatic-routing]
    [src: video:827067276@2:29] [src: video:827067276@3:48]
21. Reserve `router.push` for post-event redirects (form submit after
    `preventDefault`), in client components only. Why: links are better
    for ordinary navigation and are crawlable.
    [src: joy-of-react/06-full-stack-react/04.02-programmatic-routing]
    [src: video:827787264@0:00]
22. Use bracketed folders (`[profileId]`) for dynamic segments and read
    `params` for required identity, `searchParams` for optional extras
    such as campaign tags; on Next 15 `await` both. Why: the framework
    renders pages, so props are the only way in.
    [src: joy-of-react/06-full-stack-react/04.03-dynamic-segments]
    [src: video:827378348@2:00] [src: video:827378348@4:32]
    [src: video:827724290@0:00]
23. Mount app-wide providers (toasts, theme, sound) in the root layout
    around `children`; for flash messages create the toast just before
    `router.push`. Why: layouts persist across navigation, so context
    survives the route change.
    [src: joy-of-react/06-full-stack-react/04.04-routing-exercises#flash-messages]
    [src: video:827787264@2:28] [src: video:827787264@5:52]
24. Set titles with an exported `metadata` object (page values override the
    layout default) and use an async `generateMetadata({ params })` when
    the title depends on route data; do not hand-write `<head>`. Why: it
    is the conventional API and files like favicon in `/app` need no code.
    [src: joy-of-react/06-full-stack-react/05-metadata]
    [src: video:827808186@0:00] [src: video:827808186@2:09]
25. Wrap any data function called from both `generateMetadata` and the
    page (or several components) in `React.cache`. Why: otherwise the
    database is hit twice per request and the slower call gates the
    response; the cache is per request, so nothing goes stale.
    [src: joy-of-react/06-full-stack-react/08-react-cache]
    [src: video:835034518@1:15] [src: video:835034518@3:20]

### Static versus dynamic rendering

26. Test rendering behaviour with `npm run build` plus `npm run start`, and
    read the route legend (static or dynamic). Why: dev always renders
    on demand, so a server timestamp or hit counter works locally and
    freezes in production.
    [src: joy-of-react/06-full-stack-react/07-rendering-strategies]
    [src: video:834556678@0:49]
27. For output that must differ per request and uses no request API, export
    `dynamic = 'force-dynamic'` from the page or layout. Why: Next only
    flips to dynamic when it sees cookies, headers or similar.
    [src: joy-of-react/06-full-stack-react/07-rendering-strategies#switching-rendering-strategies]
    [src: joy-of-react/06-full-stack-react/07.01-rendering-strategies-exercises#solution]
28. Dynamic-segment routes render on demand; if the value set is finite
    (named colours), export `generateStaticParams` to prebuild them, and
    confirm in the build table. Why: static is the fastest option.
    [src: joy-of-react/06-full-stack-react/07-rendering-strategies#dynamic-segments]
29. Do not use a writable local JSON file as a production database; list
    runtime files in `outputFileTracingIncludes` when you do read them.
    Why: deployed files are read-only and the host only uploads files it
    can trace.
    [src: joy-of-react/06-full-stack-react/07.01-rendering-strategies-exercises#solution]
    [src: joy-of-react/06-full-stack-react/03.02-initial-exercises#hit-counter]

### Suspense and streaming

30. When slow server data blocks the first HTML, move the wait behind a
    boundary: `loading.js` beside `page.js` for a whole-route skeleton, or
    `<React.Suspense>` around an async Server Component when the slow part
    is secondary (comments, nav links). Why: the shell streams
    immediately, the rest streams as soon as the query ends. The two
    costs are about 2.1 s total versus about 5 s for client fetching.
    [src: joy-of-react/06-full-stack-react/09.05-suspense-in-next]
    [src: joy-of-react/06-full-stack-react/09.06-suspense-exercises#artist-interview-with-comments]
    [src: video:835551837@12:49] [src: video:845595802@2:16]
31. Put only data-dependent elements inside the boundary, keep headings,
    nav and static layout outside, and make the skeleton match the final
    layout. Why: everything not waiting on data should update instantly
    and the layout must not shift.
    [src: video:835551837@1:50] [src: video:845745440@1:18]
32. Prefer Suspense + Server Components over `useEffect`/SWR for page
    data in Next. Why: the query starts at request time in parallel with
    HTML/CSS/hydration, there is no extra library (SWR ~6.5 kB gzip), no
    API route, and render plus hydrate costs about one client re-render.
    Keep SWR knowledge for client-only apps.
    [src: joy-of-react/06-full-stack-react/09.02-graphing-it-out#graph-walkthrough]
    [src: joy-of-react/06-full-stack-react/09.01-exciting-new-world]
    [src: video:835988445@2:34] [src: video:835988445@5:07]
33. Group sibling loading components under one boundary to avoid Spinner
    Hell and layout shift; use separate boundaries for independent chunks.
    Each boundary hydrates separately and React prioritises the one the
    user clicks. [src: joy-of-react/06-full-stack-react/09.03-understanding-suspense#introducing-the-suspense-component]
    [src: joy-of-react/06-full-stack-react/09.04-the-whole-toolkit#selective-hydration]
34. Do not lift a shared slow fetch out of the boundary; keep two
    components inside separate boundaries and share the work via
    `React.cache`. Why: lifting would put the wait outside the boundary,
    and duplicate calls can resolve at different times.
    [src: joy-of-react/06-full-stack-react/09.06-suspense-exercises#webbase-cms-navigation]
    [src: video:845745440@4:43] [src: video:845745440@6:00]
35. Do not duplicate page markup inside `loading.js`; extract a shared
    wrapper/header component. Why: copy edits (a heading) otherwise
    diverge and the text flips after load.
    [src: joy-of-react/06-full-stack-react/09.06-suspense-exercises#vapor-games]
    [src: video:845594018@2:26]
36. Skip `loading.js` when the async work is a few milliseconds. Test at
    slow and fast throttles first. Why: on a fast link the fallback
    flashes and feels buggy, while the plain page feels instant; also
    `generateMetadata` must finish before the loading UI is sent
    (crawlers expect `<head>` first), so slow metadata erases the benefit.
    [src: joy-of-react/project-blog/04-suspense-investigations]
    [src: video:852158442@3:30] [src: video:852158442@4:46]
37. Use `<Link prefetch={true}>` on important dynamic links when cold
    starts make navigation sluggish; avoid it for fresh-data views or
    long lists. Why: default prefetch caches ~30 s, `true` ~5 min (stale
    content risk), and 100 links mean 100 function runs and extra data.
    [src: joy-of-react/project-blog/05-navigation-perf#trade-offs]
    [src: joy-of-react/project-blog/05-navigation-perf#cost-considerations]

### Lazy loading

38. Lazy-load heavy client-only components that are not needed for first
    paint (`React.lazy(() => import(...))`), and add a `<Suspense>`
    fallback when the component is conditionally rendered. Why: it
    removes tens of kB from the initial bundle (LaTeX renderer 72 kB gzip).
    [src: joy-of-react/06-full-stack-react/10-lazy-loading#understanding-lazy-loading]
39. Use static strings in dynamic `import()`. Why: the bundler analyses
    the text; variables and template strings cannot be resolved.
    [src: joy-of-react/06-full-stack-react/10-lazy-loading#understanding-lazy-loading]
40. Choose the tool by bottleneck: streaming SSR when the server is slow,
    lazy loading when the client is slow to download JS (lazy does not
    change server HTML). Lazy loading an always-rendered component still
    helps because it splits hydration work into chunks.
    [src: joy-of-react/06-full-stack-react/10-lazy-loading#lazy-loading-and-server-side-rendering]
    [src: joy-of-react/06-full-stack-react/10-lazy-loading#lazy-loading-and-streaming-ssr]
41. In Next, `dynamic(() => import(...), { loading })` is equivalent to
    `React.lazy` with a built-in fallback; use `ssr: false` only for
    packages that crash on the server (the HTML gets the fallback).
    [src: joy-of-react/06-full-stack-react/10.01-lazy-loading-in-next#built-in-loading-state]
    [src: joy-of-react/06-full-stack-react/10.01-lazy-loading-in-next#disabling-ssr]
42. Bake laziness into a thin facade (`components/Latex.js`) so consumers
    import normally. Why: one file controls loading, spinner and package
    swaps. [src: joy-of-react/06-full-stack-react/10.02-lazy-by-default#creating-a-component-wrapper]
43. Use native `loading="lazy"` on below-the-fold images.
    [src: joy-of-react/06-full-stack-react/10-lazy-loading#in-summary]

### Dark mode in Next

44. For persisted dark mode without flicker, keep the theme in a cookie,
    read it with `cookies()` in a Server Component root layout, and set
    `data-color-theme` plus CSS-variable inline styles on `<html>`. Why:
    localStorage and effects only run after hydration, so the server HTML
    would always be the wrong theme; cookies travel with the request.
    [src: joy-of-react/06-full-stack-react/11-dark-mode]
    [src: video:846084423@3:51] [src: video:846084423@5:08]
45. In the toggle client component update state, write the cookie with an
    `expires` (else it is a session cookie), and set the html attribute
    and variables directly. Why: it is instant (3-4 ms); `router.refresh()`
    takes ~400 ms or over a second on 3G.
    [src: joy-of-react/06-full-stack-react/11-dark-mode]
    [src: video:846084423@9:57] [src: video:846084423@12:31]
46. Key theme objects by CSS variable name and loop over them in both
    layout and toggle. Why: adding a colour then touches only
    `constants.js`. Accept that `cookies()` makes every route dynamic.
    [src: joy-of-react/06-full-stack-react/11-dark-mode]
    [src: video:846084423@13:32]

## Patterns

- (Rule 7/8) Slot pattern:
  `<Censored><HitCounter /></Censored>` in a server page, where
  `Censored` is `'use client'` with state and renders `{children}`.
- (Rule 14/15) Two-pass client read:
  `const [v, setV] = useState(null); useEffect(() => { setV(read() ?? 0); }, []);`
  render `v === null ? <Spinner /> : v`.
- (Rule 16) Guarded save: `useEffect(() => { if (v !== null) store(v); }, [v]);`
- (Rule 17) `aside { display: none } @media (min-width: 500px) { aside { display: revert } }`
- (Rule 22) `async function Page({ params }) { const { id } = await params; ... }`
- (Rule 24/25) `export const getUser = React.cache(async (id) => db.user(id));` and
  `export async function generateMetadata({ params }) { const { id } = await params; const u = await getUser(id); return { title: u.name }; }`
- (Rule 27) `export const dynamic = 'force-dynamic';`
- (Rule 30) `loading.js` beside `page.js`; or
  `<React.Suspense fallback={<Spinner />}><Comments /></React.Suspense>` with `async function Comments()`.
- (Rule 41/42) `const Heavy = dynamic(() => import('heavy-pkg'), { loading: Spinner });`
  then `export default function Heavy2(props) { return <Heavy {...props} />; }`.
- (Rule 44) Root layout: `const t = (await cookies()).get('color-theme')?.value ?? 'light';`
  `<html data-color-theme={t} style={THEMES[t]}>`.

## Gotchas

- Hydration mismatches can show up as a scrambled layout, not just a
  console warning. [src: joy-of-react/06-full-stack-react/03.05-ssr-gotchas]
  [src: video:826512452@3:45]
- A footer placed after `</body>` is invalid HTML and causes a mismatch.
  [src: joy-of-react/06-full-stack-react/03.02-initial-exercises#server-timestamp]
- Libraries wrapping CSS features in JS hooks (react-responsive) assume a
  mobile width on the server. [src: video:826680740@0:00]
- Server Component logs appear in the terminal; recent Next forwards them
  to the browser console with a "Server" prefix.
  [src: joy-of-react/06-full-stack-react/03.02-initial-exercises#server-timestamp]
- Tutorials mentioning `/pages`, `getServerSideProps`, `_app.js`,
  `next/router` or `<Link><a>` are Pages Router, outdated.
  [src: joy-of-react/06-full-stack-react/03-nextjs]
  [src: joy-of-react/06-full-stack-react/04.02-programmatic-routing]
- Next 15: `params`, `searchParams` and `cookies()` need `await`.
  [src: joy-of-react/06-full-stack-react/04.03-dynamic-segments]
  [src: joy-of-react/06-full-stack-react/11-dark-mode]
- Vercel only uploads traced files, so runtime-read JSON can be missing.
  [src: joy-of-react/06-full-stack-react/07.01-rendering-strategies-exercises#solution]
- A server component rendered by a client component silently becomes a
  client component. [src: video:825175154@7:05]
- Next's `server-only` package makes a client import of a heavy server
  library a build error. [src: video:825644661@0:00]

## Exercises worth redoing

- Server timestamp, hit counter and force-dynamic fix.
  [src: joy-of-react/06-full-stack-react/03.02-initial-exercises#server-timestamp]
  [src: joy-of-react/06-full-stack-react/07.01-rendering-strategies-exercises#fixing-our-hit-counter]
- Censored hit counter (slot pattern).
  [src: joy-of-react/06-full-stack-react/03.03-client-components]
- styled-components split, Bright revealable snippets, drum machine context.
  [src: joy-of-react/06-full-stack-react/03.04-client-components-exercises]
- SSR trio: clock, neighbourhood shop, artist interview.
  [src: joy-of-react/06-full-stack-react/03.06-ssr-exercises]
- Screensaver colour route and flash messages.
  [src: joy-of-react/06-full-stack-react/04.04-routing-exercises]
- Vapor games, interview comments, WebBase nav (React.cache + Suspense).
  [src: joy-of-react/06-full-stack-react/09.06-suspense-exercises]
- Suspense and prefetch investigations.
  [src: joy-of-react/project-blog/04-suspense-investigations]
  [src: joy-of-react/project-blog/05-navigation-perf]

## Sources

- kb/courses/joy-of-react/06-full-stack-react/ (lessons 00 to 05, 07 to 11 as listed in front matter; 06.x deploy lessons belong to react-tooling-and-project-setup)
- kb/courses/joy-of-react/project-blog/04-suspense-investigations.md, 05-navigation-perf.md
- kb/videos/ the 28 ids in front matter
