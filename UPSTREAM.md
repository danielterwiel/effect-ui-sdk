# Upstream

| | |
| --- | --- |
| Package | `@ui-sdk/react` (the original for every gate), over `@ui-sdk/core` (the pinned dependency) |
| Repository | https://github.com/vercel-labs/ui |
| Version | 0.1.0-beta.24 (`@ui-sdk/react` and `@ui-sdk/core`) |
| Tag | `@ui-sdk/react@0.1.0-beta.24` (the same commit carries `@ui-sdk/core@0.1.0-beta.24`) |
| Commit | 8285d3442736d1a6d26a31c2f34d5672a5e254be |
| Licence | Apache-2.0, "Copyright 2026 Vercel, Inc."; no `NOTICE` file at the tag |
| Fetched on | 2026-12-09 |

## The base this repository was built on

| | |
| --- | --- |
| Package | `@gaganref/ui-sdk-effect` |
| Repository | https://github.com/gaganref/ui-sdk-effect |
| Version | 0.1.0-beta.24-fork.4 |
| Commit | 6e3450476e1cdd1d5c7631e0a448a067e79f1289 |
| Licence | Apache-2.0, with a `NOTICE` file, reproduced in [NOTICE](NOTICE) |
| Its own origin | `packages/effect` of https://github.com/Saissaken/ui, branch `effect-ui-adapter`, commit f30939a15da4c8016f31934ad13fd47f48d64c31 |

## What was taken

| From | To here | How |
| --- | --- | --- |
| vercel-labs/ui `LICENSE` | `upstream/LICENSE` and the top of `LICENSE` | byte-identical; `LICENSE` adds one copyright line |
| vercel-labs/ui `packages/react/test` | `upstream/` | byte-identical, never edited; carried file by file as each is ported, see the README for the count |
| vercel-labs/ui `tests/` (specs, fixtures, perf, `fixtures.ts`, `fixture-files.ts`, `css.d.ts`) | `e2e/tests/` | byte-identical, never edited |
| vercel-labs/ui `apps/playground/` (page, styles, React fixtures) | `e2e/apps/playground/` | byte-identical but `src/index.ts`: see [CHANGES.md](CHANGES.md) |
| gaganref/ui-sdk-effect `e2e/playground/` (entry, server-render plugin, Effect fixtures) | `e2e/apps/playground/` | changed: see [CHANGES.md](CHANGES.md) |
| gaganref/ui-sdk-effect `src/` | `src/` | changed: see [CHANGES.md](CHANGES.md) |
| gaganref/ui-sdk-effect `test/` | `test/base/` | changed: import paths only |

## Test files of `@ui-sdk/react` that are not carried

39 of 147. The count in brackets is how many of a file's tests pass, unchanged, over the test-only layer in `compat/`; a file is carried only when all of its tests pass or have a reason in `parity.overrides.json`.

| File | Why it is not done |
| --- | --- |
| `after-mount` | Its cases come from a fixture of `packages/core`. The base carries that check in its own form (`test/base/after-mount*`). |
| `agent-menu-item-action` (4 of 5) | The layer does not draw a menu item's element as a `Button` component. |
| `agent-own-run`, `part-key-trade` | They build a component with React's `createParts`; the layer has no counterpart for it. |
| `button` | `@ui-sdk/react` hands the press details to `onClick`. Here a press is the view's own `click` handler, without the details. |
| `command-ssr` (2 of 3) | A data command whose list is left out: the view draws the list here. |
| `date-picker-input-text` (2 of 3) | The layer writes the input's start value as an attribute only. A date picker drawn in a view passes the same steps (checked by hand, no test kept). |
| `date-picker-reopen` | The layer does not draw a calendar grid by itself. Not checked. |
| `field-autofocus` | React focuses an `autoFocus` control when it mounts, and `Activity` hides a tree. Effect UI writes the attribute. |
| `input-clear-initial` | The layer reads the clear button before its group knows the input. The same page in a view shows the button in the first markup (checked by hand, no test kept). |
| `outside-trigger` (11 of 13) | A file input with no parts of its own, which the layer leaves empty, and server markup compared with Effect UI's comments in it. |
| `placed-content-late-items` (1 of 6) | React draws a data list's content when the author drew none, and looks for one in the author's components. Here the view draws it. |
| `preferences` | `usePreference` is a hook. `test/early-window.test.ts` covers one case of this package's own preferences; the rest is not checked. |
| `select-value-icon-items` (1 of 2) | The value's icon of a select with root `items`, before it opens. A select drawn in a view shows it (checked by hand, no test kept). |
| `toast-without-resize-observer`, `toast.ssr` (2 of 3) | The layer does not draw a toast region from a function child. |
| `token-input` (4 of 6), `token-input-trigger-menu-aria`, `trigger-menu-kept-empty` | `renderToken` and a trigger menu around another component's editor are not in the layer. Not checked. |
| `typed-before-hydration` (10 of 12) | Two tests of a token input. The conformance test of the same behaviour (`token-input.ssr.spec.ts:35`) fails for `@ui-sdk/react` too. Not checked further. |
| 19 type tests (`*.test-d.ts`, `*.test-d.tsx`) | They are JSX and cannot be carried as they are. 17 have a counterpart that `bun run typecheck` compiles: accordion, checkbox group, combobox, listbox, menu, multiple-variable, navigation menu, radio group, toggle group, tree and trigger menu in `test/generics.test-d.ts`; entry types, popup payload, readonly, select, slider and tabs in `test/base/`. What they check and this package does not do is in the README's known differences. `render-prop` and `use-part` check React's `render` prop and `usePart`, which this package does not have. |

## How to check the copy

```sh
git clone https://github.com/vercel-labs/ui .cache/upstream
git -C .cache/upstream checkout 8285d3442736d1a6d26a31c2f34d5672a5e254be
for file in $(cd upstream && find . -type f ! -name LICENSE); do cmp "upstream/$file" ".cache/upstream/packages/react/test/$file"; done
cmp upstream/LICENSE .cache/upstream/LICENSE
for part in specs fixtures perf fixtures.ts fixture-files.ts css.d.ts; do diff -r -x README.md "e2e/tests/$part" ".cache/upstream/tests/$part"; done

git clone https://github.com/gaganref/ui-sdk-effect .cache/base
git -C .cache/base checkout 6e3450476e1cdd1d5c7631e0a448a067e79f1289
diff -r .cache/base/src src
```

The last command shows every change made to the base's source.
