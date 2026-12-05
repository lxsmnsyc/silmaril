# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

silmaril is compile-time reactivity for JS. Users write plain `let` variables inside `$$(() => { ... })`; the compiler finds which code reads each variable and rewrites the module so a write reruns only that code. The runtime has no dependencies and must stay under 1.5 kB gzipped (enforced by `test/size.test.ts`).

## Commands

pnpm workspace (pnpm 12, Node `^22.18.0 || >=24.11.0`, ESM only).

```bash
pnpm install
pnpm build              # tsdown, all packages/*
pnpm test               # vitest, all packages/*
pnpm type-check         # tsc in every workspace package
pnpm lint               # oxlint
pnpm format             # oxfmt (format:check in CI)
pnpm build:examples
pnpm --filter website dev
pnpm --filter website check:samples --strict   # compiles and runs every `js live` docs sample
```

Single test, from `packages/silmaril`:

```bash
pnpm vitest run test/compiler/codegen/fixtures.test.ts
pnpm vitest run -t "fixture order"
pnpm vitest run --project solid      # projects: node, solid
```

CI (`.github/workflows/ci.yml`) runs format:check, lint, build, type-check, test, build:examples, website build and check:samples. CI skips `docs/**` changes and draft PRs.

## Layout

- `packages/silmaril` is the only real package. Its entries (see `tsdown.config.ts`):
  - `src/` runtime (`silmaril`)
  - `compiler/` the compiler (`silmaril/compiler`)
  - `store/`, `solid/` runtime add-ons
  - `unplugin/` bundler plugin wrapping `compile`
- `packages/rollup`, `packages/vite`, `packages/solid` are deprecated shims re-exporting from `silmaril`. Changesets links all four versions.
- `examples/` demo apps, `benchmarks/`, `website/` docs site (brumate + Vite; pages in `website/docs/*.md`, deployed to Cloudflare Pages at https://silmaril-docs.pages.dev, configured in the Pages dashboard; `website/vercel.json` only redirects the old Vercel address there; `website/scripts/flatten-pages.ts` writes pages as `<path>.html` so Pages serves them without a trailing slash).
- `docs/roadmaps/<name>/` parallel roadmaps (GOAL.md, nodes, contracts). Each has its own CLAUDE.md with rules for node agents.

## Compiler architecture

`compile(code, { filename })` in `compiler/index.ts` is synchronous and runs in Node and the browser (the website compiles live samples; `test/compiler/analysis/no-node-imports.test.ts` guards against Node imports).

1. **Analysis** (`compiler/analysis/`): parse with `oxc-parser`, resolve scopes, find silmaril imports, build a `ModuleModel`. Returns `null` when the module imports no compile-time name, and the source passes through untouched. Errors are thrown as `CompileError` with a location.
2. **Codegen** (`compiler/codegen/`): edits the original text with `magic-string` from the model only, never from the AST. Edit rules are in the header comment of `codegen/index.ts` (one pre-order walk, `update` not `overwrite`, no overlapping ranges, each identifier replaced at most once). Breaking them corrupts output or source maps.

Compiled output model (detailed in `website/docs/internals.md`): each `$$`/`$composable` setup is a scope; declarations that are written, read reactive values, or bind a store get numbered slots. Entries (memos and store write-backs, then `$sync`, then `$`, each group in source order) get numbered ids. The compiler emits a constant graph `slot -> reading entries`, and reads/writes become `$$get(scope, slot)` / `$$set(scope, slot, value)`. The runtime never builds the graph; it only queues readers on `Object.is` changes and drains. The compiled output and `$$*` runtime functions are not public API.

## Tests (`packages/silmaril/test`)

- `runtime/fixtures/<name>/` holds `input.js`, `output.js` and `expected.json` (logs, or `compileError`). Codegen fixture tests compile `input.js`, compare with normalized `output.js`, then run it and compare logs. Runtime fixture tests run `output.js` directly.
- `behavior/` runs case files through every pipeline in `behavior/pipelines/` (source compiled by the compiler, then executed).
- `model/` property-based tests (fast-check): random programs checked against a plain-JS oracle (`model/oracle.ts`) that encodes the documented semantics.
- `solid/` runs under the `solid` vitest project, which resolves solid-js's browser dev build so effects run.

## Conventions

- Add a changeset (`pnpm changeset`) when published behavior changes.
- Docs and roadmap changes go straight to `main`; code changes go through PRs.
- Docs samples marked `js live` must compile and run (checked by `check:samples`).
