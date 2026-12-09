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
