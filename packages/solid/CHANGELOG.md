# solid-silmaril

## 0.6.0

### Minor Changes

- [#41](https://github.com/lxsmnsyc/silmaril/pull/41) [`b55cf5b`](https://github.com/lxsmnsyc/silmaril/commit/b55cf5bb1102348812053546b53948787c58b43b) Thanks [@lxsmnsyc](https://github.com/lxsmnsyc)! - `silmaril/solid` supports Solid 2.0 and drops Solid 1.x: the `solid-js` peer dependency is now `^2.0.0`. Stay on silmaril 0.5 for Solid 1.x.

### Patch Changes

- [#44](https://github.com/lxsmnsyc/silmaril/pull/44) [`84d9236`](https://github.com/lxsmnsyc/silmaril/commit/84d923684392d0194e31c89841c0ec0742a6503a) Thanks [@lxsmnsyc](https://github.com/lxsmnsyc)! - The documentation moved to https://silmaril-docs.pages.dev. The READMEs and the package homepage now link to it. Links to https://silmaril-docs.vercel.app redirect there.
- Updated dependencies [[`84d9236`](https://github.com/lxsmnsyc/silmaril/commit/84d923684392d0194e31c89841c0ec0742a6503a), [`b55cf5b`](https://github.com/lxsmnsyc/silmaril/commit/b55cf5bb1102348812053546b53948787c58b43b)]:
  - silmaril@0.6.0

## 0.5.0

### Minor Changes

- [#31](https://github.com/lxsmnsyc/silmaril/pull/31) [`1eadcda`](https://github.com/lxsmnsyc/silmaril/commit/1eadcda8dd4a86540cafcb688639db95d84d2966) Thanks [@lxsmnsyc](https://github.com/lxsmnsyc)! - Depend on silmaril 0.5. These packages are deprecated: use `silmaril/unplugin` and `silmaril/solid` instead.

### Patch Changes

- Updated dependencies [[`542d677`](https://github.com/lxsmnsyc/silmaril/commit/542d677be559fd88e725f93ba346dcf51428acaf), [`23aef9f`](https://github.com/lxsmnsyc/silmaril/commit/23aef9f6b7c78a5ff84ed620dc44b0376362c03b)]:
  - silmaril@0.5.0

## 0.4.0

### Minor Changes

- [#3](https://github.com/lxsmnsyc/silmaril/pull/3) [`b84d148`](https://github.com/lxsmnsyc/silmaril/commit/b84d148527c80c296e1dd195b61c6dde02a4ceee) Thanks [@lxsmnsyc](https://github.com/lxsmnsyc)! - - Deprecate `rollup-plugin-silmaril` and `vite-plugin-silmaril` in favor of `silmaril/unplugin`, which they now wrap.
  - Deprecate `solid-silmaril` in favor of `silmaril/solid`, which it now re-exports.
  - These packages are ESM only and require Node.js `^22.18.0 || >=24.11.0`.

### Patch Changes

- Updated dependencies [[`b84d148`](https://github.com/lxsmnsyc/silmaril/commit/b84d148527c80c296e1dd195b61c6dde02a4ceee)]:
  - silmaril@0.4.0
