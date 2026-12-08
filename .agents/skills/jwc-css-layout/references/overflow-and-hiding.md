# Overflow, scroll containers, scrollburglars, hidden content (jwc-css-layout)

Source note: `jwc-course-notes/topics/overflow-and-hidden-content.md`. Rules:
overflow-1..5.

## Mental model

- Overflow is content that does not fit the content box; `visible` spills
  and layout ignores it. `scroll|auto|hidden` all create a scroll container
  ("bigger inside than outside"); `hidden` is `scroll` without bars, which
  is why focusing a link inside still scrolls it. Setting either axis to a
  non-visible value makes a scroll container for both.
  [src: css-for-js/02-rendering-logic-2/14-overflow] [src: css-for-js/02-rendering-logic-2/14.1-scroll-containers]
- A scroll container scrolls only when its inner size exceeds the outer;
  with an unconstrained height it just grows.
  [src: css-for-js/02-rendering-logic-2/14.1-scroll-containers#workaround]
- `overflow: clip` trims like `hidden` without a scroll container: one
  axis only is possible, `sticky` survives, but focused elements are not
  scrolled into view. Supported everywhere since late 2022.
  [src: css-for-js/02-rendering-logic-2/14.1-scroll-containers#overflow-clip]
- A scroll container contains only descendants it is the containing block
  for; absolute children anchored higher are neither clipped nor scrolled
  and can widen the document. [src: video:634784098@3:15]
- `position: fixed` is contained only by the initial containing block, so
  it neither triggers a parent's scrollbar nor is hidden by its
  `overflow: hidden` (an ancestor `transform` changes that, position-4).
  [src: css-for-js/02-rendering-logic-2/14.3-positioned-layout#fixed-positioning]

## Choosing a value (overflow-1, overflow-2)

```css
.panel { max-height: 20rem; overflow: auto; }      /* bars only when needed */
.feed  { max-height: 20rem; overflow-y: scroll; }  /* reserve the bar, no jolt */
.hero  { overflow-x: clip; }                       /* one axis, no scroll container */
.row   { overflow-x: auto; position: relative; }   /* so absolute children scroll with it */
```

- `auto`'s appearing bar shrinks the content box ~15px.
  [src: css-for-js/02-rendering-logic-2/14-overflow#auto]
- Legit `hidden`: ellipsis truncation and cropping decorative shapes that
  would add a horizontal bar; always add a comment.
  [src: css-for-js/02-rendering-logic-2/14-overflow#hidden]
- Legacy workaround when `clip` is unavailable: put the overflow on a new
  taller outer wrapper with no fixed height, so it only grows and never
  gets a vertical bar. [src: css-for-js/02-rendering-logic-2/14.1-scroll-containers#workaround]
- `hidden` vs `clip` conflict: videos predate `clip`; lessons prefer
  `clip` for cosmetic cropping and backstops, `hidden` where a scroll
  container is wanted. [src: css-for-js/05-responsive-css/13-scrollburglars#exercise-3-blog-example]

## Horizontal rows and truncation (overflow-3)

```css
/* Edge-to-edge scroll row inside a 24px-padded card */
.row { overflow-x: auto; white-space: nowrap; margin: 0 -24px; padding: 0 24px; }

/* One-line tag list with an ellipsis on the last tag */
.tags { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; padding-block: 4px; }
.tags > li { display: inline; }
.tags > li:not(:last-of-type) { margin-right: 8px; }
```

- Inline items wrap like words; `nowrap` forbids the break so the overflow
  occurs. A couple of px less end padding gives an optical buffer.
  [src: css-for-js/02-rendering-logic-2/14.2-horizontal-overflow] [src: video:496973149@4:06]
- Flex does not expect truncation; inline padding bleeds vertically, so
  pad the clamped parent. `overflow: hidden` clips both axes.
  [src: css-for-js/06-typography-and-media/19-workshop-solution#exercise-4-tag-overflow] [src: video:558765730@3:00]

## Scrollburglars (overflow-4)

```css
html { overflow-x: clip; }                    /* backstop; hidden would kill sticky */
.prose img { max-width: min(28rem, 100%); }   /* two limits, no media query */
```

- Usual suspects: `width: 100vw` (`vw` ignores the desktop scrollbar, ~15px
  of overflow; blocks already fill the parent, so use `width: auto` or
  `100%`); a fixed width wider than the parent; an unconstrained image or
  video (`max-width: min(X, 100%)`); a long unbroken word; elements pulled
  out with negative margins or negative `left`/`right` (clip the section
  with `overflow: clip`).
  [src: css-for-js/05-responsive-css/11-viewport-units#the-desktop-scrollbar-issue] [src: css-for-js/05-responsive-css/13-scrollburglars]
- Reproduce on a real narrow viewport; emulators may not allow sideways
  scrolling. [src: video:539866636@0:00]
- Locate: scroll right, hover candidates in devtools, delete sections
  (Ctrl+Z) until the bar vanishes; a console snippet listing elements wider
  than the viewport finds many cases; Firefox and Polypane highlight scroll
  containers. [src: css-for-js/05-responsive-css/13-scrollburglars#exercise-3-blog-example]
- A `fixed` element follows the sideways scroll, so it looks guilty;
  remove it to verify. [src: video:634784098@0:47]
- Negative margins from page builders extend the box; with no overflow
  set the page widens to include it. [src: video:539660514@2:30]
- Apply the clip on a full-viewport-width ancestor (`main`), not on a
  padded or max-width child. [src: video:541321717@0:48]
- Visually-hidden spans inside a scroller that is not positioned stay put
  and widen the page; make the scroller `position: relative`.
  [src: video:634784098@5:40]

## Hiding content (overflow-5)

```css
.visually-hidden {
  position: absolute; overflow: hidden; clip: rect(0 0 0 0);
  height: 1px; width: 1px; margin: -1px; padding: 0; border: 0;
}
```

```html
<button><Icon /><span class="visually-hidden">Open menu</span></button>
<a href="/">Go Home <span aria-hidden="true">Go Home</span></a>
```

- `display: none`: gone from layout, focus and screen readers; swap
  mobile/desktop variants in CSS, not JS viewport hooks (SSR-unfriendly);
  hidden elements still cost memory, so render many heavy items
  conditionally, but keep them in the DOM if you will fade them in.
  [src: css-for-js/02-rendering-logic-2/18-hidden-content#display-none]
- Catalog QA: content inside a closed `<details>` is not focusable either
  (`content-visibility: hidden`), so a menu in a closed `<details>` and the
  `display: none` wide nav both leave the tab order (catalog demo
  mobile-first-swap); focus and tab-order audits must skip them.
- `visibility: hidden` keeps the space; a child can opt back in with
  `visibility: visible`. [src: css-for-js/02-rendering-logic-2/18-hidden-content#visibility-hidden]
- `opacity: 0` elements are still clickable, selectable and tabbable.
  [src: css-for-js/02-rendering-logic-2/18-hidden-content#opacity]
- Prefer visually-hidden text to `aria-label` (translation tools skip
  it); check icon buttons regularly with a dev toggle that reveals the
  hidden text. [src: css-for-js/02-rendering-logic-2/18-hidden-content#hiding-from-screens] [src: video:496891624@4:27]
- `aria-hidden` does not remove links from the tab order; add `inert`.
  [src: css-for-js/02-rendering-logic-2/18-hidden-content#hiding-from-screen-readers]
- Keyboard-navigable option sets: radio inputs, not dozens of buttons.
  [src: css-for-js/02-rendering-logic-2/20-character-workshop-solution#exercise-3-overflow]
