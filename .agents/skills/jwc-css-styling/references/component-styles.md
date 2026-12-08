# Component-scoped CSS reference (jwc-css-styling, styled-1..8)

Lesson sources: harvest-project KB (not bundled). Topic note:
`jwc-course-notes/topics/css-components-and-styled-components.md`.

## The methodology (tool-independent)

- A component is a wall around markup, logic and styles; nothing outside may
  reach in and the component owns every style on its DOM.
  [src: video:499798085@4:33]
- Two deliberate leaks: inherited typography and the global baseline. Both have
  near-zero specificity, so component rules always win.
  [src: css-for-js/03-components/01-intro] [src: video:501886722@1:17]
- Test: from any JSX you can list its styles by reading the component plus one
  small global file. [src: video:499796789@13:30]

## styled-1 Tool choice (conflict resolution)

CSS for JS teaches styled-components; Joy of React uses CSS Modules because it
needs the least setup; the ecosystem lesson notes styled-components entered
maintenance mode in 2025 and that runtime CSS-in-JS and React Server
Components are an uneasy fit (Linaria, Panda, Pigment are compile-time
alternatives). Decision: methodology fixed, tool per project; CSS Modules or a
compile-time styled API in RSC/Next apps, styled-components in client-rendered
React. [src: css-for-js/03-components/02-ecosystem-world-tour#conclusion]
[src: css-for-js/03-components/02-ecosystem-world-tour#linaria]
[src: css-for-js/03-components/01-intro] [src: video:717096580@4:28]

Setup for styled-components: Babel plugin (dev class names become
`File__Component-hash`), editor extension, and on v6
`<StyleSheetManager enableVendorPrefixes>` because prefixes are off by default
(`backdrop-filter` drops from ~97% to ~85% without them). Do not reject
CSS-in-JS on performance claims without measuring (~8 KB gzip; SSR puts styles
in the HTML). [src: css-for-js/03-components/04-setup#babel-plugin]
[src: css-for-js/03-components/09.01-vendor-prefixes]
[src: css-for-js/03-components/05-tooling-performance#server-side-rendering]

Mechanics worth knowing: a styled component adds CSS only when rendered; `&` is
the generated class, so `&:hover`, `&::placeholder` and `${Parent} &` work. CSS
Modules rewrite `.wrapper` to `<path>__wrapper` and export a `styles` map.
[src: video:499796789@6:40] [src: css-for-js/03-components/03-styled-components-101]
[src: joy-of-react/01-fundamentals/09.01-intro-to-css-modules]

## styled-2 One class per element

```jsx
// Leak: Form.scss `.form p { color: red }` also hits a <p> passed as children.
// Fix: the element that needs styling gets its own component/class.
const Intro = styled.p` color: red; `;      // or <p className={styles.intro}>
```
Nesting is fine only when every nested selector starts from `&`
(`&:not(:first-of-type) { &::before { ... } }`); it is the leak when it targets
another element. Justified exception: `button svg { display: block }` for an
SVG rendered by a third-party icon component.
[src: video:499798085@7:47] [src: video:501527994@8:54]
[src: css-for-js/06-typography-and-media/12-icons#spacing-issues]

## styled-3 Global styles

```jsx
const GlobalStyles = createGlobalStyle`
  /* reset */
  *, *::before, *::after { box-sizing: border-box; }
  html { --color-primary: hsl(245deg 100% 60%); font-size: 1.125rem; }
  #root { isolation: isolate; }
`;
// rendered once from App; CSS Modules: a single global.css imported at the root
```
Never put a component's styles here; `!important` only against third-party
CSS (a video player theme). [src: css-for-js/03-components/07-global-styles]
[src: video:500582701@4:31]

## styled-4 Dynamic values

```jsx
<Photo style={{ '--width': width + 'px' }} />      // unit added by hand
const Photo = styled.img` width: var(--width); `;

const SIZES = { small: { '--fontSize': 14 / 16 + 'rem', '--padding': '4px 12px' } };
const style = SIZES[size]; if (!style) throw new Error(`Unknown size ${size}`);
<Wrapper style={style} />

color: ${p => p.isCurrent && 'deeppink'};           // falsy omits the declaration
```
Interpolation functions are for selectors, whole blocks and media-query params;
inline *properties* are the thing to avoid, inline *custom properties* are the
bridge. Variables are not in IE. Media queries inside a styled block wrap the
declarations directly. [src: css-for-js/03-components/08-dynamic-styles#css-variables]
[src: css-for-js/03-components/08-dynamic-styles#inline-styles]
[src: css-for-js/03-components/08-dynamic-styles#media-queries]
[src: video:501289554@4:12] [src: video:502713434@14:02] [src: video:501289326@2:26]

## styled-5 Variants, composition, escape hatch

```jsx
const ButtonBase = styled.button` border: 2px solid transparent; padding: calc(var(--p) - 2px); `;
const FillButton = styled(ButtonBase)` background: var(--primary); `;
const OutlineButton = styled(ButtonBase)` border-color: currentColor; `;
const SpookyButton = styled(Button)` font-family: Spooky; `;   // one-off, own file
```
Custom components must forward `className` for `styled(Custom)` to work; the
friction is intended ("easy to follow, hard but possible to break"). Colour
alone must not carry a variant's meaning (`danger` needs text or an icon).
[src: css-for-js/03-components/14-escape-hatches#composition]
[src: css-for-js/03-components/14-escape-hatches#a-new-variant] [src: video:501960758@10:33]

CSS Modules:
```jsx
<aside className={`${styles.wrapper} ${styles[type]}`} />   // not styles.type
<span className={rating >= 9 ? styles.glowing : undefined} />  // or clsx()
```
`.wrapper` must be defined above the variant classes; order in `className`
does not matter. A bare text node needs a `span` before it can take a class.
[src: joy-of-react/01-fundamentals/09.02-styling-exercises#sidenote-types]
[src: joy-of-react/01-fundamentals/09.02-styling-exercises#movie-ratings-animation]
[src: video:718409122@2:05]

## styled-6 Contextual styles (single source)

```jsx
const TextLink = styled.a`
  color: blue; text-decoration: none;
  ${QuoteContent} & { color: black; text-decoration: revert; }   // in the child
`;
// CSS Modules equivalent, written in TextLink.module.css:
// .link { ... }  :global(.quote) .link { color: black; }   (or a shared wrapper class)
const Presentational = styled.div`
  ${NativeSelect}:focus + & { outline: 5px auto -webkit-focus-ring-color; }
`;
```
Keep it for common low-level pairs; the child imports the parent, so a niche
`HalloweenPage` context would bundle into every page with a Button. A
`data-id` attribute avoids the import but creates an implicit link.
[src: css-for-js/03-components/15-single-source#working-through-the-problem]
[src: css-for-js/03-components/16-summary#contextual-styles]
[src: css-for-js/03-components/19-workshop-select#the-adjacent-sibling-combinator]

## styled-7 Semantics, names, `as`

```jsx
const Button = ({ href, ...rest }) => <Wrapper as={href ? 'a' : 'button'} href={href} {...rest} />;
// Breadcrumbs: <nav aria-label="Breadcrumb"><ol>...  aria-current="page" on the last crumb
// separator: &:not(:first-of-type)::before { content: ''; border-right + rotate }  (no "slash" read aloud)
```
Role names (`Wrapper`, `TextInput`, `Question`) are unique per file only; the
tag already lives in `styled.summary`. Space siblings with
`&:not(:first-of-type) { margin-left }`, never a negative first margin.
[src: css-for-js/03-components/13-link-button] [src: video:500538371@1:17]
[src: css-for-js/03-components/11-breadcrumbs] [src: video:501527994@6:43]

## styled-8 Libraries and native controls

Unstyled accessible primitives (Radix, Headless UI, Ariakit, React Aria) over
pre-styled kits; a kit never removes the need to write CSS.
[src: css-for-js/03-components/10-component-libraries#using-a-pre-existing-component-library]
[src: css-for-js/03-components/10-component-libraries#css-as-a-specialty]

```css
.native-select { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; appearance: none; }
.icon { position: absolute; top: 0; bottom: 0; right: 10px; margin: auto 0; pointer-events: none; }
```
Hidden-native when the design departs from a text box; `appearance: none` on a
restyled native select when it is close (fixes Safari's fixed height). Rem for
input height and font size, `px` for the icon gutter; `color` on the wrapping
`label` and `color: inherit` on the input so one hover rule recolours both.
Inputs default to a smaller font than body text. Progress bars: radius +
`overflow: hidden` trimmer, concentric radii (shadow-2).
[src: css-for-js/03-components/19-workshop-select#the-sweet-spot]
[src: css-for-js/03-components/20-workshop-IconInput] [src: video:503034183@18:02]
[src: css-for-js/03-components/18-workshop-progress#trimmed-corners]
