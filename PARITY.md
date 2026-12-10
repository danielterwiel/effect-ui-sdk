# Parity with the original tests

Written by `bun run parity` from `upstream/` (originals) and `test/` (port). Do not edit by hand: reasons live in `parity.overrides.json` and `known-failing.json`.

Result: **PASS**

## Totals

| Measure | Count |
| --- | --- |
| Original test files | 68 |
| Original tests | 177 |
| ported (nothing but imports changed) | 160 |
| adapted (reason recorded) | 17 |
| not-applicable (reason recorded) | 0 |
| not-exposed (API named) | 0 |
| missing | 0 |
| failing (listed in known-failing.json) | 0 |
| Entries in known-failing.json | 0 |
| Entries in known-failing.json that match no original test | 0 |
| Of the ported and adapted: skipped or todo in the original too | 0 |
| Fewer expect calls than the original, reason recorded | 0 |
| Tests only in the port | 286 |
| Original lines unchanged, files with a counterpart | 95.4% (5,602 of 5,873) |
| Problems | 0 |

## Files

| Original file | Tests | ported | adapted | not-applicable | not-exposed | missing | failing (listed) | Only in the port | Lines unchanged | Code outside the tests |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `upstream/act-mount.test.tsx` | 2 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (127 of 127) | same |
| `upstream/agent-checkbox-group-items.test.tsx` | 4 | 4 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (159 of 159) | same |
| `upstream/agent-command-run.test.tsx` | 3 | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (114 of 114) | same |
| `upstream/agent-input-read-only.test.tsx` | 2 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (70 of 70) | same |
| `upstream/agent-nested-page-order.test.tsx` | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (65 of 65) | same |
| `upstream/agent-open-disabled-trigger.test.tsx` | 6 | 6 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (178 of 178) | same |
| `upstream/agent-resizable-disabled-handle.test.tsx` | 2 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (57 of 57) | same |
| `upstream/agent-shared-dialog-row.test.tsx` | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (90 of 90) | same |
| `upstream/agent-single-value.test.tsx` | 3 | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (95 of 95) | same |
| `upstream/agent-text-field-value.test.tsx` | 2 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (77 of 77) | same |
| `upstream/agent-toggle-group-disabled.test.tsx` | 9 | 9 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (274 of 274) | same |
| `upstream/agent-toggle-own-callback.test.tsx` | 2 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (80 of 80) | same |
| `upstream/agent-trigger-menu-editor-name.test.tsx` | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (58 of 58) | same |
| `upstream/author-attributes-ssr.test.tsx` | 2 | 0 | 2 | 0 | 0 | 0 | 0 | 1 | 53.5% (23 of 43) | changed |
| `upstream/author-attributes.test.tsx` | 6 | 6 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (129 of 129) | same |
| `upstream/calendar-ssr.test.tsx` | 2 | 0 | 2 | 0 | 0 | 0 | 0 | 1 | 73.9% (17 of 23) | changed |
| `upstream/carousel-ssr.test.tsx` | 2 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (61 of 61) | same |
| `upstream/checkbox-group-set-all.test.tsx` | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (42 of 42) | same |
| `upstream/close-actions.test.tsx` | 2 | 0 | 2 | 0 | 0 | 0 | 0 | 0 | 27.1% (23 of 85) | changed |
| `upstream/close-by-prop.test.tsx` | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (110 of 110) | same |
| `upstream/color-picker-presets-popover.test.tsx` | 2 | 0 | 2 | 0 | 0 | 0 | 0 | 0 | 32.4% (23 of 71) | changed |
| `upstream/combobox-text-match.test.tsx` | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (81 of 81) | same |
| `upstream/command-default-reveal.test.tsx` | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (89 of 89) | same |
| `upstream/command-empty-announced-once.test.tsx` | 2 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (58 of 58) | same |
| `upstream/command-group-ssr.test.tsx` | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (29 of 29) | same |
| `upstream/date-input-form-events.test.tsx` | 3 | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (109 of 109) | same |
| `upstream/dialog-removed-opener.test.tsx` | 5 | 5 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (186 of 186) | same |
| `upstream/dialog.ssr.test.tsx` | 5 | 5 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (93 of 93) | same |
| `upstream/drawer.ssr.test.tsx` | 6 | 6 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (122 of 122) | same |
| `upstream/exports.test.ts` | 2 | 0 | 2 | 0 | 0 | 0 | 0 | 0 | 80.4% (41 of 51) | changed |
| `upstream/field-description-ids.test.tsx` | 2 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (77 of 77) | same |
| `upstream/field-set-group-name.test.tsx` | 5 | 5 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (111 of 111) | same |
| `upstream/field.test.tsx` | 3 | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (114 of 114) | same |
| `upstream/file-input-ssr.test.tsx` | 5 | 0 | 5 | 0 | 0 | 0 | 0 | 0 | 45.8% (49 of 107) | changed |
| `upstream/forms-ssr.test.tsx` | 11 | 11 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (316 of 316) | same |
| `upstream/hidden-until-found.test.tsx` | 3 | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (178 of 178) | same |
| `upstream/input-cancel-types.test.tsx` | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (52 of 52) | same |
| `upstream/input-reset.test.tsx` | 4 | 4 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (125 of 125) | same |
| `upstream/key-prop-default-key.test.tsx` | 1 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 43.6% (17 of 39) | changed |
| `upstream/menu-final-focus.test.tsx` | 3 | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (72 of 72) | same |
| `upstream/menu-shortcut-platform.test.tsx` | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (43 of 43) | same |
| `upstream/menu-unnamed-radio.test.tsx` | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (52 of 52) | same |
| `upstream/menubar-ssr.test.tsx` | 3 | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (63 of 63) | same |
| `upstream/navigation-menu-ssr.test.tsx` | 3 | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (67 of 67) | same |
| `upstream/number-input.test.tsx` | 3 | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (136 of 136) | same |
| `upstream/popover-nested-open-shows.test.tsx` | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (48 of 48) | same |
| `upstream/popover-suspense-trigger.test.tsx` | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (50 of 50) | same |
| `upstream/popover.ssr.test.tsx` | 6 | 6 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (109 of 109) | same |
| `upstream/presentation.ssr.test.tsx` | 2 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (108 of 108) | same |
| `upstream/rename-focused-option.test.tsx` | 1 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 15.1% (8 of 53) | changed |
| `upstream/rename-focused.test.tsx` | 2 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (76 of 76) | same |
| `upstream/resizable-ssr.test.tsx` | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (27 of 27) | same |
| `upstream/scroll-area-ssr.test.tsx` | 3 | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (47 of 47) | same |
| `upstream/select-closed-label.test.tsx` | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (43 of 43) | same |
| `upstream/select-field-label.test.tsx` | 4 | 4 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (107 of 107) | same |
| `upstream/select-item-own-disabled.test.tsx` | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (59 of 59) | same |
| `upstream/select-items-search.test.tsx` | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (63 of 63) | same |
| `upstream/select-resting-pointer.test.tsx` | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (70 of 70) | same |
| `upstream/select-value.test.tsx` | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (95 of 95) | same |
| `upstream/slider-field.test.tsx` | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (57 of 57) | same |
| `upstream/slider-ssr.test.tsx` | 2 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (56 of 56) | same |
| `upstream/tabs-ssr.test.tsx` | 2 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (44 of 44) | same |
| `upstream/toggle-group-controller-values.test.tsx` | 2 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (60 of 60) | same |
| `upstream/toggle-ssr.test.tsx` | 3 | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (39 of 39) | same |
| `upstream/tooltip.ssr.test.tsx` | 6 | 6 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (94 of 94) | same |
| `upstream/tree-items-build.test.tsx` | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (52 of 52) | same |
| `upstream/trigger-focusable-when-disabled.test.tsx` | 2 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (78 of 78) | same |
| `upstream/value-wrapper-strict-mode.test.tsx` | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (60 of 60) | same |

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
| `test/connected-context-trigger.test.ts` | 1 |
| `test/container.test.ts` | 10 |
| `test/controlled-reset.test.ts` | 1 |
| `test/derived-state-ssr.test.ts` | 1 |
| `test/early-window.test.ts` | 6 |
| `test/field-error-release.test.ts` | 1 |
| `test/item-labels-ssr.test.ts` | 7 |
| `test/item-labels.test.ts` | 3 |
| `test/nested-parts.test.ts` | 2 |
| `test/readme.example.test.ts` | 2 |
| `test/toolbar-tab-stop-ssr.test.ts` | 2 |
| `test/typed-before-hydration-opens.test.ts` | 2 |
