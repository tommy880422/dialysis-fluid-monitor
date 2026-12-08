# Browser-support notes (jwc-animation)

Dated 2026-10-22, from course text written between 2021 (css-for-js) and
2026 (WHAM). Percentages are the course's at time of writing; re-check on
caniuse before relying on them. Every feature below is used as a
progressive enhancement in the rules.

| Feature | Status when written | Fallback in the rules | Citation |
| --- | --- | --- | --- |
| `linear()` easing | Supported in all major browsers; Safari's 2017 `spring()` never spread. | `cubic-bezier` default on the token, overwritten inside `@supports (animation-timing-function: linear(0, 1))`. | [src: wham/02-svg/08.04-favourite-pattern#fallbacks-for-older-browsers] [src: wham/02-svg/08.03-linear-limitations#exploring-the-alternatives] |
| CSS trig (`cos()`, `sin()`) in `calc()` | All major browsers since March 2023. | None needed; JS helper if a reusable function is wanted (CSS `@function` was Chromium-only, April 2026). | [src: wham/01-particles/07-polar-coordinates] |
| Scroll-driven animations (`animation-timeline`, `animation-range`, `timeline-scope`) | ~85%, missing in Firefox; polyfill fails for SVG, `timeline-scope` and var-driven keyframes. | Default state acceptable without it; `@supports`. `animation-trigger` was in no browser. | [src: wham/03-advanced-interactions/05.01-animation-timeline] [src: wham/03-advanced-interactions/05.04-scroll-triggered-animations] |
| View Transitions, same-document | ~90% (Feb 2026); `match-element` ~86% (Apr 2026); `element.startViewTransition` only a proposal. | `if (document.startViewTransition)` guard, else run `updateDOM()`. | [src: wham/03-advanced-interactions/07-view-transitions] [src: wham/03-advanced-interactions/07.05-vt-interrupts] |
| View Transitions, cross-document | ~81%; same origin; element must be in the initial HTML. | Unsupported browsers navigate normally. | [src: wham/03-advanced-interactions/07.08-vt-route-transitions#limitations-with-cross-document-view-transitions] |
| React `<ViewTransition>` | Stable in React 19.3 (course dates it September 2026); earlier canary only. | Manual `document.startViewTransition` around `startTransition`. | [src: wham/03-advanced-interactions/07.09-vt-react#current-status] |
| `d: path()` transitions | ~79%, missing in Safari. | Motion `animate(path, { d: 'path("M ...")' })`. Motion 14.x needs the `path("...")` form (a bare string silently does nothing); verified against motion 14.6 in the catalog (catalog/src/demos/animation/svg-animation-masks-and-react/icon-morph); the lesson shows the older bare-string form. | [src: wham/02-svg/04-animated-svgs] [src: wham/animation-challenges/05-goopy-tip] |
| `sibling-index()` / `sibling-count()` | Not in Firefox. | Manual `--index` custom properties. | [src: wham/animation-challenges/06-sun-moon-toggle#solution] |
| Stacked keyframes on one property | iOS Safari 16 and older ran them in sequence. | Accept the cosmetic glitch (< 1% of users) or a wrapper element. | [src: wham/01-particles/12.01-tweaks] |
| `paint-order` on HTML text | Weaker support than in SVG. | Keep `-webkit-text-stroke` thin (~3px) so it stays legible when ignored. | [src: wham/02-svg/01.03-outlined-text#text-strokes-in-html] |
| CSS `shape()` | ~88%; SVG keeps filters, masks and an ecosystem. | Use SVG paths. | [src: wham/02-svg/03-paths] |
| Sub-pixel transform rendering | Chromium only. | Firefox: add `rotateZ(0.1deg)`. | [src: wham/01-particles/04.02-transform-benefits#smoother-motion] |
| `!important` over keyframe declarations | Only Firefox follows the spec. | Do not rely on it. | [src: css-for-js/08-animations/04-fill-modes] |
| `OffscreenCanvas` | Feature-detect with `'OffscreenCanvas' in window`. | Accept a blank canvas on old browsers; separate component. | [src: wham/04-canvas/10-canvas-in-react#offscreencanvas] |
| Motion layout animations outside React | Vanilla build lacked them (beta for Motion+, April 2026). | React (or Vue) only. | [src: wham/motion-and-react/01-intro] |
| `unitless` SVG lengths in CSS | Firefox ignores unitless `r`. | Always `px`. | [src: wham/02-svg/07-self-drawing] |
| Logical `0ms` durations | Fine for years; `0.01ms` was for old browsers. | Use `0ms`. | [src: wham/01-particles/11.01-accessibility-exercises#magic-wand-revisited] |
