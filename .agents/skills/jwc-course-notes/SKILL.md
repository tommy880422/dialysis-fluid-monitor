---
name: jwc-course-notes
description: "The full Josh W Comeau topic notes, with exercises, behind the jwc-css-layout, jwc-css-styling, jwc-react-patterns and jwc-animation rules (CSS for JavaScript Developers, Joy of React, Whimsical Animations). Use when a jwc-* skill rule needs more detail, an example, the exercise or the reasoning behind it."
---

# jwc-course-notes

Paths such as `kb/...` or `distilled/...` inside these notes, and `[src: ...]` citations, refer to the Josh-W-Comeau harvest project on the author's main machine (not bundled); they are provenance labels, not files you can open here.

Each `jwc-*` skill ends with the list of notes behind it. Open only the note you need: they are long (100 to 470 lines).

Path from a sibling skill folder: `jwc-course-notes/topics/<slug>.md` (relative to the skills directory).

## Index (40 notes)

- `topics/animation-challenges.md`: Animation challenges: reusable techniques from the eleven WHAM capstone solutions
- `topics/animation-design-and-accessibility.md`: Designing animations: purpose, hover and boops, asymmetry, actions, stagger, sound, motion accessibility
- `topics/canvas-fundamentals-and-techniques.md`: HTML Canvas: setup, drawing model, animation loop, transforms and generative techniques
- `topics/colors-and-gradients.md`: Color: formats, contrast and accessibility, selection/accent colors, linear/radial/conic gradients, easing gradients
- `topics/css-box-model.md`: Box model: box-sizing, padding, border, margin
- `topics/css-cascade-and-inheritance.md`: Cascade, inheritance and built-in styles
- `topics/css-components-and-styled-components.md`: Component-scoped CSS: styled-components, CSS Modules, global styles, dynamic styles, escape hatches, single source of styles
- `topics/css-grid.md`: CSS Grid: mental model, tracks, fr, alignment, areas, fluid grids, subgrid and recipes
- `topics/css-selectors-and-debugging.md`: Selectors, pseudo-classes/elements, combinators, :has and browser debugging
- `topics/css-transforms-transitions-and-performance.md`: Transforms, transitions, keyframes, fill modes, animation performance, 3D and rendering contexts, ecosystem
- `topics/css-units-variables-and-fluid-values.md`: Units, CSS variables, calc, viewport units, clamp and fluid typography/design
- `topics/easing-and-springs.md`: Timing functions: built-in easings, custom cubic-bezier curves, use cases, spring physics, linear() easings and their limits
- `topics/filters-shadows-and-radius.md`: Filters, backdrop filters, border-radius (nested, circular), box shadows and shadow design
- `topics/flexbox.md`: Flexbox: axes, alignment, grow/shrink/basis, wrapping, gaps, ordering and recipes
- `topics/flow-layout.md`: Flow layout: block/inline, width and height algorithms, margin collapse
- `topics/images-and-media.md`: Images and media: img sizing, object-fit, aspect-ratio, responsive images, backgrounds, images in flexbox
- `topics/javascript-primer.md`: Modern JavaScript for React: expressions, arrow functions, destructuring, modules, array methods, truthiness, logical operators, mutation, rest/spread, timers, async/await, fetch and HTTP
- `topics/layout-animations-with-motion.md`: Layout animations with Motion (Framer Motion): basics, layout prop, shared layout (layoutId), layout groups, accessibility, disabling in Next, troubleshooting
- `topics/overflow-and-hidden-content.md`: Overflow, scroll containers, horizontal scrollburglars and hiding content
- `topics/particles-and-keyframe-techniques.md`: Particle effects and keyframe techniques: generation and cleanup, containment, partial/dynamic keyframes, polar dispersion, distribution, lerp, juice, React
- `topics/pointer-and-scroll-interactions.md`: Cursor and scroll interactions: pointer tracking and perf, googly eyes with springs, SVG cursor mapping, wipe effects, animation-timeline, scroll-triggered animations, parallax, smooth scrolling, sticky blocker
- `topics/positioned-layout.md`: Positioned layout: relative, absolute, fixed, sticky, containing blocks, stacking contexts and z-index
- `topics/react-component-api-design.md`: Component API design: spectrum of components, prop delegation and conflicts, delegating styles, forwarding refs, polymorphism, compound components, slots
- `topics/react-context-modals-and-portals.md`: Context and provider components, modals (focus, escape, a11y), unstyled libraries, portals
- `topics/react-fundamentals-jsx-and-components.md`: React fundamentals: JSX, expression slots, components, props, children, fragments, app structure
- `topics/react-happy-practices-reducers-and-immer.md`: Happy practices: elements vs instances, deriving state, lifting content up, single source of truth, least privilege, useReducer, Immer, error boundaries
- `topics/react-hooks-effects-and-data-fetching.md`: Hooks: rules of hooks, useId, refs, useEffect lifecycle/cleanup/stale closures/strict mode, custom hooks, data fetching
- `topics/react-lists-keys-and-conditional-rendering.md`: Rendering lists and conditionals: map, keys (generation, gotchas, leveraging), &&/ternary, range utility
- `topics/react-performance-and-memoization.md`: Why React re-renders, React.memo, useMemo, useCallback, alternatives, React Compiler, context performance
- `topics/react-projects-and-interview-challenges.md`: Projects (Wordle, Toast, MDX blog) and interview-style challenges: recurring decisions and solution walkthroughs
- `topics/react-server-rendering-nextjs-and-suspense.md`: Full-stack React: SSR/hydration, Server Components, Next.js App Router, SSR gotchas, routing, rendering strategies, cache, Suspense, lazy loading, dark mode
- `topics/react-state-events-and-forms.md`: State and events: useState, the render loop, async updates, props vs state, complex/immutable state, lifting state, forms and data binding, global state tools
- `topics/react-tooling-and-project-setup.md`: Tools of the trade and project setup: terminal, npm, Prettier, ESLint, Babel, webpack, meta-frameworks, creating/building/deploying Next apps, local dev server
- `topics/responsive-css-and-queries.md`: Responsive CSS: mobile viewport, media/container/feature queries, breakpoints
- `topics/scrolling-focus-and-ux-details.md`: UX details: clip-path shapes, optical alignment, mobile UX, pointer-events, smooth scroll, scroll snap, scrollbars, focus styles
- `topics/svg-animation-masks-and-react.md`: Animating SVG: CSS vs JS vs Motion, <use>, self-drawing strokes, masks, the wider SVG world, SVG in React
- `topics/svg-fundamentals.md`: SVG fundamentals: shapes, strokes and fills, viewBox, paths and arcs, transforms in SVG
- `topics/typography-and-text-layout.md`: Typography: text rendering, overflow/wrapping, print-style layouts, columns, floats, text styling
- `topics/view-transitions.md`: View Transitions API: syntax, matrix transforms, classes, interrupts, different elements, cross-document transitions, gotchas, React integration
- `topics/web-fonts-and-icons.md`: Font stacks, web fonts, font-display loading UX, optimisation, variable fonts, icons
