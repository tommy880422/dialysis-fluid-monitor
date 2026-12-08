---
topic: layout-animations-with-motion
title: "Layout animations with Motion (Framer Motion): basics, layout prop, shared layout (layoutId), layout groups, accessibility, disabling in Next, troubleshooting"
courses: [joy-of-react, wham]
lessons:
  - joy-of-react/07-framer-motion/01-framer-motion
  - joy-of-react/07-framer-motion/02-framer-motion-basics
  - joy-of-react/07-framer-motion/02.01-basics-exercises
  - joy-of-react/07-framer-motion/03-layout-animations
  - joy-of-react/07-framer-motion/03.01-layout-exercises
  - joy-of-react/07-framer-motion/04-layout-id
  - joy-of-react/07-framer-motion/04.01-layout-groups
  - joy-of-react/07-framer-motion/04.02-shared-layout-exercises
  - joy-of-react/07-framer-motion/04.03-reading-list
  - joy-of-react/07-framer-motion/05-accessibility
  - joy-of-react/07-framer-motion/05.01-disabling-in-next-js
  - joy-of-react/07-framer-motion/06-troubleshooting
  - wham/motion-and-react/01-intro
  - wham/motion-and-react/02-framer-motion-basics
  - wham/motion-and-react/02.01-basics-exercises
  - wham/motion-and-react/03-layout-animations
  - wham/motion-and-react/03.01-layout-exercises
  - wham/motion-and-react/04-layout-id
  - wham/motion-and-react/04.01-layout-groups
  - wham/motion-and-react/04.02-shared-layout-exercises
  - wham/motion-and-react/04.03-reading-list
  - wham/motion-and-react/05-accessibility
  - wham/motion-and-react/05.01-disabling-in-next-js
  - wham/motion-and-react/06-troubleshooting
videos: [842206820, 842257467, 842313165, 842898535, 842657937, 843518165, 843041277, 843541425, 843899834, 843918740, 844011540, 844059518, 844706175, 845082558]
related: [view-transitions, animation-design-and-accessibility, easing-and-springs, svg-animation-masks-and-react]
skill: jwc-animation
status: draft
---

# Layout animations with Motion (Framer Motion)

The WHAM module "Motion and React" republishes the Joy of React bonus
module (10 of 12 lessons identical apart from cross-links, all 14 videos
shared). Citations point at the Joy of React copy; WHAM is cited only
where its text diverges (the intro and the Toasty editor's note).

## Mental model

- CSS transitions interpolate *numbers* (`opacity`, `width`). They cannot
  animate a change of layout mode or layout property (`justify-content`,
  `position: absolute` + `inset`), and they cannot animate DOM changes such
  as an element moving to another parent or a list being reordered. That
  gap is what Motion's layout animations fill.
  [src: joy-of-react/07-framer-motion/01-framer-motion]
  [src: wham/motion-and-react/01-intro]
- The library was renamed from Framer Motion to Motion in late 2024; the
  API is unchanged, only the import moved to `motion/react`. Videos still
  say "framer-motion". [src: joy-of-react/07-framer-motion/01-framer-motion]
- `motion.<tag>` is a proxy-backed wrapper around any DOM or SVG element
  that forwards every normal attribute and adds the `animate`, `initial`,
  `transition`, `layout` and `layoutId` props. Everything it animates ends
  up as a CSS `transform` driven from JavaScript, which is why spring
  physics (its default) are possible.
  [src: joy-of-react/07-framer-motion/02-framer-motion-basics]
  [src: video:842206820@2:32]
- `layout` works by measuring the element's box before and after a React
  re-render, computing the size/position delta, and tweening it with
  `translate` and `scale` ("layout projection", a successor of FLIP). The
  element is effectively treated as a *texture*: whatever is inside it gets
  stretched with it. [src: joy-of-react/07-framer-motion/03-layout-animations]
  [src: video:842898535@2:22] [src: video:842898535@3:38]
- Motion only knows about *boxes* (bounding rectangles), never about the
  characters inside a paragraph. Any distortion or "snap" you see is a box
  whose rectangle changed in a way Motion could not see or cancel.
  [src: joy-of-react/07-framer-motion/03-layout-animations]
  [src: video:842898535@7:03]
- `layoutId` creates the *illusion* of one element from several DOM nodes
  that mount and unmount: the new node is positioned where the old one was
  and glides to its resting spot. A shared `layoutId` must be the same
  across the nodes that play one element and unique across everything else
  on the page. [src: joy-of-react/07-framer-motion/04-layout-id]
  [src: video:843041277@2:08]
- Two data-modelling styles for shared-element lists: *fungible* (derive N
  interchangeable items from counts; an hourglass of sand) and
  *non-fungible* (an array of objects with their own ids and status).
  Pick by whether users act on individual items.
  [src: joy-of-react/07-framer-motion/04.01-layout-groups#two-different-approaches-fungible-and-non-fungible]
- View Transitions solve a similar problem but do not handle interrupts
  (a mid-transition layout change teleports the element) and still lack
  full browser support; treat them as complementary. Motion for complex,
  interruptible interactions; View Transitions for simpler and
  cross-document cases. [src: joy-of-react/07-framer-motion/03-layout-animations]
  [src: wham/motion-and-react/01-intro]

## Rules of thumb

### Basics: animate, initial, transition

1. Follow the standard Motion flow every time: import `motion`, swap the
   DOM node for `motion.x`, set `transition`, decide `initial`, then
   describe the change with either `animate` (explicit values) or `layout`
   (let CSS/layout changes drive it). Why: this is the whole mental
   checklist; most "it doesn't animate" bugs are one missing step.
   [src: joy-of-react/07-framer-motion/02-framer-motion-basics]
   [src: video:842206820@6:24]
2. Stay with `type: 'spring'` and tune `stiffness`/`damping` rather than
   switching to `type: 'tween'` with an easing. Why: springs give fluid,
   life-like motion that Bezier curves cannot match; high stiffness with
   high damping gets you a quick-but-no-overshoot feel, damping 0 bounces
   forever, damping 100 moves through molasses.
   [src: joy-of-react/07-framer-motion/02-framer-motion-basics]
   [src: video:842206820@3:49]
3. Set `initial={false}` on anything whose first render should not play
   an enter animation (toggles restored from saved state, hover backdrops,
   anything with `animate` that reflects persisted state). Why: `animate`
   animates *to* its value on mount by default, so a toggle that starts
   "on" visibly flips on page load.
   [src: joy-of-react/07-framer-motion/02-framer-motion-basics]
   [src: video:842257467@1:46]
4. When migrating a CSS transition to Motion, delete the CSS
   `transition`/`transform` for that property. Why: otherwise the browser
   re-transitions every intermediate value JS writes, producing a laggy,
   doubled animation. [src: video:842257467@0:49]
5. Use a spring parameter chooser instead of guessing numbers, and when a
   custom spring visibly "snaps" at the very end, add `restDelta: 0.01`.
   Why: springs have no duration; the library stops when the value is
   within `restDelta` of its target, and a custom spring can end up with a
   threshold coarse enough to see. [src: video:842313165@2:06]
   [src: video:842313165@3:22] [src: video:842313165@5:38]
6. Give entering and exiting states different spring settings when the
   feel should differ (e.g. a quick exit, a lethargic entrance); the
   `transition` prop can be computed from state. Why: one physics config
   rarely suits both directions.
   [src: joy-of-react/07-framer-motion/02.01-basics-exercises#springy-toasty]
7. With styled-components, compose instead of fighting: `styled(motion.button)`,
   or `as={isAnimated ? motion.button : 'button'}` to opt in per instance.
   Why: `motion.x` is a component like any other, so composition works and
   keeps non-animated instances cheap.
   [src: joy-of-react/07-framer-motion/02-framer-motion-basics]

### The layout prop

8. Reach for `layout` whenever the change is a layout or alignment change
   (flex `justify-content`, grid placement, `position` swap, class toggle)
   rather than computing an `x`/`y` offset for `animate`. Why: a layout
   animation stays correct when the parent's size or ratio changes; a
   hard-coded `x: '100%'` toggle breaks as soon as the track is wider or
   narrower than two balls.
   [src: joy-of-react/07-framer-motion/03.01-layout-exercises#toggle-revisited]
   [src: video:842657937@0:00]
9. Wrap text (and other content) inside a `layout` element in its own
   nested `motion` element with `layout="position"`. Why: the parent is
   scaled like an image, so its children stretch; the nested element
   applies the inverse scale and cancels the distortion. Also pick the
   right value: `"position"` translates only, `"size"` scales only, `true`
   does both. [src: joy-of-react/07-framer-motion/03-layout-animations]
   [src: joy-of-react/07-framer-motion/06-troubleshooting#stretchedwarped-text]
   [src: video:842898535@4:53]
10. Shrink-wrap text nodes around their characters (flex parent with
    `justify-content: center`, or `width: fit-content`) before centering
    them. Why: Motion tracks the paragraph's box, not the glyphs; a block
    `<p>` that spans the container changes width between states and the
    text appears to slide in from the side.
    [src: joy-of-react/07-framer-motion/03-layout-animations]
    [src: joy-of-react/07-framer-motion/06-troubleshooting#text-snapping-on-start]
    [src: video:842898535@7:03]
11. Copy the same `transition` object onto every nested `motion` element
    (keep it in a module-level constant). Why: transition settings are not
    inherited, so parent and child animate on different springs and the
    child "dances" or lags behind.
    [src: joy-of-react/07-framer-motion/03-layout-animations]
    [src: joy-of-react/07-framer-motion/06-troubleshooting#jiggling-elements]
    [src: video:842898535@8:20] [src: video:844706175@3:50]
12. Make every sibling that must move together a `motion` element too
    (e.g. a delete button next to a `layoutId` image gets
    `layout="position"`). Why: plain siblings jump to their new spot
    instantly while the animated one glides, so buttons appear to snap or
    vanish. [src: joy-of-react/07-framer-motion/04.03-reading-list]
    [src: video:844706175@3:50]
13. Drive layout from React state as plain CSS (inline `style`, class
    toggles) and let `layout` observe it; a non-motion parent whose
    inline height changes will still animate its motion children.
    Why: the point of layout animation is that you keep writing normal
    CSS and Motion diffs the result.
    [src: joy-of-react/07-framer-motion/03.01-layout-exercises#flex-demo]
    [src: video:845082558@1:05]

### Shared layout: layoutId and LayoutGroup

14. Build `layoutId` from `React.useId()` plus an item identifier
    (`${id}-${index}`), never a bare number or a hard-coded string. Why:
    `0` is falsy and silently sets no id; plain numbers or fixed strings
    collide across component instances and unrelated components, making
    elements fly between things that should not be linked.
    [src: joy-of-react/07-framer-motion/04-layout-id]
    [src: joy-of-react/07-framer-motion/04.01-layout-groups]
    [src: joy-of-react/07-framer-motion/06-troubleshooting#invalid-layout-ids]
    [src: video:843541425@7:23]
15. Use the exact same value for `key` and `layoutId`. Why: when they
    differ (e.g. index as key), items blink out of existence
    mid-transition; the `layoutId` is also the more precise identity, so
    it is the better key anyway.
    [src: joy-of-react/07-framer-motion/04.01-layout-groups]
    [src: joy-of-react/07-framer-motion/06-troubleshooting#disappearing-elements]
    [src: video:843541425@8:40]
16. When several shared elements move in one render, wrap the component's
    whole return in `<LayoutGroup>`. Why: by default each element is
    measured independently, so removing the first shifts the others before
    they are measured and they bunch up at the start; a group measures
    them together. Precision is not required; wrapping extra markup is fine.
    [src: joy-of-react/07-framer-motion/04.01-layout-groups]
    [src: joy-of-react/07-framer-motion/06-troubleshooting#teleporting-elements]
    [src: video:843541425@11:15] [src: video:844059518@1:15]
17. Move `border-radius` (and a single `box-shadow`) out of CSS and into
    `initial={{ borderRadius: N }}` on any shared element whose size
    changes. Why: scale transforms squash corners into ovals; Motion will
    counter-animate the radius each frame, but only if told explicitly,
    because per-frame radius updates are costlier than transforms.
    `initial` sets the value without an enter animation.
    [src: joy-of-react/07-framer-motion/04-layout-id]
    [src: joy-of-react/07-framer-motion/06-troubleshooting#twitchy-corners]
    [src: video:843041277@4:26]
18. For a sliding hover backdrop across sibling items, lower the hovered
    item's `z-index` (e.g. 1 vs 2) so it steps *behind* its siblings. Why:
    positioned siblings stack in DOM order, so a backdrop spawned in a
    later item covers the previous item's text as it starts.
    [src: joy-of-react/07-framer-motion/04-layout-id]
    [src: video:843041277@7:01]
19. Choose the data model before the animation: fungible (counts +
    `range(start, end)` so ids stay globally consistent across containers)
    when items are interchangeable, non-fungible (objects with
    `crypto.randomUUID()` ids and a status) when users act on specific
    items. Why: each `layoutId` must identify one logical item across
    containers; two containers both counting from 0 link the wrong pairs.
    [src: joy-of-react/07-framer-motion/04.01-layout-groups#two-different-approaches-fungible-and-non-fungible]
    [src: video:843541425@4:47] [src: video:843899834@1:16]
20. Reorder on transfer: filter the moved item out of the array, then
    `unshift` or `push` it so it lands at the start/end of its new group
    (processed to the start, reverted to the end; a book joins the end of
    the list and returns to the end of the grid). Why: a `map` that only
    flips `status` preserves the original index, so items jump back into
    the middle and the whole group shuffles.
    [src: joy-of-react/07-framer-motion/04.02-shared-layout-exercises#finishing-our-non-fungible-widgetprocessor]
    [src: video:844011540@3:04] [src: video:844706175@5:07]
21. Stagger a group by varying physics per item (`damping: 40 + i * 5`,
    or stiffness) instead of `delay: i * 0.1`. Why: identical springs feel
    mechanical, and delays leave coins stuck mid-air when the user clicks
    quickly; per-item physics interrupt gracefully.
    [src: joy-of-react/07-framer-motion/04.02-shared-layout-exercises#coin-sorter]
    [src: video:844059518@2:34] [src: video:844059518@3:51]
22. Give the element making the big journey a slower spring than the ones
    shuffling a few pixels (e.g. stiffness 400 / damping 60 on the item
    entering the reading list, default elsewhere). Why: equal timing for
    unequal distances reads as artificial.
    [src: joy-of-react/07-framer-motion/04.03-reading-list]
    [src: video:844706175@2:35]
23. Skip `useId` for a `layoutId` that must be shared by two components
    (grid and list) when the page will never render that pair twice;
    otherwise lift `useId` to the common parent and pass it down. Why:
    global uniqueness protects against duplicate instances, which is a
    judgment call, not a law. [src: joy-of-react/07-framer-motion/04.03-reading-list]
    [src: joy-of-react/07-framer-motion/04.02-shared-layout-exercises#finishing-our-non-fungible-widgetprocessor]

### Accessibility and app setup

24. Wrap the whole app in `<MotionConfig reducedMotion="user">`, keep
    `@media (prefers-reduced-motion: no-preference)` around CSS
    transitions/keyframes, and test with the devtools emulation (Chrome
    command palette, "reduce", then reload the frame). Why: the OS setting
    does nothing on the web by itself and Motion does not respect it by
    default; with the config, elements teleport instead of gliding, and
    the UI must still read clearly that way. Use `useReducedMotion` only
    when you need an alternative animation (e.g. opacity) rather than none.
    [src: joy-of-react/07-framer-motion/05-accessibility]
    [src: joy-of-react/07-framer-motion/05-accessibility#emulating-prefers-reduced-motion]
    [src: joy-of-react/07-framer-motion/05-accessibility#going-deeper]
25. In the Next.js App Router, put `MotionConfig` in a tiny
    `'use client'` wrapper component (`RespectMotionPreferences`) and use
    it in the server `layout.js`; do not mark the root layout as a client
    component. Why: `MotionConfig` needs client hooks (and the package's
    `export *` trips the client boundary), but a client root layout drags
    everything into the bundle and loses the Metadata API.
    [src: joy-of-react/07-framer-motion/05.01-disabling-in-next-js]
26. Provide a keyboard path for pointer-only enhancements: mirror
    `onMouseEnter` on a non-interactive `<li>` with `onFocus` on its
    button, and reset on `onMouseLeave`/`onBlur` of the wrapper. Why:
    hover handlers on list items are invisible to keyboard users.
    [src: joy-of-react/07-framer-motion/04.03-reading-list]
    [src: video:845082558@8:05]

## Patterns

```jsx
// 1-3, 11. Shared spring constant, no enter animation
const SPRING = { type: 'spring', stiffness: 300, damping: 40, restDelta: 0.01 };
<motion.div initial={false} transition={SPRING} animate={{ y: open ? 0 : 60 }} />
```

```jsx
// 8-11. Layout animation with nested text that must not distort
<motion.div layout transition={SPRING} className={`box ${big ? 'big' : ''}`}>
  <motion.p layout="position" transition={SPRING}>Label</motion.p>
</motion.div>
/* .box { display: flex; justify-content: center; align-items: flex-start; } */
```

```jsx
// 14-17. Shared element across containers
const id = React.useId();
const layoutId = `${id}-${item.id}`;
<LayoutGroup>
  {inbox.map((item) => <motion.div key={layoutId} layoutId={layoutId} initial={{ borderRadius: 8 }} />)}
</LayoutGroup>
```

```jsx
// 18. Hover backdrop that follows the cursor
<li style={{ zIndex: hovered === slug ? 1 : 2 }}>
  {hovered === slug && <motion.div layoutId={id} className="backdrop" initial={{ borderRadius: 8 }} />}
</li>
```

```jsx
// 20. Move an item to the start/end of its new group
const rest = items.filter((it) => it.id !== id);
status === 'processed' ? rest.unshift({ id, status }) : rest.push({ id, status });
```

```jsx
// 24, 25. Reduced-motion config as a client wrapper for a server layout
'use client';
export default function RespectMotionPreferences({ children }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
```

## Gotchas

- `motion.div` breaks the "big component rule" (capitalised names) and
  still compiles, because a dotted tag cannot be HTML; the compiler
  knows it is a component. [src: joy-of-react/07-framer-motion/02-framer-motion-basics]
- `layoutId` implicitly opts into `layout`; you can drop the `layout` prop
  when `layoutId` is set. [src: video:843541425@3:32]
- Inspecting a nested `layout="position"` child shows its `scale` being
  animated; that is the inverse transform cancelling the parent's, not a
  bug. [src: joy-of-react/07-framer-motion/03-layout-animations]
- Spamming a button mid-transition pulls the rug from under the widgets;
  the course has no clean fix beyond a faster spring or briefly disabling
  the button. [src: joy-of-react/07-framer-motion/04.01-layout-groups]
- The in-course playgrounds disable hot reload because layout animations
  often break when code is swapped live; a "correct code that does not
  animate" situation in dev may be the same thing. Reload.
  [src: joy-of-react/07-framer-motion/03-layout-animations]
- Inline elements (`span`, `a`) cannot be transformed; give them
  `display: block` or nothing animates. If an unrelated DOM change
  triggers a layout animation, scope it with `layoutRoot`.
  [src: joy-of-react/07-framer-motion/06-troubleshooting#other-issues]
- The reading-list stack works by giving each `<li>` a fixed height and
  letting the cover overflow; the stack height formula
  `Math.max(50 - reverseIndex * 5, 10)` must be clamped or far-back items
  reach zero or negative height. [src: video:845082558@0:00]
  [src: video:845082558@4:32]
- Motion's vanilla-JS build did not have layout animations at the time of
  writing (beta for Motion+ members, April 2026); this feature is a React
  (and Vue) thing. [src: wham/motion-and-react/01-intro]

## Exercises worth redoing

- Toggle component: CSS transition to Motion spring, `initial={false}`.
  [src: joy-of-react/07-framer-motion/02.01-basics-exercises#toggle-component]
- Springy Toasty: tune a spring with the parameter chooser, `restDelta`,
  different enter/exit springs.
  [src: joy-of-react/07-framer-motion/02.01-basics-exercises#springy-toasty]
  [src: wham/motion-and-react/02.01-basics-exercises#toasty]
- Toggle, revisited: replace `animate` with flex `justify-content` +
  `layout`. [src: joy-of-react/07-framer-motion/03.01-layout-exercises#toggle-revisited]
- Flex demo: nested `layout="position"` to protect labels.
  [src: joy-of-react/07-framer-motion/03.01-layout-exercises#flex-demo]
- Shared-ids nav backdrop (lesson playground): `useId`, `initial`
  radius, `z-index` trick. [src: joy-of-react/07-framer-motion/04-layout-id]
- Widget processor (fungible and non-fungible), then finishing it with
  arrows and start/end ordering.
  [src: joy-of-react/07-framer-motion/04.01-layout-groups]
  [src: joy-of-react/07-framer-motion/04.02-shared-layout-exercises#finishing-our-non-fungible-widgetprocessor]
- Coin sorter with per-coin physics stagger.
  [src: joy-of-react/07-framer-motion/04.02-shared-layout-exercises#coin-sorter]
- Reading list, plus the stretch goal (dynamic stack heights, hover/focus
  expansion). [src: joy-of-react/07-framer-motion/04.03-reading-list]
  [src: joy-of-react/07-framer-motion/04.03-reading-list#stretch-goal-reading-list-optimizations]
- Emulate reduced motion on the toggle sandbox.
  [src: joy-of-react/07-framer-motion/05-accessibility#emulating-prefers-reduced-motion]

## Sources

- kb/courses/joy-of-react/07-framer-motion/01-framer-motion.md ... 06-troubleshooting.md (12 lessons)
- kb/courses/wham/motion-and-react/01-intro.md ... 06-troubleshooting.md (12 mirrored lessons; diffs: 01-intro rewritten, 02.01 Toasty editor's note, 05.01 Vite/Next.js wording)
- kb/videos/842206820.md, 842257467.md, 842313165.md, 842898535.md, 842657937.md, 843518165.md, 843041277.md, 843541425.md, 843899834.md, 843918740.md, 844011540.md, 844059518.md, 844706175.md, 845082558.md
