# Focus, pointer, scrolling and polish reference (jwc-css-styling, detail-1..6)

Lesson sources: harvest-project KB (not bundled). Topic note: `jwc-course-notes/topics/scrolling-focus-and-ux-details.md`. Hover and
scroll *motion*: `jwc-animation`.

## detail-1 Focus

```css
a:focus-visible, button:focus-visible { outline-color: hotpink; outline-offset: 4px; }
form:focus-within { transform: translateY(-4px); box-shadow: var(--elev-2); }
.visible-sibling:has(+ .native:focus),            /* or ${Native}:focus + & */
.native:focus + .visible-sibling { outline: 1px dotted #212121; outline: 5px auto -webkit-focus-ring-color; }
```
- Browsers already draw rings only on `:focus-visible`, so mouse users never
  see them on buttons/links; `outline: none` leaves keyboard, switch and
  voice users lost. Remove only when replacing with a higher-contrast
  indicator. [src: css-for-js/09-little-big-details/11.01-focus-visible]
- Text inputs still show the ring on mouse click, and should: you need to
  see where you are typing. Do not suppress it to match buttons.
  [src: css-for-js/09-little-big-details/11.01-focus-visible]
- Theme with `outline-color`/`outline-offset`; a solid `outline-style` via
  the shorthand looks like a border nobody recognises as focus. Chrome
  honours `outline-color` on focus rings, Firefox/Safari ignore it, so the
  default is the fallback. [src: css-for-js/09-little-big-details/11.03-focus-outlines#customizing-focus-outlines]
  [src: css-for-js/03-components/12-button#exercise]
- `:focus-within` for container state (no `:hover-within`); `:has` variant
  in select-3. [src: css-for-js/09-little-big-details/11.02-focus-within#in-practice]
- Hidden native control: the two-line outline on the visible sibling; the
  invalid WebKit value falls back to the dotted line elsewhere.
  [src: video:502715607@20:04]
- macOS Safari/Firefox skip links when tabbing by default; tests look broken.
  [src: css-for-js/09-little-big-details/11.02-focus-within]
- Conflict: earlier modules style `:focus` and `:hover` together; Module 9
  says `:focus-visible`. Use `:focus-visible` for rings.

## detail-2 Tap targets and pointer events

```css
.btn { position: relative; }
.btn::after { content: ''; position: absolute; inset: -8px; }
/* auto-pad only small controls */
.btn::after { --min: 44px; top: min(0px, calc((100% - var(--min)) / 2)); bottom: min(0px, calc((100% - var(--min)) / 2));
              left: min(0px, calc((100% - var(--min)) / 2)); right: min(0px, calc((100% - var(--min)) / 2)); }

.pushable { -webkit-tap-highlight-color: transparent; user-select: none; }   /* sparingly */

.toast-host { position: fixed; inset: auto 0 0; pointer-events: none; }
.toast { pointer-events: auto; }
```
- 44x44 minimum for coarse pointers; visual size and tap size are
  independent; prefer the explicit pixel version unless the team likes the
  `min()` trick. [src: css-for-js/09-little-big-details/06-mobile-ux#increasing-target-sizes]
- Tap flash and long-press selection are usability aids; strip them only on
  controls with strong press feedback.
  [src: css-for-js/09-little-big-details/06-mobile-ux#tap-rectangles-and-text-selection]
- `pointer-events: none` passes clicks through a wrapper while children opt
  back in; remove the wrapper when layout allows. A button with
  `pointer-events: none` is still focusable and selectable: not `disabled`.
  [src: css-for-js/09-little-big-details/07-pointer-events#disabling-pointer-events]
- Catalog QA: verify hover gating (jwc-css-layout responsive-4) in a touch
  context (`hover: none` emulation or a phone); with a mouse it is
  invisible. An ungated `:hover` stays painted after a tap, a gated one does
  not.

## detail-3 Scrolling

```css
@media (prefers-reduced-motion: no-preference) { html { scroll-behavior: smooth; } }
h2   { scroll-margin-top: 6rem; }
html { scrollbar-gutter: stable; }        /* not inherited: repeat on key scroll containers */
img  { aspect-ratio: 16 / 9; width: 100%; }  /* or width/height attributes from the data */
```
```js
el.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
```
- Smooth scroll is a subconscious continuity cue; no custom duration/easing,
  never scroll-jacking (cannot feel right across mouse, trackpad, touch).
  `scroll-behavior` on `html` also makes `window.scrollTo` smooth.
  [src: css-for-js/09-little-big-details/10.01-smooth-scrolling]
  [src: css-for-js/09-little-big-details/10.01-smooth-scrolling#customizing-the-scroll-behavior]
  [src: css-for-js/09-little-big-details/10.01-smooth-scrolling#accessing-in-javascript]
- SPA: route changes reset scroll from JS and become animated; opt in per link
  with a component rendering a real `<a href="#id">` (new-tab and no-JS
  still work) that `preventDefault`s and calls `scrollIntoView`.
  [src: css-for-js/09-little-big-details/10.01-smooth-scrolling#spa-trouble]
- `scroll-margin-top` sets the resting offset for any scroll-into-view.
  [src: css-for-js/09-little-big-details/10.04-scroll-optimization#scroll-margin]
- Catalog QA: a fragment link inside a nested scroller scrolls every
  scrollable ancestor too, so an in-box table of contents moves the page;
  `scroll-margin-top` fixes only the inner offset. Scroll the inner
  container from JS (`scrollTo`) when the page must stay put.
- Catalog QA: verify a scroll lock by measuring element rects, not
  `clientWidth`: with `scrollbar-gutter: stable` plus `overflow: hidden` the
  layout stays still while `clientWidth` grows by the scrollbar (~15px).
- Conflict: the lesson body teaches `overflow-y: scroll` on `body`; the 2026
  update recommends `scrollbar-gutter: stable` (93% support). Prefer the
  gutter; the legacy trick makes `body` a scroll container and can lose
  scroll position after fullscreen video; watch `position: fixed` oddities.
  [src: css-for-js/09-little-big-details/10.04-scroll-optimization#avoiding-scroll-based-layout-shifts]
- Images start 0x0 without dimensions; store intrinsic sizes with the data,
  fall back to a fixed box + `object-fit: cover`; consider loading related
  sections as a group behind one spinner.
  [src: css-for-js/09-little-big-details/10.04-scroll-optimization#fixed-image-sizes]
  [src: css-for-js/09-little-big-details/10.04-scroll-optimization#grouped-loading]

## detail-4 Scroll snap and scrollbars

```css
.carousel { display: flex; gap: 16px; overflow: auto; scroll-snap-type: x mandatory; }
.carousel > * { flex: 0 0 80%; scroll-snap-align: center; }   /* peeks of neighbours */

@media (pointer: fine) {
  html { scrollbar-color: var(--thumb) var(--track); scrollbar-width: thin; }
  ::-webkit-scrollbar { width: 10px; background: var(--track); }
  ::-webkit-scrollbar-thumb { background: var(--thumb); border: 2px solid var(--track); border-radius: 5px; }
}
```
- The snap container must be the element that scrolls; `proximity` snaps only
  near a point; in a sandbox iframe click into the pane first.
  [src: css-for-js/09-little-big-details/10.02-scroll-snapping#implementation]
  [src: video:592792181@1:15]
- WebKit styling resets the native look (restore with borders/radius);
  `scrollbar-color` was Firefox-only when written, so keep both and recheck
  support; iOS ignores it and touch overlays are already unobtrusive. Theme to
  blend in, never to decorate; a loud or hidden bar is mistaken for a border.
  [src: css-for-js/09-little-big-details/10.03-scrollbar-colors#changing-colors]
  [src: css-for-js/09-little-big-details/10.03-scrollbar-colors#mobile-scrollbar-styles]
  [src: css-for-js/09-little-big-details/10.03-scrollbar-colors]

## detail-5 clip-path

```css
.tip   { clip-path: polygon(0% 100%, 50% 0%, 100% 100%); }
.shape { clip-path: polygon(0 50%, 50% 0, 100% 50%, 50% 100%); transition: clip-path 250ms; will-change: transform; }
.shape:hover { clip-path: polygon(0 0, 100% 0, 100% 100%, 0 100%); }
@keyframes unfurl {
  from { transform: translateY(-10px); clip-path: polygon(0 0, 100% 0, 100% 0, 0 0); }
  to   { transform: translateY(0);     clip-path: polygon(0 0, 100% 0, 100% 100%, 0 100%); }
}
.reveal { clip-path: circle(0% at 50% 50%); }
```
- Points from the top-left origin in drawing order, auto-closed; wrong order
  gives an hourglass (the lesson's own example was corrected). Layout box is
  unchanged, like `transform`. [src: css-for-js/09-little-big-details/08-clip-path]
  [src: video:591690093@2:01]
- Equal point counts to interpolate; repeat a point to morph (square to play
  triangle); `will-change: transform` for a layer, not `will-change: clip-path`.
  [src: css-for-js/09-little-big-details/08.01-animated-clip-path]
- `circle()`/`ellipse(xr yr at x y)` for off-centre and growing cuts.
  [src: css-for-js/09-little-big-details/08.02-round-shapes]
- Shadow: `drop-shadow` on a wrapper (shadow-3).
  [src: css-for-js/09-little-big-details/08.03-with-shadows]
- Rising nav link: an `aria-hidden` absolute duplicate in the hover colour,
  clipped to zero height, link `position: relative; display: block` (inline
  magic space misaligns the copies); quick in, slow out. Subtle fills are
  the author's judgement call on reduced-motion; gate non-trivial motion.
  [src: css-for-js/09-little-big-details/08.04-exercises#rising-nav-link]
  [src: video:588546972@2:11] [src: video:588546972@5:17]

## detail-6 Optical alignment

1. Zoom to 100% (browser and Figma), measure from the glyph edge with a
   pixel-measure tool, compare with the design's gap.
2. Cancel the difference with a negative margin (46px measured vs 32px
   intended = -14px; subtract the design file's own gap too). Large text
   needs it; body copy usually does not.
3. Nudge badges/icons with `transform: translate` (a `ShiftBy` wrapper);
   margins change layout, transforms do not.
4. Strict 4/8/12 scales cannot be optically aligned; step off the scale where
   it matters. `text-box-trim` is the coming fix.
[src: css-for-js/09-little-big-details/09-optical-alignment]
[src: css-for-js/09-little-big-details/09-optical-alignment#translating-designs]
[src: css-for-js/09-little-big-details/09-optical-alignment#utility-components]
[src: css-for-js/09-little-big-details/09-optical-alignment#reconciling-optical-alignment-and-design-tokens]
[src: video:594790326@3:19] [src: video:594790326@4:36]

Floating label (video archive): `input:placeholder-shown + label` vs focus,
label `position: absolute` with explicit `top`/`left` inside a
`position: relative` wrapper, input `flex: 1`; no magic offsets.
[src: video:547240639@4:15] [src: video:547240639@8:59]
