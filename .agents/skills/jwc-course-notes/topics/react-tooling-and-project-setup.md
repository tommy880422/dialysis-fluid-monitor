---
topic: react-tooling-and-project-setup
title: "Tools of the trade and project setup: terminal, npm, Prettier, ESLint, Babel, webpack, meta-frameworks, creating/building/deploying Next apps, local dev server"
courses: [joy-of-react]
lessons:
  - joy-of-react/11-tools-of-the-trade/00-introduction
  - joy-of-react/11-tools-of-the-trade/01-terminal
  - joy-of-react/11-tools-of-the-trade/01.01-initial-setup
  - joy-of-react/11-tools-of-the-trade/01.02-navigation
  - joy-of-react/11-tools-of-the-trade/01.03-flags
  - joy-of-react/11-tools-of-the-trade/01.04-interrupting
  - joy-of-react/11-tools-of-the-trade/01.05-tips-n-tricks
  - joy-of-react/11-tools-of-the-trade/02-code-editor
  - joy-of-react/11-tools-of-the-trade/03-node
  - joy-of-react/11-tools-of-the-trade/03.01-npm
  - joy-of-react/11-tools-of-the-trade/03.02-npm-scripts
  - joy-of-react/11-tools-of-the-trade/03.03-custom-scripts
  - joy-of-react/11-tools-of-the-trade/04-prettier
  - joy-of-react/11-tools-of-the-trade/05-eslint
  - joy-of-react/11-tools-of-the-trade/06-babel
  - joy-of-react/11-tools-of-the-trade/07-webpack
  - joy-of-react/11-tools-of-the-trade/08-boilerplates-and-meta-frameworks
  - joy-of-react/06-full-stack-react/06-creating-building-deploying
  - joy-of-react/06-full-stack-react/06.01-creating
  - joy-of-react/06-full-stack-react/06.02-import-aliases
  - joy-of-react/06-full-stack-react/06.03-building
  - joy-of-react/06-full-stack-react/06.04-deploying
  - joy-of-react/project-wordle/03-dev-server
videos: [700226454, 700229679, 702626313, 834202722, 834492996, 837215568]
related: [javascript-primer, react-server-rendering-nextjs-and-suspense]
skill: jwc-react-patterns
status: draft
---

# React tooling and project setup

Low-density reference: the toolchain around a React app and the
create/build/deploy workflow. Keep to the conventions below and let
frameworks hide the rest.

## Mental model

- A React app is always built, never shipped as written: JSX has to be
  compiled to plain JavaScript, and that compilation runs on Node.js,
  which is why a "front-end" workflow needs a server runtime installed.
  [src: joy-of-react/11-tools-of-the-trade/03-node]
- The pipeline has distinct jobs. A **transpiler** (Babel, SWC, tsc)
  rewrites each file one-to-one into browser-friendly JS (JSX to
  `createElement`, modern syntax to older syntax, TypeScript to JS). A
  **bundler** (Webpack, Turbopack, esbuild) follows imports and merges
  files into a few chunks, orchestrating the transpiler, linter and asset
  handling. [src: joy-of-react/11-tools-of-the-trade/06-babel]
  [src: joy-of-react/11-tools-of-the-trade/07-webpack#transpiling-vs-bundling]
  [src: video:702626313@0:48]
- Bundling exists because of the waterfall: the browser cannot know a
  module's imports until it has downloaded and parsed it, so hundreds of
  unbundled files load in cascading rounds; HTTP/2 does not cure that in
  practice. [src: video:702626313@2:05]
  [src: joy-of-react/11-tools-of-the-trade/07-webpack#transpiling-vs-bundling]
- Setup tooling evolved: hand-configured toolchains, then boilerplates,
  then Create React App (complexity hidden in one dependency), then build
  tools (Parcel, Vite), then meta-frameworks (Next.js, Remix, Gatsby) that
  add routing and rendering strategies. Newest React features land in
  meta-frameworks first. [src: joy-of-react/11-tools-of-the-trade/08-boilerplates-and-meta-frameworks#meta-frameworks]
- `package.json` is the manifest (direct dependencies and `scripts`);
  `package-lock.json` pins the whole dependency tree including
  sub-dependencies; `node_modules` is rebuildable and per project.
  [src: joy-of-react/11-tools-of-the-trade/03.01-npm#lockfiles]
- Development mode favours developer experience (good errors, Strict Mode
  double-running effects); production mode favours the user (much smaller
  bundles, faster renders). Next writes both modes' output into `.next`,
  its disposable workspace. [src: joy-of-react/06-full-stack-react/06.03-building]
  [src: video:834492996@1:16]
- Next apps need a live Node server for on-demand rendering, so
  static-file hosts do not work; managed hosts (Netlify, Vercel, Render)
  wrap cloud infrastructure and deploy on every Git push.
  [src: joy-of-react/06-full-stack-react/06.04-deploying#managed-vs-self-hosting]

## Rules of thumb

### Terminal and editor

1. On Windows, work in a Bash/Zsh shell via WSL (fall back to Git Bash or
   Cmder if WSL fails); on macOS/Linux you already have one. Why: nearly
   all JS tooling and docs assume Linux/macOS, so you hit fewer confusing,
   platform-specific bugs. When a project misbehaves on Windows (missing
   native modules, hot reload not firing), moving to WSL, with the repo
   cloned inside the Linux filesystem, is the course's standard fix.
   [src: joy-of-react/11-tools-of-the-trade/01.01-initial-setup#windows-setup]
   [src: joy-of-react/project-wordle/03-dev-server#hot-reload-not-working]
2. When copying install instructions, drop the leading `$`; it is the
   prompt marker, not part of the command.
   [src: joy-of-react/11-tools-of-the-trade/01.01-initial-setup#our-first-command]
3. Treat `rm` as irreversible and be doubly careful with `rm -rf`. Why:
   the terminal gives no confirmation and no trash can.
   [src: joy-of-react/11-tools-of-the-trade/01.03-flags]
4. Use Tab completion and one-step paths (`cd a/b/c`) instead of walking
   directories, interrupt a long-running process with Ctrl+C (Ctrl+D if
   that fails), and chain follow-ups with `&&`
   (`npm install && npm run dev`). Why: the terminal shows no hints, so
   completion replaces memory, and chaining means a slow step cannot make
   you forget the next one.
   [src: joy-of-react/11-tools-of-the-trade/01.02-navigation#tab-auto-completion]
   [src: joy-of-react/11-tools-of-the-trade/01.04-interrupting]
   [src: joy-of-react/11-tools-of-the-trade/01.05-tips-n-tricks#chaining-commands]
5. Give each long-running task (dev server, test watcher) its own
   terminal pane or tab, one tab per project, and keep a spare pane for
   one-off commands. Why: a busy session cannot accept new commands.
   [src: joy-of-react/11-tools-of-the-trade/01.05-tips-n-tricks#terminal-tiling-and-tabs]
6. Keep the editor extension list short (Prettier, ESLint, syntax
   highlighting for your CSS-in-JS) and open whole projects with `code .`.
   Why: tuning tools costs more time than it saves and every plugin is a
   new thing that can break. [src: joy-of-react/11-tools-of-the-trade/02-code-editor#extensions]

### Node and npm

7. Install the Node.js LTS release, and use a version manager (nvm) when
   projects need different versions. If you hit baffling install or
   runtime errors (a malloc crash, a missing `@parcel/core`), first
   check `node --version` and move to current LTS. Why: LTS is the
   release with a maintenance commitment, so it has fewer rough edges.
   [src: joy-of-react/11-tools-of-the-trade/03-node#installing-node]
   [src: joy-of-react/project-wordle/03-dev-server#troubleshooting]
8. Commit the lockfile and use a single package manager per project; never
   mix npm and Yarn. Why: the lockfile guarantees every teammate gets
   identical versions including sub-dependencies, and two lockfiles can
   drift apart and defeat that guarantee.
   [src: joy-of-react/11-tools-of-the-trade/03.01-npm#lockfiles]
9. In front-end projects, install everything as a regular dependency and
   skip the `devDependencies` split. Why: the bundler, not Node, decides
   what ships, so bundle size is unaffected either way.
   [src: joy-of-react/11-tools-of-the-trade/03.01-npm#installing-dependencies]
10. When a project behaves inexplicably, delete `node_modules`
    (`rm -rf node_modules`) and run `npm install` again. Why:
    `package.json` plus the lockfile can regenerate everything.
    [src: joy-of-react/11-tools-of-the-trade/03.01-npm#reinstalling-dependencies]
11. Put recurring tasks in `package.json` scripts with stable names:
    `dev` (or `start`) to boot the dev server, `build` for the production
    build, `test` for tests whatever the runner. Use `pre<name>` /
    `post<name>` for setup and cleanup, `&&` to run steps in sequence, and
    a parallel runner (Concurrently) only when tasks are slow or
    long-lived. Why: scripts see installed binaries, and consistent names
    mean you never need to remember the underlying command.
    [src: joy-of-react/11-tools-of-the-trade/03.02-npm-scripts]
    [src: joy-of-react/11-tools-of-the-trade/03.03-custom-scripts#chaining-scripts]
12. To run the production server locally on a different port, add a
    separate script (`"start:local": "next start -p 4004"`) instead of
    editing `start`. Why: hosts run `start` on deploy, and the production
    server (unlike the dev server) errors rather than finding a free port.
    [src: joy-of-react/06-full-stack-react/06.03-building#port-conflicts]

### Formatting and linting

13. Install Prettier, make it the default formatter, enable format-on-save,
    and accept its output. Configure only quotes, semicolons, width and
    similar; use `// prettier-ignore` rarely. Why: consistent formatting
    removes a class of review nitpicks, and heavy overrides mean you are
    fighting the tool. If saving stops reformatting, suspect a syntax
    error in the file. [src: joy-of-react/11-tools-of-the-trade/04-prettier#installation-and-setup]
    [src: joy-of-react/11-tools-of-the-trade/04-prettier#disabling-prettier]
    [src: joy-of-react/11-tools-of-the-trade/04-prettier#identifying-issues-with-prettier]
14. Keep ESLint on, with the framework's preset (Next.js ships one
    pre-configured), plus the editor extension, and fix what it reports
    (unused variables, missing `alt` on images through the a11y plugin).
    Why: it catches code-organisation and accessibility issues while you
    type. [src: joy-of-react/11-tools-of-the-trade/05-eslint]
    [src: joy-of-react/11-tools-of-the-trade/05-eslint#vs-code-extension]

### Choosing and understanding the build stack

15. Do not hand-configure Babel or Webpack. For a serious new project use a
    meta-framework (Next.js was the course's pick in mid-2023); for
    learning or small toys use a lighter build tool such as Parcel (or
    Vite). Do not start new projects on Create React App. Why: meta-
    frameworks bring performance and features, but with a steeper learning
    curve; CRA is unmaintained. Do not agonise: migrating between these
    tools is feasible.
    [src: joy-of-react/11-tools-of-the-trade/08-boilerplates-and-meta-frameworks#starting-a-new-project]
    [src: joy-of-react/11-tools-of-the-trade/08-boilerplates-and-meta-frameworks#create-react-app]
16. Keep the bundler in the pipeline; do not try to ship unbundled modules
    on the strength of HTTP/2. Why: the entry-module waterfall defeats
    parallelism, and a team that tried disabling bundling regretted it.
    [src: joy-of-react/11-tools-of-the-trade/07-webpack#transpiling-vs-bundling]
    [src: video:702626313@2:05]
17. In a bundler-based project, import images and other assets as modules
    (`import catSrc from './cat.jpg'`) and use the variable as `src`. Why:
    the bundler rewrites the import to the final hashed URL and can
    optimise it; this is not valid browser JavaScript, and the exact
    syntax for non-JS assets varies by bundler.
    [src: joy-of-react/11-tools-of-the-trade/07-webpack#importing-assets]

### Creating, building, deploying

18. Bootstrap Next with `npx create-next-app`. The course's answers: no
    TypeScript while still learning React, ESLint yes, App Router yes,
    `src/` directory yes, no custom alias. Why: TypeScript on top of
    learning React is too much at once; ESLint is cheap. Do not study the
    generated config files up front; learn each when a problem points you
    to it. [src: joy-of-react/06-full-stack-react/06.01-creating]
    [src: video:834202722@1:17]
    [src: video:834202722@3:20]
19. Replace deep relative imports (`../../../helpers`) with the `@/` alias
    for `src`. The alias is defined by `paths` in `jsconfig.json`. Check
    that unit-test runners and other tools resolve the alias before relying
    on it. Why: absolute paths survive moving files, but aliases are
    bundler syntax rather than JavaScript, so other tools may not know them.
    [src: joy-of-react/06-full-stack-react/06.02-import-aliases]
    [src: joy-of-react/06-full-stack-react/06.02-import-aliases#downsides]
20. To judge real performance, stop the dev server, then `npm run build`
    and `npm run start`, and test with the cache disabled and the network
    throttled. Re-run build and start after every code change. Why: dev
    bundles are bloated and React runs slower in dev; the production server
    has no hot reload and running both at once corrupts `.next`.
    [src: joy-of-react/06-full-stack-react/06.03-building]
    [src: video:834492996@3:44]
    [src: video:834492996@0:00]
21. Inspect bundles with `@next/bundle-analyzer` gated behind an `ANALYZE`
    environment variable and an `analyze` script (use `cross-env` on
    Windows), every few months and per route. If a module is heavy, find a
    lighter package, remove it or lazy-load it. Why: the build's size table
    is not actionable, the treemap shows what is inside each chunk, and
    gating avoids slowing every normal build.
    [src: joy-of-react/06-full-stack-react/06.03-building#analyzing-our-bundles]
    [src: video:837215568@2:32]
    [src: video:837215568@3:49]
22. Vet a candidate dependency's size with Bundle Phobia before adding it,
    and treat the number as a rough guess; confirm with a bundle analysis
    when it matters. Why: shared sub-dependencies, peer dependencies and
    tree-shaking all change the real cost.
    [src: joy-of-react/06-full-stack-react/06.03-building#assessing-npm-packages]
23. Deploy Next on a managed host connected to your Git repo (the course
    uses Netlify; Vercel, Render and Heroku are similar), let pushes to
    `main` deploy, and expect no drag-and-drop for Next. If a deploy
    fails, reproduce it with a local production build. Why: self-hosting is
    a DevOps discipline, whereas managed hosts handle SSL, scaling and
    builds. [src: joy-of-react/06-full-stack-react/06.04-deploying#managed-vs-self-hosting]
    [src: joy-of-react/06-full-stack-react/06.04-deploying#our-first-deploy]
24. Enable branch deploys only if you need preview URLs, since they spend
    build minutes; and register your domain with a registrar other than
    your host. Why: free plans cap build minutes, and a separate registrar
    lets you re-point the domain if the host fails. Watch bandwidth pricing
    past about 1 TB.
    [src: joy-of-react/06-full-stack-react/06.04-deploying#branch-deploys]
    [src: joy-of-react/06-full-stack-react/06.04-deploying#custom-domains]
25. For the Wordle-style local project: `npm install`, then `npm run dev`,
    open the printed localhost URL, and read the project `README.md` in a
    Markdown preview (it holds the instructions and images). Ignore the
    `npm audit` warnings on dev tooling. Why: the flagged packages run only
    on your machine and never ship in the bundle.
    [src: joy-of-react/project-wordle/03-dev-server#running-a-local-development-server]
    [src: joy-of-react/project-wordle/03-dev-server#audit-warnings]
    [src: joy-of-react/project-wordle/03-dev-server#viewing-the-readme]

## Patterns

Rule 4: install then start.

```bash
npm install && npm run dev
```

Rule 11/12: conventional scripts, pre-hook and a local-only production port.

```json
{ "scripts": {
  "dev": "next dev", "prebuild": "node ./scripts/make-feed.js",
  "build": "next build", "start": "next start",
  "start:local": "next start -p 4004" } }
```

Rule 19: alias in `jsconfig.json`.

```json
{ "compilerOptions": { "paths": { "@/*": ["./src/*"] } } }
```

Rule 21: bundle analyzer wrapper in `next.config.js` plus a script.

```js
const withBundleAnalyzer = require('@next/bundle-analyzer')({
  enabled: process.env.ANALYZE === 'true',
});
module.exports = withBundleAnalyzer({});
// package.json: "analyze": "ANALYZE=true npm run build"
```

Rule 13: Prettier settings in the editor.

```json
{ "prettier.singleQuote": true, "prettier.printWidth": 70 }
```

## Gotchas

- Running `npm run build` while the dev server is up produces odd
  compile errors; stop it first. [src: video:834492996@0:00]
- Everything in `.next` is derivable and undocumented; deleting it is safe
  and its structure changes between versions. [src: video:834492996@2:26]
- The generated HTML in `.next` cannot be opened directly (absolute asset
  paths); a Next server must serve it. [src: video:834492996@2:26]
- `npm run dev` hops to the next free port (3001, 3002, ...), `npm run
  start` fails with `EADDRINUSE`. [src: joy-of-react/06-full-stack-react/06.03-building#port-conflicts]
- `Ctrl+L`/`clear` only works while the shell is idle; application-level
  shortcuts (Cmd+K on macOS) also clear while a dev server runs.
  [src: joy-of-react/11-tools-of-the-trade/01.05-tips-n-tricks#clearing-the-terminal]
- Windows needs `cross-env` to set environment variables in an npm script.
  [src: joy-of-react/06-full-stack-react/06.03-building#analyzing-our-bundles]
- Neovim recreating files can stop Parcel's hot reload; `:set backupcopy=yes`
  fixes it. [src: joy-of-react/project-wordle/03-dev-server#hot-reload-not-working]
- Windows can lack the C++ runtime Parcel's native module needs
  (`ERR_DLOPEN_FAILED`); install the redistributable or use WSL.
  [src: joy-of-react/project-wordle/03-dev-server#win32-x64-issues]
- Vim/Vi will not quit with Ctrl+C: Esc, `:q!`, Enter.
  [src: joy-of-react/11-tools-of-the-trade/01.04-interrupting]
- `man`/`less` pages: `q` quits. [src: joy-of-react/11-tools-of-the-trade/01.03-flags]
- Terminal captions are absent for videos 700226454 and 700229679 (the Tab
  autocomplete and `cd -` demos), so only the lesson text is available.
  [src: joy-of-react/11-tools-of-the-trade/01.02-navigation#tab-auto-completion]

## Exercises worth redoing

No graded exercises here. Worth doing once: the Wordle local setup
([src: joy-of-react/project-wordle/03-dev-server#running-a-local-development-server]),
the `create-next-app` bootstrap
([src: joy-of-react/06-full-stack-react/06.01-creating]), the
build-then-start loop
([src: joy-of-react/06-full-stack-react/06.03-building]) and a first
Netlify deploy with a branch preview
([src: joy-of-react/06-full-stack-react/06.04-deploying#branch-deploys]).

## Sources

`kb/courses/joy-of-react/11-tools-of-the-trade/` (all 17 lessons),
`kb/courses/joy-of-react/06-full-stack-react/06-creating-building-deploying.md`
and `06.01`-`06.04`, `kb/courses/joy-of-react/project-wordle/03-dev-server.md`;
transcripts `kb/videos/702626313.md`, `834202722.md`, `834492996.md`,
`837215568.md` (700226454 and 700229679 have no captions).
Overview lesson cited for coverage:
[src: joy-of-react/06-full-stack-react/06-creating-building-deploying],
[src: joy-of-react/11-tools-of-the-trade/00-introduction#when-to-go-through-this-module],
[src: joy-of-react/11-tools-of-the-trade/01-terminal].
