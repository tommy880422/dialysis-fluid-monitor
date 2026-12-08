---
topic: css-components-and-styled-components
title: "Component-scoped CSS: styled-components, CSS Modules, global styles, dynamic styles, escape hatches, single source of styles"
courses: [css-for-js, joy-of-react]
lessons:
  - css-for-js/03-components/01-intro
  - css-for-js/03-components/02-ecosystem-world-tour
  - css-for-js/03-components/03-styled-components-101
  - css-for-js/03-components/04-setup
  - css-for-js/03-components/05-tooling-performance
  - css-for-js/03-components/06-exercises
  - css-for-js/03-components/07-global-styles
  - css-for-js/03-components/08-dynamic-styles
  - css-for-js/03-components/09-exercises-pt2
  - css-for-js/03-components/09.01-vendor-prefixes
  - css-for-js/03-components/10-component-libraries
  - css-for-js/03-components/11-breadcrumbs
  - css-for-js/03-components/12-button
  - css-for-js/03-components/13-link-button
  - css-for-js/03-components/14-escape-hatches
  - css-for-js/03-components/15-single-source
  - css-for-js/03-components/16-summary
  - css-for-js/03-components/17-workshop
  - css-for-js/03-components/18-workshop-progress
  - css-for-js/03-components/19-workshop-select
  - css-for-js/03-components/20-workshop-IconInput
  - joy-of-react/01-fundamentals/09-styling
  - joy-of-react/01-fundamentals/09.01-intro-to-css-modules
  - joy-of-react/01-fundamentals/09.02-styling-exercises
videos: [499798085, 499796789, 500538371, 500498758, 500499503, 500499126, 500582701, 501289983, 501289554, 501289326, 501289809, 501294086, 501527994, 501528691, 501960758, 501960442, 501886722, 501887123, 503036593, 502713434, 502715607, 503034183, 716526866, 717096580, 718409122, 718449560, 565080298]
related: [css-selectors-and-debugging, react-component-api-design, css-units-variables-and-fluid-values, css-transforms-transitions-and-performance]
skill: jwc-css-styling
status: draft
---

# Component-scoped CSS: styled-components, CSS Modules, global styles, dynamic styles, escape hatches, single source of styles

## Mental model

- The hard problem is CSS's global nature: from a chunk of markup you
  cannot tell which styles will hit it, and from a chunk of CSS you cannot
  tell what breaks if you delete it. The module's whole goal is to make
  both questions answerable. [src: css-for-js/03-components/01-intro]
  [src: video:499798085@1:15] [src: video:499796789@13:30]
- A component is a wall around markup, logic *and* styles. Nothing outside
  may reach in; the component owns its DOM and should own every style on
  it. Descendant selectors (`.form p`) break the wall because `children`
  passed from another component also match.
  [src: video:499798085@4:33] [src: video:499798085@7:47] [src: video:565080298@5:00]
- The tool is a vehicle, the methodology is the point: scoping, no naming
  collisions, no specificity wars. styled-components (css-for-js) and
  CSS Modules (joy-of-react) both generate globally unique class names so
  you write short local names (`Wrapper`, `.wrapper`) everywhere; React
  is unopinionated about styling, but a scoped tool ends the selector
  "arms race" of legacy sites. [src: joy-of-react/01-fundamentals/09-styling]
  [src: video:716526866@0:00]
  [src: css-for-js/03-components/02-ecosystem-world-tour#conclusion]
  [src: joy-of-react/01-fundamentals/09.01-intro-to-css-modules] [src: video:499796789@12:13]
- styled-components mechanics: `styled.tag` is a function called with a
  tagged template literal; on *render* it hashes the declarations into a
  class, injects a `<style>` into `<head>`, and renders the element with
  that class. `&` is a placeholder for the generated class, so `&:hover`,
  `&::placeholder` and nesting work. [src: css-for-js/03-components/03-styled-components-101]
  [src: video:499796789@4:08] [src: video:499796789@6:40]
- CSS Modules mechanics: a `.module.css` import is handled by the bundler;
  it rewrites every class to `<filepath>__<name>`, appends the CSS to the
  document head and returns a `styles` object mapping short names to the
  long ones. Uniqueness comes from the file system.
  [src: joy-of-react/01-fundamentals/09.01-intro-to-css-modules] [src: video:717096580@3:17]
- Two deliberate leaks remain: inherited typography (`color`, fonts) and
  global baseline styles. Both have near-zero specificity, so anything the
  component sets wins; devtools show where they come from.
  [src: css-for-js/03-components/01-intro] [src: video:501886722@1:17]
- Styles are composed in layers: base styled component -> `styled(Base)`
  variant -> one-off composition; the generated classes are ordered so the
  later layer overrides. [src: css-for-js/03-components/12-button#composition]
  [src: css-for-js/03-components/14-escape-hatches#composition]

## Rules of thumb

### Scoping methodology (any tool)

1. Pick a styling tool that is scoped by default (styled-components,
   CSS Modules, Vue/Svelte scoped styles, Tailwind); keep vanilla CSS or
   Sass only with a scoping layer or a strict naming scheme. Why: global
   CSS needs BEM-level discipline from every developer forever, and names
   still collide on large teams.
   [src: css-for-js/03-components/02-ecosystem-world-tour#conclusion]
   [src: video:499796789@10:57] [src: video:716526866@2:34]
2. Give each element its own styled component or module class instead of
   targeting children from a parent selector (`.wrapper > p`, nested Sass).
   Why: `children` rendered by another component match the same selector,
   so the parent silently restyles DOM it does not own.
   [src: video:499798085@7:47] [src: video:565080298@7:00]
3. Keep the "which styles apply here?" test in your head: from any JSX you
   should be able to list its styles by reading the component plus a small
   set of globals. If you need a project-wide search for the letter `a`,
   the architecture is wrong. [src: video:499796789@13:30] [src: video:501887123@2:05]
4. Name styled components by role, not tag: `Wrapper` for the root,
   `Question`/`Answer`, `TextInput` (not `Input`), `Name`/`Email` for the
   element that shows that prop. Names only need to be unique per file.
   Why: the tag is already in `styled.summary`; the role is what a reader
   needs. [src: video:500498758@1:15] [src: video:500499503@2:03] [src: video:500538371@13:19]
5. Choose semantic HTML first, then style: `figure`/`figcaption`/`cite`
   for a quote, `nav aria-label` + `ol` for breadcrumbs, `article` for a
   card in a grid, `label` wrapping an input. Why: `styled.div` hides the
   tag from the JSX, so semantics drift unless you decide them up front.
   [src: video:500538371@1:17] [src: css-for-js/03-components/03-styled-components-101]
   [src: video:501527994@0:00] [src: video:500499126@0:49]

### styled-components usage

6. Render the element the context needs with the `as` prop
   (`as={href ? 'a' : 'button'}`, or a router `Link`); a custom target must
   spread its props so the generated `className` reaches the DOM node.
   Why: the tag is baked into `styled.button`; `as` is the sanctioned
   escape hatch and keeps a Button/LinkButton pair on one style set.
   [src: css-for-js/03-components/13-link-button] [src: video:501960442@2:34]
7. Use two colons for every pseudo-element (`&::before`,
   `&::placeholder`). Why: `::placeholder` rejects the single-colon form,
   so one consistent syntax avoids a class of silent failures.
   [src: css-for-js/03-components/03-styled-components-101#a-worked-example]
   [src: video:503034183@10:31]
8. Put decorative flourishes (quote marks, breadcrumb slashes, em dashes)
   in `::before`/`::after` inside the styled component, never in the JSX
   the consumer writes. Why: the consumer will forget; generated content
   is unselectable, which suits decoration. For separators prefer an empty
   `content` plus a rotated border so screen readers do not read "slash".
   [src: video:500538371@8:38] [src: css-for-js/03-components/11-breadcrumbs]
   [src: video:501527994@10:09]
9. Space siblings with `&:not(:first-of-type) { margin-left }` instead of
   cancelling a leading margin with a negative one, and `revert` a
   `text-decoration` on hover instead of hard-coding `underline`. Why:
   `:not()` flips the selection you can already express; `revert` restores
   whatever the UA default becomes.
   [src: video:501527994@6:43] [src: video:501527994@5:37]
10. Enable vendor prefixes with `<StyleSheetManager enableVendorPrefixes>`
    on styled-components v6+. Why: prefixes are off by default, and
    properties like `backdrop-filter` drop from ~97% to ~85% support
    without them. [src: css-for-js/03-components/09.01-vendor-prefixes]
11. Install the Babel plugin (or import from `styled-components/macro` on
    CRA) and an editor extension. Why: dev class names become
    `File__Component-hash`, so devtools point back to the source, and you
    get CSS highlighting/autocomplete inside the template literal.
    [src: css-for-js/03-components/04-setup#babel-plugin]
    [src: css-for-js/03-components/04-setup#editor-integrations]
12. Do not reject CSS-in-JS on performance grounds without measuring:
    ~8 KB gzip, ~16 ms to mount 600 components, and with SSR the styles
    arrive in the HTML before any JS runs. Why: most "slow" claims are
    stale or synthetic; SSR removes the only real cost.
    [src: css-for-js/03-components/05-tooling-performance#bundle-size]
    [src: css-for-js/03-components/05-tooling-performance#server-side-rendering]
    [src: video:565080298@8:15]

### Global styles

13. Keep exactly one `GlobalStyles` (`createGlobalStyle`) rendered from
    the top-level `App`, holding: a reset, `*, *::before, *::after {
    box-sizing: border-box }`, a handful of baseline tag defaults, a root
    stacking context, and CSS variables. Never style a *component* there.
    Why: one small file you can keep in your head is what makes "which
    styles apply?" answerable. [src: css-for-js/03-components/07-global-styles]
    [src: video:500582701@0:00] [src: video:500582701@6:30] [src: video:501289554@0:00]
14. Reserve `!important` for overriding third-party CSS (a video player's
    theme) inside the global file, never for your own rules. Why: as long
    as the rule is "only against vendor styles", it cannot start a
    specificity war within your code. [src: video:500582701@4:31]

### Dynamic styles

15. Prefer CSS variables set via `style={{ '--color': color }}` and read
    with `var(--color)` for dynamic values; use interpolation functions
    (`${p => p.color}`) when the dynamic part is not a property value
    (selectors, whole blocks, media query params); avoid plain inline
    styles. Why: inline styles split the definition and cannot express
    hover/focus/media; variables keep every possible property visible in
    one template while leaving the lookup logic to JS.
    [src: css-for-js/03-components/08-dynamic-styles#inline-styles]
    [src: css-for-js/03-components/08-dynamic-styles#css-variables]
    [src: video:501289983@5:11] [src: video:501289983@8:02]
16. Append units yourself when a number goes into a CSS variable
    (`width + 'px'`). Why: React only auto-suffixes `px` for real style
    properties, not custom properties; `--width: 250` silently fails.
    [src: video:501289554@4:12] [src: video:501960758@5:17]
17. Returning a falsy value from an interpolation (`${p => p.isCurrent &&
    'deeppink'}`) omits the declaration entirely, which is the intended
    way to toggle a single property. Why: no `color: false` is emitted; a
    different class is generated. [src: video:501289326@2:26]
18. Map a `size`/`variant` prop to an object of CSS variables
    (`SIZES[size]`) applied as an inline style, and throw when the key is
    unknown. Why: it keeps the template free of branching, and an early
    exception beats a silently wrong layout.
    [src: video:501960758@4:01] [src: video:502713434@14:02]

### Variants, composition and escape hatches

19. Expose a *few* core options as props (`variant`, `size`, `mood`), and
    build one-offs by composition (`styled(Button)`). Why: each prop adds
    exponential complexity; a Halloween button is not a core option.
    [src: css-for-js/03-components/14-escape-hatches#a-new-variant]
    [src: css-for-js/03-components/16-summary#core-options-through-props]
    [src: css-for-js/03-components/16-summary#composition-with-styled]
20. Forward `className` from custom components to the rendered element so
    `styled(Custom)` works; this is the escape hatch, and the extra
    friction is the point ("easy to follow the convention, hard but
    possible to break it"). Why: without a hatch, teams fork the
    component and the UI gets *less* consistent.
    [src: css-for-js/03-components/14-escape-hatches#composition]
    [src: css-for-js/03-components/14-escape-hatches#escape-hatches-1]
21. Build a Button family as `ButtonBase` + `styled(ButtonBase)` per
    variant, pick the component with a conditional, and let variant styles
    override base ones. Give every variant the same border (transparent
    on fill) and subtract it from padding so all variants share one size.
    Why: composition ordering resolves conflicts for you; a border only on
    the outline variant makes it 4px bigger.
    [src: video:501960758@7:46] [src: video:501960758@10:33] [src: video:501960758@11:49]
22. For focus styles keep the native outline and only set `outline-offset`
    and `outline-color`; use `currentColor` where it matches text and an
    explicit colour on filled variants. Why: a custom ring is a nice-to-
    have (Firefox ignores button `outline-color`), the default is an
    acceptable fallback. [src: css-for-js/03-components/12-button#exercise]
    [src: video:501960758@13:05]

### Contextual styles (single source of styles)

23. When a component must look different inside another, write the rule
    inside the *child*: `${Parent} & { ... }` ("inversion of control
    nesting"). Never `${Child} { ... }` inside the parent, and never a
    `variant="quote"` prop the author must remember. Why: all styles for
    `TextLink` stay in `TextLink`, the dependency is an explicit import
    (build error if deleted), and CMS/Markdown content cannot pass props.
    [src: css-for-js/03-components/15-single-source#working-through-the-problem]
    [src: video:501887123@3:21] [src: css-for-js/03-components/16-summary#contextual-styles]
24. Reserve `${Parent} &` for common, low-level pairs (TextLink in Quote,
    Button in ButtonGroup); use composition for niche contexts
    (`HalloweenPage`). Why: the child imports the parent, so every page
    with a Button would bundle the Halloween page; 30 contextual blocks in
    one file become noise. The `data-id` attribute alternative avoids the
    import but creates an implicit, breakable link.
    [src: css-for-js/03-components/16-summary#contextual-styles]
25. Style a sibling from a state it cannot see with the adjacent sibling
    combinator inside the styled sibling: `${NativeSelect}:focus + & {}`.
    Why: it keeps the single-source rule while reacting to focus/hover on
    the invisible native control. [src: css-for-js/03-components/19-workshop-select#the-adjacent-sibling-combinator]
    [src: video:502715607@17:35]

### CSS Modules (Joy of React)

26. Name variant classes exactly like the prop values and apply them with
    `` `${styles.wrapper} ${styles[type]}` `` (square brackets, not
    `styles.type`). Why: no mapping table; dot access looks up a literal
    key named `type`. [src: joy-of-react/01-fundamentals/09.02-styling-exercises#sidenote-types]
    [src: video:718409122@0:00]
27. Order wins in the *stylesheet*, not in the `className` string: define
    the shared `.wrapper` rule above the variant rules. Why: two classes
    on one element resolve by source order of their definitions, so a
    `.wrapper { border-left: 3px solid }` placed last wipes the variants'
    border colours. [src: video:718409122@2:05]
28. Conditional classes must resolve to a string or `undefined`
    (`cond ? styles.x : undefined`), or use `clsx`; wrap a bare text node
    in a `span` first so there is an element to class. Why: `cond &&
    styles.x` yields `false`, which React warns about on `className`.
    [src: joy-of-react/01-fundamentals/09.02-styling-exercises#movie-ratings-animation]
    [src: video:718449560@0:00]

### Building library components (workshop practice)

29. Wrap a custom progress bar in a radius + `overflow: hidden` trimmer
    (an extra wrapper when the outer bar has padding) and comment why;
    make nested radii concentric (outer = inner + padding). Why: the inner
    bar would poke out of the rounded corners at 99%, and equal radii look
    wrong when nested. [src: css-for-js/03-components/18-workshop-progress#trimmed-corners]
    [src: css-for-js/03-components/18-workshop-progress#concentric-circles]
    [src: video:502713434@9:26] [src: video:502713434@17:53]
30. For `<select>` and `<input type="file">`, keep the native control,
    stack it over your presentation with `position: absolute; inset: 0;
    opacity: 0; appearance: none`, and put `pointer-events: none` on any
    overlaid icon. Why: you get mobile pickers, keyboard and screen-reader
    behaviour for free while owning the look; `appearance` fixes Safari's
    fixed select height. [src: css-for-js/03-components/19-workshop-select#the-sweet-spot]
    [src: css-for-js/03-components/19-workshop-select] [src: video:502715607@22:37]
31. Re-create the focus ring on the visible sibling with a two-line
    fallback: `outline: 1px dotted #212121; outline: 5px auto
    -webkit-focus-ring-color;`. Why: `opacity: 0` hides the native ring,
    and the invalid second declaration falls back to the first in
    non-WebKit browsers. [src: video:502715607@20:04]
32. Use rems for input height and font size, `px` for the icon gutter;
    set `color` on the wrapping `label` and `color: inherit` on the input
    so icon and text share hover colour. Why: users who raise their
    default font size must not get cramped inputs; inheritance gives one
    hover rule for both. [src: css-for-js/03-components/20-workshop-IconInput]
    [src: video:503034183@3:49] [src: video:503034183@14:19]
33. Do not depend on pre-styled kits (Material, Bootstrap) for products;
    use unstyled accessible primitives (Radix, Headless UI, Ariakit,
    React Aria) under your own design. Why: a design is more than its
    blocks, overrides fight the kit, and modals/comboboxes hide
    accessibility work you will miss on your own. A component library
    never removes the need to write CSS: real designs are mostly layout
    and one-off tweaks the kit does not cover.
    [src: css-for-js/03-components/10-component-libraries#using-a-pre-existing-component-library]
    [src: video:501294086@1:16] [src: video:501294086@3:41]
    [src: css-for-js/03-components/10-component-libraries#css-as-a-specialty]
    [src: video:501289809@0:00]

## Patterns

```jsx
// 6. Polymorphic button
const Button = ({ href, ...rest }) => (
  <Wrapper as={href ? 'a' : 'button'} href={href} {...rest} />
);

// 15-16. Dynamic value through a CSS variable
<Photo style={{ '--width': width + 'px' }} />
const Photo = styled.img` width: var(--width); `;

// 19-21. Base + variants + one-off composition
const ButtonBase = styled.button` border: 2px solid transparent; `;
const FillButton = styled(ButtonBase)` background: var(--primary); `;
const SpookyButton = styled(Button)` font-family: Spooky; `;
```

```jsx
// 23. Inversion-of-control nesting: TextLink owns its quote variant
const TextLink = styled.a`
  color: blue; text-decoration: none;
  ${QuoteContent} & { color: black; text-decoration: revert; }
`;

// 25. React to the invisible native control's state
const Presentational = styled.div`
  ${NativeSelect}:focus + & { outline: 5px auto -webkit-focus-ring-color; }
`;

// 26-28. CSS Modules variant + conditional class
<aside className={`${styles.wrapper} ${styles[type]}`} />
<span className={rating >= 9 ? styles.glowing : undefined} />
```

## Gotchas

- A styled component adds no CSS until it is rendered; defining it does
  nothing. [src: video:499796789@6:40]
- Native CSS nesting (`&`) is ~85-91% supported; keep a tool that
  flattens it. [src: css-for-js/03-components/01-intro]
  [src: css-for-js/03-components/03-styled-components-101]
- The `css` prop needs the Babel plugin and bloats JSX; same scoping
  benefits, aesthetic choice. [src: css-for-js/03-components/03-styled-components-101#css-prop]
- Media queries in styled-components wrap declarations directly; no
  nested selector needed. [src: css-for-js/03-components/08-dynamic-styles#media-queries]
- CSS variables are not supported in IE; fall back to interpolations if
  that matters. [src: css-for-js/03-components/08-dynamic-styles#css-variables]
- styled-components is in maintenance mode (2025) but still viable, with
  RSC support; runtime CSS-in-JS and React Server Components are an
  uneasy fit, Linaria/Panda/Pigment are the compile-time alternatives.
  [src: css-for-js/03-components/01-intro] [src: css-for-js/03-components/02-ecosystem-world-tour#linaria]
- Figma sizes are pixels and icon boxes may be larger than the glyph:
  convert type to `rem` (`${18 / 16}rem`) and measure the real bounding
  box before positioning. [src: video:501960758@2:21] [src: video:502715607@6:57]
- `aria-current="page"` belongs on the last breadcrumb; the video forgot
  it. [src: css-for-js/03-components/11-breadcrumbs]
- Colour alone must not carry meaning (danger buttons, sidenote types);
  add text or an icon. [src: css-for-js/03-components/14-escape-hatches#a-new-variant]
  [src: joy-of-react/01-fundamentals/09.02-styling-exercises#sidenote-types]
- Inputs default to a smaller font size than body text; `14/16rem` can
  shrink them further than expected. [src: video:503034183@18:02]

## Exercises worth redoing

- Convert FAQ, login form and contact card to styled-components.
  [src: css-for-js/03-components/06-exercises#frequently-asked-question]
  [src: css-for-js/03-components/06-exercises#login-form]
  [src: css-for-js/03-components/06-exercises#contact-card]
- Framed art (global style + CSS variable) and icon buttons (BEM modifier
  to interpolation). [src: css-for-js/03-components/09-exercises-pt2#framed-art]
  [src: css-for-js/03-components/09-exercises-pt2#icon-buttons]
- Breadcrumbs (treat as exercise first). [src: css-for-js/03-components/11-breadcrumbs]
- Button with variants/sizes from Figma (hold Option in Figma to read
  distances). [src: css-for-js/03-components/12-button#exercise]
  [src: video:501528691@0:00]
- TextLink inside Quote without reaching in. [src: css-for-js/03-components/15-single-source]
- Mini component library workshop: ProgressBar, Select, IconInput in
  Storybook; do one, then watch its solution.
  [src: css-for-js/03-components/17-workshop#your-mission] [src: video:503036593@5:09]
- Sidenote types and glowing movie ratings with CSS Modules.
  [src: joy-of-react/01-fundamentals/09.02-styling-exercises#sidenote-types]
  [src: joy-of-react/01-fundamentals/09.02-styling-exercises#movie-ratings-animation]

## Sources

- kb/courses/css-for-js/03-components/01-intro.md through 20-workshop-IconInput.md (21 lessons)
- kb/courses/joy-of-react/01-fundamentals/09-styling.md, 09.01-intro-to-css-modules.md, 09.02-styling-exercises.md
- kb/extras/css-for-js/video-archive/007-benefits-of-styled-components.md (cited via video 565080298)
- kb/extras/css-for-js/treasure-trove/012-component-libraries.md (library recommendations; cited via lesson 10)
- kb/videos/: 499798085, 499796789, 500538371, 500498758, 500499503, 500499126, 500582701, 501289983, 501289554, 501289326, 501289809, 501294086, 501527994, 501528691, 501960758, 501960442, 501886722, 501887123, 503036593, 502713434, 502715607, 503034183, 716526866, 717096580, 718409122, 718449560, 565080298
