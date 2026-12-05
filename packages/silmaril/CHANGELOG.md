# silmaril

## 0.6.0

### Minor Changes

- [#41](https://github.com/lxsmnsyc/silmaril/pull/41) [`b55cf5b`](https://github.com/lxsmnsyc/silmaril/commit/b55cf5bb1102348812053546b53948787c58b43b) Thanks [@lxsmnsyc](https://github.com/lxsmnsyc)! - `silmaril/solid` supports Solid 2.0 and drops Solid 1.x: the `solid-js` peer dependency is now `^2.0.0`. Stay on silmaril 0.5 for Solid 1.x.

### Patch Changes

- [#44](https://github.com/lxsmnsyc/silmaril/pull/44) [`84d9236`](https://github.com/lxsmnsyc/silmaril/commit/84d923684392d0194e31c89841c0ec0742a6503a) Thanks [@lxsmnsyc](https://github.com/lxsmnsyc)! - The documentation moved to https://silmaril-docs.pages.dev. The READMEs and the package homepage now link to it. Links to https://silmaril-docs.vercel.app redirect there.

## 0.5.1

### Patch Changes

- [#37](https://github.com/lxsmnsyc/silmaril/pull/37) [`a038d1e`](https://github.com/lxsmnsyc/silmaril/commit/a038d1ee338de25e2189657888ef19c99293efa2) Thanks [@lxsmnsyc](https://github.com/lxsmnsyc)! - Resolve a reference to an enum member inside the enum body to the member, not to an outer binding with the same name. Before, `let A = 0; A = 1; enum E { A = 2, B = A }` in a setup compiled `B = A` to `B = $$get($s, 0)`.

## 0.5.0

### Minor Changes

- [#20](https://github.com/lxsmnsyc/silmaril/pull/20) [`542d677`](https://github.com/lxsmnsyc/silmaril/commit/542d677be559fd88e725f93ba346dcf51428acaf) Thanks [@lxsmnsyc](https://github.com/lxsmnsyc)! - silmaril 0.5 compiles with `silmaril/compiler` and runs on a new runtime built on a static reactive graph. A write runs only the code that reads the written variable. Recompile your code: modules compiled by 0.4 do not run on the 0.5 runtime.
  
  Removed and added:
  
  - Remove `silmaril/babel`. Use `silmaril/unplugin` in a bundler, or `compile` from `silmaril/compiler`.
  - Remove the `babel` option of `silmaril/unplugin`. The plugin now calls `silmaril/compiler`.
  - Remove the `@babel/core`, `@babel/helper-module-imports` and `@babel/types` dependencies.
  - Add the `silmaril/compiler` entry: `compile`, `ready`, `CompileError` and the `CompileOptions`, `CompileResult` and `SourceMap` types. `compile` runs every compile-time check and throws `CompileError` with a location and a code frame. It returns the code with a source map that points back to the original positions.
  - `silmaril` depends on `oxc-parser` (exact version) and `magic-string`. Only `silmaril/compiler` and `silmaril/unplugin` use them. `@oxc-parser/binding-wasm32-wasip1` is an optional peer dependency at the same version as `oxc-parser`, for running the compiler in a browser.
  - `silmaril` exports the new runtime. Add `tick()`, which resolves after the queued `$` bodies have run. The helpers that compiled code calls changed. `$$context` and `$$subscribe` are gone, and `$$update`, `$$sync`, `$$effect`, `$$mount` and `$$destroy` take new arguments. `$$root`, `$$composable`, `$$get`, `$$set`, `$$memo` and `$$store` are new. The public names (`$$`, `$`, `$sync`, `$skip`, `$store`, `$composable`, `onMount`, `onDestroy`, `Store`), `silmaril/store` and `silmaril/solid` keep their API.
  
  Scheduling:
  
  - A write runs only the computed variables, `$sync` and `$` bodies that read the written variable. 0.4 ran and compared every `$sync` and computed variable of the instance on every write.
  - Computed variables run before `$sync` bodies, in declaration order. 0.4 ran them in one list in source order.
  - `$` runs in one microtask flush for all scopes, in a fixed order (parents before children). 0.4 used one `setTimeout` per instance, so a child's `$` could run before its parent's.
  - A queued `$` runs even if the values it read returned to their old values before the flush. 0.4 compared at flush time and skipped it.
  - Inside a running `$sync` body, a write runs the `$sync` bodies it queues after the outermost body returns. 0.4 ran them at once, inside the write. A body that writes a value and then writes the old value back now runs the other bodies once, where 0.4 ran them twice.
  - An entry that writes what it reads runs again until the value settles. More than 10,000 runs in one flush throw `Error('Update loop')`.
  - An error in one computed variable, `$sync` or `$` does not stop the others. The first error is thrown after the flush. In 0.4 it stopped the other `$sync` bodies until the next write.
  - A setup, a run or a composable that throws is disposed. 0.4 left it alive with its subscriptions.
  
  Tracking:
  
  - A `$` or `$sync` body runs again only for reads outside its nested `$` and `$sync` calls. A nested call tracks outer variables on its own. In 0.4, writing a variable read only by the nested call also ran the outer body again.
  - Reads inside a nested `$$` or `$composable` do not count for the code around it, and such a call is never a computed variable.
  - A call by name to a local function tracks what the function reads. 0.4 did not track reads inside called functions. Code that calls a helper now reruns when a variable the helper reads changes. This also works when the helper is declared after the call.
  - Only declarations that are written, read a reactive value or bind a store are reactive. Others are plain values.
  - Declarations inside loops are plain locals. `$store` in a loop is a compile error.
  - A destructuring assignment writes each target on its own, so a `$sync` that reads two targets runs once per changed target.
  - A value passed between scopes through a store is a new write in the receiving scope.
  - `$composable` gets its own scope instead of sharing the caller's. Its `onMount` and `onDestroy` callbacks still run at the place of the call, but the child scopes of its entries are disposed with the composable.
  - A read of a reactive variable before its declaration returns `undefined`. 0.4 threw a `ReferenceError`.
  
  Compile errors:
  
  - `$` and `$sync` inside loops.
  - The `/* $skip */` comment. Use `$skip(expression)`.
  - A reactive variable used as a JSX tag name.
  - A write to a `const`. 0.4 turned top-level `const` into `let`.
  - Code that compiled in 0.4 and threw when it ran. That is `$` or `$sync` in a nested function, and `onMount` or `onDestroy` outside a setup. A compile-time name used other than as a call is also an error.
  - `$$` or `$composable` with an argument that is not a function says `<name> must be called with a function.` 0.4 said `<name> argument must be ArrowFunctionExpression or FunctionExpression`.

### Patch Changes

- [#26](https://github.com/lxsmnsyc/silmaril/pull/26) [`23aef9f`](https://github.com/lxsmnsyc/silmaril/commit/23aef9f6b7c78a5ff84ed620dc44b0376362c03b) Thanks [@lxsmnsyc](https://github.com/lxsmnsyc)! - The `Store` class from `silmaril/store` types its `subscribe` callback as `(value: T) => void`, matching the value it passes.

## 0.4.1

### Patch Changes

- [#21](https://github.com/lxsmnsyc/silmaril/pull/21) [`61b30ce`](https://github.com/lxsmnsyc/silmaril/commit/61b30ce6d657a238ced02a1b777a450dbf57de44) Thanks [@lxsmnsyc](https://github.com/lxsmnsyc)! - - `$$(value)` throws when the argument is not an arrow function or a function expression. It compiled without an error before.
  - `$skip(expr)` compiles to `expr` and leaves the variables read inside it out of dependency tracking. It threw at runtime before.

- [#21](https://github.com/lxsmnsyc/silmaril/pull/21) [`e8209b3`](https://github.com/lxsmnsyc/silmaril/commit/e8209b304330da984d6175738f295cfd641c69f1) Thanks [@lxsmnsyc](https://github.com/lxsmnsyc)! - A `$$` nested inside another `$$` compiles with one `_$$context()` instead of two.

## 0.4.0

### Minor Changes

- [#3](https://github.com/lxsmnsyc/silmaril/pull/3) [`b84d148`](https://github.com/lxsmnsyc/silmaril/commit/b84d148527c80c296e1dd195b61c6dde02a4ceee) Thanks [@lxsmnsyc](https://github.com/lxsmnsyc)! - - Add `silmaril/unplugin`, a bundler plugin for Vite, Rollup, Rolldown, esbuild, webpack, Rspack, Rsbuild, Farm and Bun.
  - Add `silmaril/solid` with `fromSignal` and `fromStore`, moved from `solid-silmaril`.
  - The bundler plugin only compiles `.js`, `.jsx`, `.ts` and `.tsx` modules that contain `silmaril` when no `filter.include` is set.
  - `silmaril` is ESM only and requires Node.js `^22.18.0 || >=24.11.0`.
  - The Babel plugin and `silmaril/unplugin` use Babel 8.
  - Compiled output adds the runtime helpers to the existing `silmaril` import instead of adding one import per helper.
