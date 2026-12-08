---
name: fem-javascript
description: 'JavaScript feature rules from Maximiliano Firtman in Professional JS, Features You Need to Know (Frontend Masters, 2024). Use when building, setting up or choosing a transpile target, ES module imports and exports, classes with private fields, destructuring, optional chaining and nullish defaults, Set and Map collections, promises with async await, proxies, tagged templates and regular expressions, and when reviewing modern JavaScript. Also for a syntax error on an old browser, an import without .js that gives a 404, a var that leaks out of an if, this in a timer callback, or await outside an async function.'
---

# fem-javascript

Rules from Professional JS, Features You Need to Know (Maximiliano Firtman, recorded 2024-07-30): 40 rules with `js-` ids, each with the reason the course gives and a kb citation. Everything comes from one course, so the open points below are differences between the site pages or slides and the video, inside the video, or between a lesson annotation and the transcript. The rule source of record is the rules index of the harvest project (not bundled).

Follow these rules over general knowledge when the two differ; they record what the course teaches. When the course says nothing on a point, say so before you use outside advice. The src citations in square brackets point into the course knowledge base of the harvest project, which is not bundled with a published copy.

Other skills win on these areas when they are installed:

- Destructuring, optional chaining, nullish defaults, private fields, Map and Set in plain TS code: use `kcd-typescript-foundations` instead. This skill keeps ECMAScript versions, modules and transpiling.

## Always-on rules

- `js-1` Check node.green and the ECMAScript sections of caniuse to learn which features an engine runs.
- `js-2` Use a transpiler, not a polyfill, for new syntax such as an operator.
- `js-5` Add `type="module"` (and the module type for workers) before using import and export in a browser.
- `js-7` Write import paths with `./` or `../` and the `.js` extension when the browser loads modules directly.
- `js-10` Use `let` or `const` when a variable should stay inside its block.
- `js-13` Learn how arrow functions differ before choosing them, and use one for `this` in a timer callback.
- `js-18` Use `??` for a null or undefined default inside an expression.
- `js-19` Add `?.` only where a value can really be missing, not on every dot.
- `js-21` Use `#` fields when a value must stay inside the class; an underscore only signals privacy.
- `js-28` Return a promise instead of taking callbacks, so errors are handled one known way.
- `js-31` Mark a function `async` when it awaits, and put the awaited call in `try` to catch its failure.
- `js-33` Use top-level `await` only in a module.
- `js-39` Write a tag function name before the backtick with no parentheses.

## When you see this

Each line names rule ids and sometimes a reference file. Open that reference before you answer: a rule's Why gives the mechanism, and the `## Course notes` section at its end holds cited facts (definitions, numbers, API details, gotchas) that no rule states.

- Which ECMAScript version does my Node or browser run, or what happens when the engine lacks a feature: `js-1`, `js-2`; also notes in `references/versions-and-adoption.md`.
- A new operator gives a syntax error on an older browser, or a new method gives a runtime error: `js-2`.
- Which version should I transpile down to (ES5, ES6, ES2020): `js-3`.
- Can I use a feature that is not in the spec yet (ES.Next, stage 3): `js-4`.
- A script cannot import or export, a worker or service worker will not take modules, or Node will not treat `.js` as modules: `js-5`, `js-6`.
- An import without `.js` gives a 404, or the VS Code import suggestion does not work: `js-7`.
- Curly braces or none on an import, or `export default` against the slide: `js-8`.
- The console shows 2, 3, 1 although script1 loads first, or a module seems to run once: `js-9`.
- A `var` inside an `if` is still readable after the block, or can a class have a second constructor: `js-10`, `js-11`.
- Quotes and tabs in a string, or tabs showing in a multi-line template: `js-12`.
- What `this` is in a timer callback, or `arguments` is missing in an arrow function: `js-13`.
- A property named after the variable instead of its value, or a Map key that is not a string: `js-14`, `js-24`.
- Nested destructuring is hard to read, or a missing argument is undefined: `js-15`, `js-16`.
- Which global object to use across Node, browsers and workers: `js-17`.
- Cannot read properties of undefined, reading city, or an optional-chaining dot on everything: `js-19`; a default for null: `js-18`.
- Copy or combine objects without changing the originals: `js-20`.
- A private field is still visible in dev tools, or private against TypeScript private: `js-21`.
- `match` returns only the first result, or what `matchAll` returns: `js-22`, `js-40`.
- A Set of six values has size five, or after assigning null the object seems deleted: `js-23`, `js-25`.
- A weak reference reads null, or whether a symbol fits in a WeakSet: `js-25`, `js-38`.
- A generator call does not give 1 or 2, or loop over a class with `for...of`: `js-26`.
- `sort` changed the original array: `js-27`.
- Waiting for several requests, or racing a cache against the network: `js-29`; always return a promise: `js-30`.
- Await is only valid in async functions, or a `let` inside `try` is not visible after the block: `js-31`.
- Await at the top of a script, or async/await needs a wrapper function: `js-32`, `js-33`.
- Faster recursion with proper tail calls: `js-34`.
- A proxy handler key does nothing: `js-35`.
- Rethrow an error with context: `js-36`; a hashbang gives an unexpected token in the browser: `js-37`.
- A tagged template gets the strings and no values: `js-39`.
- A sticky regular expression finds nothing the second time: notes in `references/advanced-features.md`.

## Where the courses disagree

One course (Firtman, 2024-07-30); the differences are site page or slide against video, video against video, or a lesson annotation against the transcript. Log: the conflicts log of the harvest project (not bundled). Unresolved unless noted.

- `SV-js-1` which stages count as ES.Next (slide says 3 or 4, video adds the new 2.7); rule `js-4`.
- `SV-js-2` whether a transpiler brings polyfills (slide yes, video presents them as separate solutions); rule `js-2`.
- `SV-js-5` allowed import paths and the extension; rule `js-7`.
- `ER-js-1` the default export line on slide 51 against `export default`; rule `js-8`.
- `WV-js-2` and `ER-js-3` what `matchAll` returns and whether `match` returns every result; rule `js-22`.
- `CI-js-2` when a weakly held object is gone (already collected, or a candidate at some unknown time); rules `js-25`, `js-38`.
- `ER-js-7` whether a symbol can go in a WeakSet (video no, annotation yes); rule `js-25`.
- `SV-js-6` (both hold) ES6 is safe on every browser, with IE11 left out.
- No rule depends on `SV-js-3`, `SV-js-4`, `WV-js-1`, `WV-js-3`, `WV-js-4`, `WV-js-5`, `WV-js-6`, `WV-js-7`, `WV-js-8`, `CI-js-1`, `CI-js-3`, `ER-js-2`, `ER-js-4`, `ER-js-5`, `ER-js-6` and `ER-js-8`; several appear in the course notes of the references.

## References (read on demand)

- `references/versions-and-adoption.md`: read when choosing a transpile target or checking engine support. `js-1` to `js-4`, engines, transpilers, polyfills, stages.
- `references/modules-scope-and-classes.md`: read when writing ES module imports, scope or classes. `js-5` to `js-11`, script type module, paths, default exports, import order, `let`, constructors.
- `references/functions-objects-and-destructuring.md`: read when writing arrow functions, objects or destructuring. `js-12` to `js-16`, template strings, arrows and `this`, computed keys, destructuring, defaults.
- `references/language-features-after-es6.md`: read when using nullish, optional chaining or private fields. `js-17` to `js-22`, globalThis, `??`, `?.`, object spread, private fields, `matchAll`.
- `references/collections-iterators-and-generators.md`: read when choosing Set, Map, iterators or generators. `js-23` to `js-27`, Set, Map, weak collections, iterators, copy methods.
- `references/promises-and-async.md`: read when writing promises, async await or top-level await. `js-28` to `js-33`, promise methods, async and await, top-level await.
- `references/advanced-features.md`: read when using proxies, tagged templates, WeakRef or regex groups. `js-34` to `js-40`, tail calls, proxies, error cause, hashbang, WeakRef, tagged templates, regex groups.

Other courses on Frontend Masters teach JavaScript deep foundations and functional JavaScript; they are not covered here, and this course points to them for `this` and functional programming.
