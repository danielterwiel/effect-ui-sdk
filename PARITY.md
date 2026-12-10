# Parity with the original tests

Written by `bun run parity` from `upstream/` (originals) and `test/` (port). Do not edit by hand: reasons live in `parity.overrides.json` and `known-failing.json`.

Result: **PASS**

## Totals

| Measure | Count |
| --- | --- |
| Original test files | 8 |
| Original tests | 17 |
| ported (nothing but imports changed) | 0 |
| adapted (reason recorded) | 17 |
| not-applicable (reason recorded) | 0 |
| not-exposed (API named) | 0 |
| missing | 0 |
| failing (listed in known-failing.json) | 0 |
| Entries in known-failing.json | 0 |
| Entries in known-failing.json that match no original test | 0 |
| Of the ported and adapted: skipped or todo in the original too | 0 |
| Fewer expect calls than the original, reason recorded | 0 |
| Tests only in the port | 277 |
| Original lines unchanged, files with a counterpart | 42.6% (201 of 472) |
| Problems | 0 |

## Files

| Original file | Tests | ported | adapted | not-applicable | not-exposed | missing | failing (listed) | Only in the port | Lines unchanged | Code outside the tests |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `upstream/author-attributes-ssr.test.tsx` | 2 | 0 | 2 | 0 | 0 | 0 | 0 | 1 | 53.5% (23 of 43) | changed |
| `upstream/calendar-ssr.test.tsx` | 2 | 0 | 2 | 0 | 0 | 0 | 0 | 1 | 73.9% (17 of 23) | changed |
| `upstream/close-actions.test.tsx` | 2 | 0 | 2 | 0 | 0 | 0 | 0 | 0 | 27.1% (23 of 85) | changed |
| `upstream/color-picker-presets-popover.test.tsx` | 2 | 0 | 2 | 0 | 0 | 0 | 0 | 0 | 32.4% (23 of 71) | changed |
| `upstream/exports.test.ts` | 2 | 0 | 2 | 0 | 0 | 0 | 0 | 0 | 80.4% (41 of 51) | changed |
| `upstream/file-input-ssr.test.tsx` | 5 | 0 | 5 | 0 | 0 | 0 | 0 | 0 | 45.8% (49 of 107) | changed |
| `upstream/key-prop-default-key.test.tsx` | 1 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 43.6% (17 of 39) | changed |
| `upstream/rename-focused-option.test.tsx` | 1 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 15.1% (8 of 53) | changed |

## adapted

The test was rewritten to run on Effect UI; its premise must be the same as the original's.

| Original file | Tests | Reason |
| --- | --- | --- |
| `upstream/author-attributes-ssr.test.tsx` | all 2 | The test is written for Effect UI: React's components and JSX become one component call whose view decorates its own elements, and renderToString becomes HtmlServer.renderToHtml. The markup it asserts is the original's. |
| `upstream/calendar-ssr.test.tsx` | all 2 | The test is written for Effect UI: React's components and JSX become one component call whose view decorates its own elements, and renderToString becomes HtmlServer.renderToHtml. The markup it asserts is the original's. |
| `upstream/close-actions.test.tsx` | all 2 | The test is written for Effect UI: React's components and JSX become one component call whose view decorates its own elements, and createRoot with act becomes a mount in a container followed by a wait for the scheduler. What it asserts is the original's. |
| `upstream/color-picker-presets-popover.test.tsx` | all 2 | The test is written for Effect UI: React's components and JSX become one component call whose view decorates its own elements, and createRoot with act becomes a mount in a container followed by a wait for the scheduler. What it asserts is the original's. |
| `upstream/exports.test.ts` | all 2 | This package has a root entry and one export map that points into dist, so the test maps the root key to index, checks both files of each entry and compares the keys with the export map of @ui-sdk/react instead of with publishConfig. |
| `upstream/file-input-ssr.test.tsx` | all 5 | The test is written for Effect UI: React's components and JSX become one component call whose view decorates its own elements, and renderToString becomes HtmlServer.renderToHtml. The markup it asserts is the original's. |
| `upstream/key-prop-default-key.test.tsx` | all 1 | The test is written for Effect UI: React's components and JSX become one component call whose view decorates its own elements, and createRoot with act becomes a mount in a container followed by a wait for the scheduler. What it asserts is the original's. |
| `upstream/rename-focused-option.test.tsx` | all 1 | The test is written for Effect UI: React's components and JSX become one component call whose view decorates its own elements, and createRoot with act becomes a mount in a container followed by a wait for the scheduler. What it asserts is the original's. |

## Test files only in the port

| File | Tests |
| --- | --- |
| `test/base/agent-off-page-order.test.ts` | 1 |
| `test/base/async-options-ssr.test.ts` | 1 |
| `test/base/async-options.test.ts` | 1 |
| `test/base/attrs.test.ts` | 2 |
| `test/base/author-ids-ssr.test.ts` | 6 |
| `test/base/author-ids.test.ts` | 4 |
| `test/base/autocomplete-ssr.test.ts` | 1 |
| `test/base/button.test.ts` | 4 |
| `test/base/calendar.test.ts` | 2 |
| `test/base/checkbox-group-options.test.ts` | 2 |
| `test/base/close-by-prop.test.ts` | 1 |
| `test/base/collapsible.test.ts` | 1 |
| `test/base/combobox-ssr.test.ts` | 4 |
| `test/base/command-ssr.test.ts` | 3 |
| `test/base/components-ssr.test.ts` | 20 |
| `test/base/composites-ssr.test.ts` | 15 |
| `test/base/controlled-dialog.test.ts` | 3 |
| `test/base/controlled-text.test.ts` | 7 |
| `test/base/data-lists.test.ts` | 9 |
| `test/base/date-input-ssr.test.ts` | 2 |
| `test/base/date-input.test.ts` | 4 |
| `test/base/default-value-in-field.test.ts` | 1 |
| `test/base/dialog-ssr.test.ts` | 5 |
| `test/base/disabled-container-and-urls.test.ts` | 3 |
| `test/base/display-ssr.test.ts` | 4 |
| `test/base/drawer-ssr.test.ts` | 7 |
| `test/base/events.test.ts` | 3 |
| `test/base/expert-review.test.ts` | 1 |
| `test/base/fanout.test.ts` | 2 |
| `test/base/field-description-ids.test.ts` | 2 |
| `test/base/field-missing-parts-ssr.test.ts` | 2 |
| `test/base/file-input.test.ts` | 2 |
| `test/base/group-read.test.ts` | 4 |
| `test/base/helpers.ts` | 1 |
| `test/base/hover-card-ssr.test.ts` | 2 |
| `test/base/in-place-arrays.test.ts` | 4 |
| `test/base/menu-checkbox-indicator.test.ts` | 1 |
| `test/base/menu-context-platform.test.ts` | 1 |
| `test/base/menu-ssr.test.ts` | 4 |
| `test/base/menu-unnamed-radio.test.ts` | 1 |
| `test/base/menubar-ssr.test.ts` | 1 |
| `test/base/outside-trigger.test.ts` | 10 |
| `test/base/overlays.test.ts` | 4 |
| `test/base/own-content-ssr.test.ts` | 1 |
| `test/base/pagination.test.ts` | 4 |
| `test/base/parts.test.ts` | 6 |
| `test/base/popover.test.ts` | 2 |
| `test/base/presence-reruns.test.ts` | 3 |
| `test/base/prompt-input-ssr.test.ts` | 4 |
| `test/base/rebind-in-place.test.ts` | 1 |
| `test/base/render-disabled-button.test.ts` | 1 |
| `test/base/replaced-objects.test.ts` | 2 |
| `test/base/select-value-ssr.test.ts` | 2 |
| `test/base/select-value.test.ts` | 8 |
| `test/base/shadow-click-guard.test.ts` | 5 |
| `test/base/shared-element-slot.test.ts` | 3 |
| `test/base/sheet-viewport.test.ts` | 1 |
| `test/base/slider-ssr.test.ts` | 4 |
| `test/base/slot-state.test.ts` | 4 |
| `test/base/tabs-ssr.test.ts` | 1 |
| `test/base/tabs.test.ts` | 1 |
| `test/base/text-inputs-ssr.test.ts` | 18 |
| `test/base/toast-ssr.test.ts` | 3 |
| `test/base/toggle-ssr.test.ts` | 3 |
| `test/base/token-input.test.ts` | 2 |
| `test/base/tooltip-ssr.test.ts` | 4 |
| `test/base/tree.test.ts` | 2 |
| `test/base/virtualizer-find.test.ts` | 1 |
| `test/base/with-features.test.ts` | 2 |
| `test/container.test.ts` | 10 |
| `test/early-window.test.ts` | 6 |
| `test/item-labels-ssr.test.ts` | 7 |
| `test/item-labels.test.ts` | 2 |
| `test/nested-parts.test.ts` | 2 |
| `test/readme.example.test.ts` | 2 |
