---
topic: react-component-api-design
title: "Component API design: spectrum of components, prop delegation and conflicts, delegating styles, forwarding refs, polymorphism, compound components, slots"
courses: [joy-of-react]
lessons:
  - joy-of-react/04-component-design/00-introduction
  - joy-of-react/04-component-design/01-spectrum-of-components
  - joy-of-react/04-component-design/01.01-spectrum-exercises
  - joy-of-react/04-component-design/02-component-libraries
  - joy-of-react/04-component-design/03-delegating-props
  - joy-of-react/04-component-design/03.01-delegating-props-exercises
  - joy-of-react/04-component-design/03.02-conflicts
  - joy-of-react/04-component-design/03.03-delegating-styles
  - joy-of-react/04-component-design/04-forwarding-refs
  - joy-of-react/04-component-design/04.01-forwardref-exercises
  - joy-of-react/04-component-design/05-polymorphism
  - joy-of-react/04-component-design/05.01-polymorphism-exercises
  - joy-of-react/04-component-design/06-compound-components
  - joy-of-react/04-component-design/07-slots
  - joy-of-react/04-component-design/07.01-slots-exercises
videos: [755805842, 741262693, 741626421, 741480341, 741632908, 742047485, 742303390, 755973806, 758111090, 758134206, 758312348, 743925822, 743949587, 743958016, 745152882, 745186621, 745443233]
related: [css-components-and-styled-components, react-context-modals-and-portals, react-happy-practices-reducers-and-immer]
skill: jwc-react-patterns
status: draft
---

# Component API design

## Mental model

- A React component is a closed system: markup, styles and logic are hidden,
  and consumers only touch the props. The author of a component is a
  *producer* and fully controls what props exist, what they do and which
  are missing, exactly like an API team. Most of the time one person wears
  both hats, but a component is written once and consumed for years, so the
  consumer experience outweighs the producer experience.
  [src: joy-of-react/04-component-design/00-introduction#producers-and-consumers]
  [src: video:755805842@2:31]
- The **spectrum of components**: generic low-level bricks (`Button`,
  `Modal`, `Slider`, `TextInput`) on the left, application-specific views
  (`LoginForm`, `UserProfileCard`) in the middle, `App` at the far right.
  Each component should have one clear spot, not stretch across a range.
  It is a fluid scale, not discrete atomic-design buckets.
  [src: joy-of-react/04-component-design/01-spectrum-of-components]
  [src: video:741262693@0:00]
- Prop-API tools form a ladder of consumer power: delegated props (extra
  attributes on one element) < polymorphism (change the tag) < slots (supply
  arbitrary markup). More power means more flexibility and more ways to go
  wrong; choose the lowest rung that solves the problem.
  [src: joy-of-react/04-component-design/07-slots]
  [src: video:745152882@8:30]
- `...delegated` turns a component into a "supercharged" native element
  (an `<input>` plus label and id wiring). Later attributes override earlier
  ones, so the position of the spread is an API-design lever.
  [src: joy-of-react/04-component-design/03-delegating-props#supercharged-html-tags]
  [src: joy-of-react/04-component-design/03.02-conflicts#a-powerful-tool-in-api-design]
- `ref` and `key` are reserved: they live on the element object next to
  `props`, so they are never forwarded by `...delegated`. In React 19 a
  component can accept `ref` as an ordinary prop; before that, `forwardRef`
  is needed. [src: video:758111090@2:32]
  [src: joy-of-react/04-component-design/04-forwarding-refs]
- A component (blueprint) differs from an element (the object produced by
  rendering it). Passing a *component* through a prop lets the receiver
  render it with props of its own choosing; passing an *element* gives the
  receiver something it can only render as is. [src: video:745443233@3:46]
- Compound components (`Dropdown.Item`) are just functions with properties
  attached; they are an import-ergonomics trick, not a React feature.
  [src: joy-of-react/04-component-design/06-compound-components#the-big-trick]

## Rules of thumb

### Boundaries and the spectrum

1. Design the props from the consumer's side first: write the JSX you wish
   you could write, then implement it. The prop interface is what the
   team lives with, so make props intuitive and consistent across components.
   [src: video:745186621@0:00]
   [src: joy-of-react/04-component-design/00-introduction#producers-and-consumers]
2. When a component mixes a UI concern with a business rule (a banner that
   also checks `user.registrationStatus`), split it: a plain `Banner` brick
   plus a higher-level `LoggedInBanner` that decides whether to render one.
   Why: a component that spans the spectrum is hard to reuse and hard to
   reason about, and each half now has one job.
   [src: joy-of-react/04-component-design/01-spectrum-of-components]
   [src: video:741262693@3:29]
3. Handle new product requirements by spinning off new variants that compose
   the primitive (`BlackFridaySaleBanner`) rather than adding conditions to
   the primitive. Why: in a large long-lived codebase "simple" primitives
   grew to 600 lines of special cases; variants keep each piece small, and a
   design tweak to the primitive still reaches every variant.
   [src: joy-of-react/04-component-design/01-spectrum-of-components]
   [src: video:741262693@6:03]
4. Extracted low-level components should receive only the data they use
   (`rating={product.rating}`, `photos={product.photos}`), not the whole
   `product`. Why: the component stays reusable for other things, and the
   call site shows exactly which fields it depends on when the data model
   changes. Move state down into the extracted component if nothing else
   reads it. [src: video:741626421@1:16] [src: video:741626421@3:25]
5. When two components duplicate the same look, extract a component (not a
   shared CSS class) and give it props for the variations (e.g. `elevation`
   with a default of the middle value, applied via a CSS variable lookup).
   Delete the CSS you moved. Why: a component shares behaviour and markup as
   well as aesthetics, and real-world cards sprout variants.
   [src: joy-of-react/04-component-design/01.01-spectrum-exercises#extracting-a-card-component]
   [src: video:741480341@3:58] [src: video:741480341@5:09]
6. Keep every component, from primitives to pages, in one flat `components`
   directory; do not sort into atoms/molecules/organisms folders. Co-locate a
   sub-component used only by one parent (such as `MyAccountInfo`) inside that
   parent's folder. Why: classification debates waste time and make files
   harder to find. [src: joy-of-react/04-component-design/01-spectrum-of-components]
   [src: joy-of-react/04-component-design/02-component-libraries#application-structure]
7. For production apps build your own first-party low-level components (or
   wrap an unstyled library such as Radix) instead of adopting a pre-styled
   library like Material UI. Why: those libraries bake in their own design
   system, which is very hard to swap out later; reserve them for prototypes
   and internal tools. [src: joy-of-react/04-component-design/02-component-libraries#design-systems]

### Prop delegation and conflicts

8. When a component is a wrapper around a native element, collect the
   unlisted props with `...delegated` and spread them on that element (any
   element in the tree, not necessarily the root). Why: otherwise
   `required`, `minLength`, `data-*`, `aria-*`, `step` and so on are silently
   dropped, and you cannot enumerate every valid attribute.
   [src: joy-of-react/04-component-design/03-delegating-props#supercharged-html-tags]
   [src: video:741632908@1:16] [src: video:742047485@1:16]
9. Place `{...delegated}` before the hardcoded attributes you want to lock
   (a `Checkbox` must stay `type="checkbox"`), and after the ones you want
   consumers to override (an SVG icon's default `stroke`). Why: later props
   win, so the position decides how much power the consumer has.
   [src: joy-of-react/04-component-design/03.02-conflicts#a-powerful-tool-in-api-design]
10. For props that should be merged rather than replaced (`className`,
    `style`, a generated `id` also needed by a `<label>`), destructure them
    out, combine them yourself, and apply the result after the spread. Default
    `className` to `''` so the string `"undefined"` never lands in the DOM,
    and default `style` to `{}` so spreading is safe.
    [src: joy-of-react/04-component-design/03.02-conflicts#manually-managing-conflicts]
    [src: video:742303390@1:12] [src: video:742303390@3:49]
11. Put a `className` prop on low-level components so callers can tweak
    styles, instead of a growing list of cosmetic props (`handleSize`,
    `handleColor`, per-media-query options...). Why: CSS is too large to
    mirror in props, designers always want one exception, and the fallback is
    hacks with `!important` or a near-duplicate component. Choose granular
    props only if the design system must be enforced strictly.
    [src: joy-of-react/04-component-design/03.03-delegating-styles#my-take]
    [src: joy-of-react/04-component-design/03.03-delegating-styles#the-arguments-for-a-classname-prop]
    [src: joy-of-react/04-component-design/03.03-delegating-styles#the-arguments-for-specific-props]

### Forwarding refs

12. Capturing a ref on a custom component requires the component to opt in.
    React 19+: destructure `ref` like any prop and put it on the target
    element. React 18 and earlier: wrap the component in
    `React.forwardRef((props, ref) => ...)`, and give it a second parameter
    or React warns. Why: `ref` is reserved and never reaches `props`, and
    `...delegated` cannot carry it.
    [src: joy-of-react/04-component-design/04-forwarding-refs]
    [src: video:758111090@6:07] [src: video:758134206@1:16]
13. When a thin wrapper (`SquareSlider`) sits around another component that
    forwards its ref, forward the ref at every layer down to the DOM node.
    Combine with memo as `React.memo(React.forwardRef(Slider))`.
    [src: video:758312348@0:00]
    [src: joy-of-react/04-component-design/04-forwarding-refs]
14. Do not invent a per-component name like `forwardedRef` for new code. It
    works, but every consumer has to look up the name; one `ref` name for DOM
    nodes and components is easier to consume. [src: video:758111090@4:50]

### Polymorphism

15. Choose the tag by semantics, not looks: a click that performs an action
    is a `button`, one that navigates is an `a`. Strip the default button
    styling with CSS rather than using a `div`. Why: removing a few CSS rules
    is far easier than rebuilding the keyboard and accessibility behaviour.
    [src: joy-of-react/04-component-design/05-polymorphism]
16. When one component must render different tags (`LinkButton` is an `a`
    with `href`, otherwise a `button`), put the tag in a single capitalized
    variable (`const Tag = ...`) and render `<Tag {...}>` once, instead of
    two JSX branches. Why: two branches drift apart (forgotten `...delegated`
    in one of them). It must be capitalized: the JSX compiler treats a
    lowercase name as a literal tag string, a capitalized one as a variable.
    [src: video:743925822@0:00] [src: video:743925822@4:52]
17. Decide with a precise check (`typeof href === 'string'`) rather than
    truthiness. Why: `href=""` is a valid link to the current page but falsy,
    so a broad check silently renders a button.
    [src: joy-of-react/04-component-design/05-polymorphism]
18. Name the tag-switching prop `as` (the styled-components convention),
    rename it on destructure (`as: Tag = 'ul'`), give it a default, and
    throw on values outside an allow-list (`['ul','ol']`) with a message that
    lists the expected values. Why: `as` is what experienced React developers
    reach for first, and without validation `as="button"` renders invalid but
    "working" markup. For exactly two options a boolean (`ordered`) is also
    fine. [src: video:743949587@0:58] [src: video:743949587@5:04]
    [src: joy-of-react/04-component-design/05.01-polymorphism-exercises#a-list-component]
19. When a component renders more than one element (section plus heading),
    use a narrower prop than `as`: a numeric `level` building `h${level}`,
    validated to 1-6. Pick heading levels by document hierarchy, one `h1` per
    page, never by font size. Why: `as` would be ambiguous between section and
    heading; headings act as a table of contents for screen readers and feed
    search engines. [src: video:743958016@0:00] [src: video:743958016@2:33]
    [src: joy-of-react/04-component-design/05.01-polymorphism-exercises#customized-heading-levels]

### Compound components and slots

20. Do not build new APIs as `Dropdown.Item` compound components. Export the
    sub-components by name instead. Why: the dot syntax confuses learners,
    defeats tree-shaking, and breaks in Next.js 13.4+ server components. Know
    the pattern so you can read third-party libraries that use it.
    [src: joy-of-react/04-component-design/06-compound-components#an-alternative-structure]
21. Pick between a closed API (`options={[...]}` data in, UI out) and DIY
    sub-components by how much flexibility consumers really need; apps
    usually want the simpler closed version, shared libraries need the flexible
    one. Why: flexibility is not automatically good, and producing the DIY kind
    well is hard. [src: joy-of-react/04-component-design/06-compound-components#diy-api-design]
22. When the valid markup for one part is open-ended (`img`, `picture` with
    several sources, `svg`), accept a React element in a named prop (a slot,
    e.g. `image`, `caption`) and drop it into the layout. `children` is only
    the slot passed between the tags; a component can have as many slots as
    it likes. Why: modelling every `<picture>` variation as props would give
    the consumer 15 props to learn. Use slots deliberately because the
    consumer can now pass anything. [src: joy-of-react/04-component-design/07-slots]
    [src: video:745152882@5:08] [src: video:745152882@8:30]
23. If the parent must control the props of the thing passed in (icon size,
    stroke width), take the *component* (`icon={Frown}`, destructure as
    `Icon`) and render `<Icon size={20} strokeWidth={1.5} />` yourself. Use
    `cloneElement` only as an alternative; it is a legacy API. Letting the
    button own an icon map is simplest, but imports every icon into the
    bundle; do that only with few icons.
    [src: joy-of-react/04-component-design/07.01-slots-exercises#stretch-goal-restricting-control]
    [src: video:745443233@2:31] [src: video:745443233@3:46]

## Patterns

```jsx
/* 8-10. Wrapper with merged className and delegated rest */
function Toggle({ label, className = '', ...delegated }) {
  return (
    <button {...delegated} className={`toggle ${className}`} />
  );
}
```

```jsx
/* 9. Locked vs overridable attributes */
<input {...delegated} type="checkbox" />   // consumer cannot change type
<svg stroke="black" {...delegated} />      // consumer may override stroke
```

```jsx
/* 12. React 19 ref as a prop; React 18 forwardRef */
function Slider({ ref, ...delegated }) {
  return <input ref={ref} {...delegated} type="range" />;
}
const SliderLegacy = React.forwardRef((props, ref) => (
  <input ref={ref} {...props} type="range" />
));
```

```jsx
/* 16-18. Polymorphic tag with allow-list */
const TAGS = ['ul', 'ol'];
function List({ as: Tag = 'ul', ...delegated }) {
  if (!TAGS.includes(Tag)) throw new Error(`Unrecognized tag: ${Tag}`);
  return <Tag {...delegated} />;
}
```

```jsx
/* 19. Heading level prop */
const HeadingTag = `h${level}`;   // level validated as an integer 1-6
```

```jsx
/* 22-23. Slot as element vs component */
<CaptionedImage image={<img alt="" src={src} />} caption={<>Photo by ...</>} />
<IconButton icon={Frown}>Rate</IconButton>   // inside: <Icon size={16} />
```

## Gotchas

- A rest element must be last, so `...delegated,` with a trailing comma is a
  syntax error. [src: joy-of-react/04-component-design/03-delegating-props]
- Interpolating an undefined `className` into a template string yields the
  class name `undefined`. [src: video:742303390@3:49]
- Order of `className` strings does not affect styles; the order of rules in
  the stylesheet does. [src: video:742303390@2:30]
- `React.memo` and `forwardRef` are both higher-order components, so they
  nest. [src: joy-of-react/04-component-design/04-forwarding-refs]
- Passing `href={undefined}` makes React drop the attribute, which is why a
  polymorphic `LinkButton` can always pass `href`.
  [src: video:743925822@2:17]
- A lowercase JSX variable (`<tag>`) renders a literal `<tag>` element, not
  the variable's value. [src: video:743925822@4:52]
- `as="button"` on a list happily renders invalid markup unless validated.
  [src: video:743949587@4:10]
- A level of 0 or 8 produces `h0`/`h8` unless the range is checked.
  [src: video:743958016@2:33]
- `forwardRef` exercises use React 18 playgrounds; in React 19+ they are
  optional. [src: joy-of-react/04-component-design/04.01-forwardref-exercises]
- Compound components fail in Next 13.4+ with "Unsupported Server Component
  type: undefined". [src: joy-of-react/04-component-design/06-compound-components#an-alternative-structure]
- Several slots and a large element can break a design because the consumer
  can place anything (a 128px icon) in a slot.
  [src: joy-of-react/04-component-design/07.01-slots-exercises#stretch-goal-restricting-control]

## Exercises worth redoing

- Product Details: extract `StarRating` and `PhotoToggle` from a big
  component. [src: joy-of-react/04-component-design/01.01-spectrum-exercises#product-details-page]
- Extract a `Card` with an `elevation` prop.
  [src: joy-of-react/04-component-design/01.01-spectrum-exercises#extracting-a-card-component]
- `Slider` and `Toggle` prop delegation (including className merge).
  [src: joy-of-react/04-component-design/03.01-delegating-props-exercises#a-slider-component]
  [src: joy-of-react/04-component-design/03.01-delegating-props-exercises#a-toggle-component]
- Supercharged `Button` and `SquareSlider` ref forwarding (React 18).
  [src: joy-of-react/04-component-design/04.01-forwardref-exercises#supercharged-button]
  [src: joy-of-react/04-component-design/04.01-forwardref-exercises#squareslider-forwarding]
- `LinkButton`, `List` (`as`) and `SectionWithHeading` (`level`).
  [src: joy-of-react/04-component-design/05-polymorphism]
  [src: joy-of-react/04-component-design/05.01-polymorphism-exercises#a-list-component]
  [src: joy-of-react/04-component-design/05.01-polymorphism-exercises#customized-heading-levels]
- `IconButton` slot plus the stretch goal of restricting icon props.
  [src: joy-of-react/04-component-design/07.01-slots-exercises#icon-buttons]
  [src: joy-of-react/04-component-design/07.01-slots-exercises#stretch-goal-restricting-control]

## Sources

- kb/courses/joy-of-react/04-component-design/00-introduction.md through
  07.01-slots-exercises.md (15 lessons listed in front matter)
- kb/videos/755805842.md, 741262693.md, 741626421.md, 741480341.md,
  741632908.md, 742047485.md, 742303390.md, 755973806.md, 758111090.md,
  758134206.md, 758312348.md, 743925822.md, 743949587.md, 743958016.md,
  745152882.md, 745186621.md, 745443233.md
