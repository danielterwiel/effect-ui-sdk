# Changes to the files this repository was built on

Apache-2.0, section 4b, asks that changed files say so. This file is that statement. The sources and their commits are in [UPSTREAM.md](UPSTREAM.md); the base's own notice is in [NOTICE](NOTICE).

## `src/`, from `@gaganref/ui-sdk-effect` 0.1.0-beta.24-fork.4 `src/`

Every file:

- Code comments were removed, except `/* @__PURE__ */` and lint directives.
- Relative imports carry the `.ts` extension.

By file:

| File | Change |
| --- | --- |
| `create-parts.ts` | Three index reads carry a non-null assertion, for `noUncheckedIndexedAccess`. |
| `overlays.ts` | A toast's cancel button passes `action` only when the toast has an `onCancel`, for `exactOptionalPropertyTypes`. |

## `test/base/`, from `@gaganref/ui-sdk-effect` 0.1.0-beta.24-fork.4 `test/`

- Import paths point at this repository's `src/` and `node_modules/`.
- `token-input.test.ts`: the test "tokens a token input starts with show only what the render function renders, or their label without it" was marked `it.fails` for a defect of `effect` 4.2.0. It passes on `effect` 4.2.1, so the marker is removed and the test must pass.

## `e2e/`, the conformance suite

| Files | From | Change |
| --- | --- | --- |
| `e2e/tests/specs/`, `e2e/tests/fixtures/`, `e2e/tests/perf/` (without its README), `e2e/tests/fixtures.ts`, `fixture-files.ts`, `css.d.ts` | vercel-labs/ui `tests/` | None: byte-identical. |
| `e2e/apps/playground/index.html`, `src/index.css`, `src/fixtures/**/react*.tsx` and the shared `classes`, `shell`, `variants`, `styles`, `shared`, `data` files | vercel-labs/ui `apps/playground/` | None: byte-identical. |
| `e2e/apps/playground/src/index.ts` | vercel-labs/ui `apps/playground/src/index.ts` | The list of frameworks is `react` and `effect`. |
| `e2e/apps/playground/src/main.ts`, `ssr-plugin.ts`, `src/effect/mount.ts`, `src/ssr/effect.ts`, `src/ssr/effect-hydrate.ts` | `@gaganref/ui-sdk-effect` `e2e/playground/` | `main.ts` loads core's modules from this repository's `node_modules`. |
| `e2e/apps/playground/src/fixtures/**/effect*.ts` | `@gaganref/ui-sdk-effect` `e2e/playground/src/fixtures/` | Imports of `@gaganref/ui-sdk-effect` became `@danielterwiel/effect-ui-sdk`. Later changes are listed below by file. |
| `e2e/tests/playwright.config.ts`, `e2e/apps/playground/vite.config.ts` | written here | Projects for both adapters from one build: `effect`, `effect-data`, `effect-ssr`, `effect-portal`, `effect-sheet` and the same five for `react`. |
