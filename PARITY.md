# Parity with the original tests

Written by `bun run parity` from `upstream/` (originals) and `test/` (port). Do not edit by hand: reasons live in `parity.overrides.json` and `known-failing.json`.

Result: **PASS**

## Totals

| Measure | Count |
| --- | --- |
| Original test files | 108 |
| Original tests | 348 |
| ported (nothing but imports changed) | 252 |
| adapted (reason recorded) | 45 |
| not-applicable (reason recorded) | 42 |
| not-exposed (API named) | 9 |
| missing | 0 |
| failing (listed in known-failing.json) | 0 |
| Entries in known-failing.json | 0 |
| Entries in known-failing.json that match no original test | 0 |
| Of the ported and adapted: skipped or todo in the original too | 0 |
| Fewer expect calls than the original, reason recorded | 0 |
| Tests only in the port | 314 |
| Original lines unchanged, files with a counterpart | 85.5% (9,159 of 10,710) |
| Problems | 0 |

## Files

| Original file | Tests | ported | adapted | not-applicable | not-exposed | missing | failing (listed) | Only in the port | Lines unchanged | Code outside the tests |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `upstream/accordion-ssr.test.tsx` | 2 | 0 | 2 | 0 | 0 | 0 | 0 | 0 | 98.3% (57 of 58) | same |
| `upstream/act-mount.test.tsx` | 2 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (127 of 127) | same |
| `upstream/agent-checkbox-group-items.test.tsx` | 4 | 4 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (159 of 159) | same |
| `upstream/agent-command-run.test.tsx` | 3 | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (114 of 114) | same |
| `upstream/agent-expand-nowhere.test.tsx` | 3 | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (116 of 116) | same |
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
| `upstream/agent-trigger-menu-read-only.test.tsx` | 2 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (121 of 121) | same |
| `upstream/author-attributes-ssr.test.tsx` | 2 | 0 | 2 | 0 | 0 | 0 | 0 | 1 | 53.5% (23 of 43) | changed |
| `upstream/author-attributes.test.tsx` | 6 | 6 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (129 of 129) | same |
| `upstream/author-ids-ssr.test.tsx` | 8 | 8 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (128 of 128) | same |
| `upstream/author-ids.test.tsx` | 7 | 6 | 0 | 1 | 0 | 0 | 0 | 0 | 83.2% (158 of 190) | same |
| `upstream/calendar-ssr.test.tsx` | 2 | 0 | 2 | 0 | 0 | 0 | 0 | 1 | 73.9% (17 of 23) | changed |
| `upstream/carousel-ssr.test.tsx` | 2 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (61 of 61) | same |
| `upstream/checkbox-group-set-all.test.tsx` | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (42 of 42) | same |
| `upstream/checkbox-group-value-order.test.tsx` | 3 | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (68 of 68) | same |
| `upstream/close-actions.test.tsx` | 2 | 0 | 2 | 0 | 0 | 0 | 0 | 0 | 27.1% (23 of 85) | changed |
| `upstream/close-by-prop.test.tsx` | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (110 of 110) | same |
| `upstream/collapsible-ssr.test.tsx` | 3 | 0 | 3 | 0 | 0 | 0 | 0 | 0 | 98.0% (50 of 51) | same |
| `upstream/color-picker-presets-popover.test.tsx` | 2 | 0 | 2 | 0 | 0 | 0 | 0 | 0 | 32.4% (23 of 71) | changed |
| `upstream/color-picker-two-inputs.test.tsx` | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (55 of 55) | same |
| `upstream/combobox-text-match.test.tsx` | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (81 of 81) | same |
| `upstream/command-default-reveal.test.tsx` | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (89 of 89) | same |
| `upstream/command-empty-announced-once.test.tsx` | 2 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (58 of 58) | same |
| `upstream/command-group-ssr.test.tsx` | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (29 of 29) | same |
| `upstream/compose-popover.test.tsx` | 2 | 0 | 2 | 0 | 0 | 0 | 0 | 0 | 50.6% (81 of 160) | changed |
| `upstream/concurrent.test.tsx` | 12 | 2 | 0 | 10 | 0 | 0 | 0 | 0 | 58.6% (297 of 507) | same |
| `upstream/date-input-form-events.test.tsx` | 3 | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (109 of 109) | same |
| `upstream/date-input.test.tsx` | 5 | 5 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (150 of 150) | same |
| `upstream/dialog-removed-opener.test.tsx` | 5 | 5 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (186 of 186) | same |
| `upstream/dialog.ssr.test.tsx` | 5 | 5 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (93 of 93) | same |
| `upstream/display-ssr.test.tsx` | 5 | 5 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (89 of 89) | same |
| `upstream/docs-walkthrough.test.tsx` | 2 | 0 | 2 | 0 | 0 | 0 | 0 | 1 | 36.2% (46 of 127) | changed |
| `upstream/drawer.ssr.test.tsx` | 6 | 6 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (122 of 122) | same |
| `upstream/exports.test.ts` | 2 | 0 | 2 | 0 | 0 | 0 | 0 | 0 | 80.4% (41 of 51) | changed |
| `upstream/field-description-ids.test.tsx` | 2 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (77 of 77) | same |
| `upstream/field-error-ids.test.tsx` | 1 | 0 | 0 | 1 | 0 | 0 | 0 | 0 | no counterpart | no counterpart |
| `upstream/field-set-group-name.test.tsx` | 5 | 5 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (111 of 111) | same |
| `upstream/field.test.tsx` | 3 | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (114 of 114) | same |
| `upstream/file-input-ssr.test.tsx` | 5 | 0 | 5 | 0 | 0 | 0 | 0 | 0 | 45.8% (49 of 107) | changed |
| `upstream/form-ssr.test.tsx` | 7 | 7 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (112 of 112) | same |
| `upstream/forms-ssr.test.tsx` | 11 | 11 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (316 of 316) | same |
| `upstream/hidden-until-found.test.tsx` | 3 | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (178 of 178) | same |
| `upstream/input-cancel-types.test.tsx` | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (52 of 52) | same |
| `upstream/input-reset.test.tsx` | 4 | 4 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (125 of 125) | same |
| `upstream/key-prop-default-key.test.tsx` | 1 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 43.6% (17 of 39) | changed |
| `upstream/lazy-render.test.tsx` | 5 | 0 | 0 | 5 | 0 | 0 | 0 | 0 | no counterpart | no counterpart |
| `upstream/lifecycle.test.tsx` | 22 | 2 | 1 | 19 | 0 | 0 | 0 | 0 | 44.4% (300 of 676) | same |
| `upstream/listbox-ssr.test.tsx` | 4 | 4 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (46 of 46) | same |
| `upstream/live-presence.test.tsx` | 1 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 44.2% (23 of 52) | changed |
| `upstream/memo-part-reuse.test.tsx` | 4 | 0 | 2 | 2 | 0 | 0 | 0 | 0 | 34.4% (45 of 131) | changed |
| `upstream/menu-asleep.test.tsx` | 1 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 14.3% (5 of 35) | changed |
| `upstream/menu-final-focus.test.tsx` | 3 | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (72 of 72) | same |
| `upstream/menu-router-links.test.tsx` | 2 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (73 of 73) | same |
| `upstream/menu-shortcut-platform.test.tsx` | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (43 of 43) | same |
| `upstream/menu-unnamed-radio.test.tsx` | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (52 of 52) | same |
| `upstream/menubar-ssr.test.tsx` | 3 | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (63 of 63) | same |
| `upstream/merge.test.tsx` | 8 | 0 | 0 | 0 | 8 | 0 | 0 | 0 | no counterpart | no counterpart |
| `upstream/navigation-menu-ssr.test.tsx` | 3 | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (67 of 67) | same |
| `upstream/number-input.test.tsx` | 3 | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (136 of 136) | same |
| `upstream/otp-input-aria.test.tsx` | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (27 of 27) | same |
| `upstream/parts.test.tsx` | 4 | 2 | 0 | 2 | 0 | 0 | 0 | 0 | 81.3% (117 of 144) | same |
| `upstream/password-pagination-ssr.test.tsx` | 4 | 4 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (96 of 96) | same |
| `upstream/popover-nested-open-shows.test.tsx` | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (48 of 48) | same |
| `upstream/popover-suspense-trigger.test.tsx` | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (50 of 50) | same |
| `upstream/popover.ssr.test.tsx` | 6 | 6 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (109 of 109) | same |
| `upstream/presentation.ssr.test.tsx` | 2 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (108 of 108) | same |
| `upstream/preview.test.tsx` | 16 | 13 | 1 | 1 | 1 | 0 | 0 | 0 | 94.2% (536 of 569) | same |
| `upstream/prompt-input-ssr.test.tsx` | 2 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (41 of 41) | same |
| `upstream/rename-focused-option.test.tsx` | 1 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 15.1% (8 of 53) | changed |
| `upstream/rename-focused.test.tsx` | 2 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (76 of 76) | same |
| `upstream/resizable-ssr.test.tsx` | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (27 of 27) | same |
| `upstream/scroll-area-ssr.test.tsx` | 3 | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (47 of 47) | same |
| `upstream/select-closed-label.test.tsx` | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (43 of 43) | same |
| `upstream/select-field-label.test.tsx` | 4 | 4 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (107 of 107) | same |
| `upstream/select-item-own-disabled.test.tsx` | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (59 of 59) | same |
| `upstream/select-items-search.test.tsx` | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (63 of 63) | same |
| `upstream/select-resting-pointer.test.tsx` | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (70 of 70) | same |
| `upstream/select-search-flush-sync.test.tsx` | 1 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 26.5% (27 of 102) | changed |
| `upstream/select-ssr.test.tsx` | 10 | 9 | 1 | 0 | 0 | 0 | 0 | 0 | 97.1% (199 of 205) | same |
| `upstream/select-value-ssr.test.tsx` | 3 | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (84 of 84) | same |
| `upstream/select-value.test.tsx` | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (95 of 95) | same |
| `upstream/separator.test.tsx` | 1 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 97.0% (32 of 33) | same |
| `upstream/slider-field.test.tsx` | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (57 of 57) | same |
| `upstream/slider-ssr.test.tsx` | 2 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (56 of 56) | same |
| `upstream/slot-events.test.tsx` | 1 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 52.6% (30 of 57) | changed |
| `upstream/slot-state.test.tsx` | 3 | 0 | 3 | 0 | 0 | 0 | 0 | 0 | 49.7% (90 of 181) | changed |
| `upstream/ssr.test.tsx` | 5 | 5 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (99 of 99) | same |
| `upstream/switch-async-agent.test.tsx` | 1 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 50.0% (18 of 36) | changed |
| `upstream/tabs-late-default.test.tsx` | 3 | 0 | 3 | 0 | 0 | 0 | 0 | 0 | 27.2% (28 of 103) | changed |
| `upstream/tabs-ssr.test.tsx` | 2 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (44 of 44) | same |
| `upstream/toggle-group-controller-values.test.tsx` | 2 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (60 of 60) | same |
| `upstream/toggle-ssr.test.tsx` | 3 | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (39 of 39) | same |
| `upstream/tooltip.ssr.test.tsx` | 6 | 6 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (94 of 94) | same |
| `upstream/tree-current-parts.test.tsx` | 2 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (59 of 59) | same |
| `upstream/tree-hydration.test.tsx` | 1 | 0 | 0 | 1 | 0 | 0 | 0 | 0 | no counterpart | no counterpart |
| `upstream/tree-items-build.test.tsx` | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (52 of 52) | same |
| `upstream/tree-wrapped-group.test.tsx` | 3 | 1 | 2 | 0 | 0 | 0 | 0 | 0 | 96.4% (54 of 56) | same |
| `upstream/trigger-focusable-when-disabled.test.tsx` | 2 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (78 of 78) | same |
| `upstream/value-wrapper-strict-mode.test.tsx` | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 100.0% (60 of 60) | same |

## adapted

The test was rewritten to run on Effect UI; its premise must be the same as the original's.

| Original file | Tests | Reason |
| --- | --- | --- |
| `upstream/accordion-ssr.test.tsx` | all 2 | React writes `hidden` as a boolean, so its server markup has no `until-found`. Effect UI writes the value, so the expectation is hidden="until-found". |
| `upstream/author-attributes-ssr.test.tsx` | all 2 | The test is written for Effect UI: React's components and JSX become one component call whose view decorates its own elements, and renderToString becomes HtmlServer.renderToHtml. The markup it asserts is the original's. |
| `upstream/calendar-ssr.test.tsx` | all 2 | The test is written for Effect UI: React's components and JSX become one component call whose view decorates its own elements, and renderToString becomes HtmlServer.renderToHtml. The markup it asserts is the original's. |
| `upstream/close-actions.test.tsx` | all 2 | The test is written for Effect UI: React's components and JSX become one component call whose view decorates its own elements, and createRoot with act becomes a mount in a container followed by a wait for the scheduler. What it asserts is the original's. |
| `upstream/collapsible-ssr.test.tsx` | all 3 | React writes `hidden` as a boolean, so its server markup has no `until-found`. Effect UI writes the value, so the expectation is hidden="until-found". |
| `upstream/color-picker-presets-popover.test.tsx` | all 2 | The test is written for Effect UI: React's components and JSX become one component call whose view decorates its own elements, and createRoot with act becomes a mount in a container followed by a wait for the scheduler. What it asserts is the original's. |
| `upstream/compose-popover.test.tsx` | all 2 | The test is written for Effect UI: a component made with React's hooks (usePrimitive, usePart) becomes one made with this package's createParts over the same primitive. What it asserts is the original's. |
| `upstream/docs-walkthrough.test.tsx` | all 2 | The test is written for Effect UI: the primitive of the documentation page is written in the test file, and its React component becomes one made with this package's createParts. What it asserts is the original's. |
| `upstream/exports.test.ts` | all 2 | This package has a root entry and one export map that points into dist, so the test maps the root key to index, checks both files of each entry and compares the keys with the export map of @ui-sdk/react instead of with publishConfig. |
| `upstream/file-input-ssr.test.tsx` | all 5 | The test is written for Effect UI: React's components and JSX become one component call whose view decorates its own elements, and renderToString becomes HtmlServer.renderToHtml. The markup it asserts is the original's. |
| `upstream/key-prop-default-key.test.tsx` | all 1 | The test is written for Effect UI: React's components and JSX become one component call whose view decorates its own elements, and createRoot with act becomes a mount in a container followed by a wait for the scheduler. What it asserts is the original's. |
| `upstream/lifecycle.test.tsx` | 1: a part subscribes again when the prop it selects on changes | The test is written for Effect UI: a component made with React's hooks (usePrimitive, usePart) becomes one made with this package's createParts over the same primitive. What it asserts is the original's. |
| `upstream/live-presence.test.tsx` | all 1 | The test is written for Effect UI: a component made with React's hooks (usePrimitive, usePart) becomes one made with this package's createParts over the same primitive. What it asserts is the original's. |
| `upstream/memo-part-reuse.test.tsx` | 1: a memoized part whose className reads state renders again when only that state changes | The test is written for Effect UI: a component made with React's hooks (usePrimitive, usePart) becomes one made with this package's createParts over the same primitive. What it asserts is the original's. The memoized item is a lazy piece of the view (`parts.lazy`). |
| `upstream/memo-part-reuse.test.tsx` | 1: a part given another tag renders that tag | The test is written for Effect UI: a component made with React's hooks (usePrimitive, usePart) becomes one made with this package's createParts over the same primitive. What it asserts is the original's. |
| `upstream/menu-asleep.test.tsx` | all 1 | The test is written for Effect UI: React's components and JSX become one component call whose view decorates its own elements, and createRoot with act becomes a mount in a container followed by a wait for the scheduler. What it asserts is the original's. The menu is this package's Menu, where the original calls usePrimitive with the menu's primitive. |
| `upstream/preview.test.tsx` | 1: a render shows its controlled value over live state that moved on while it rendered | The test is written for Effect UI: a component made with React's hooks (usePrimitive, usePart) becomes one made with this package's createParts over the same primitive. What it asserts is the original's. |
| `upstream/rename-focused-option.test.tsx` | all 1 | The test is written for Effect UI: React's components and JSX become one component call whose view decorates its own elements, and createRoot with act becomes a mount in a container followed by a wait for the scheduler. What it asserts is the original's. |
| `upstream/select-search-flush-sync.test.tsx` | all 1 | The test is written for Effect UI: React's components and JSX become one component call whose view decorates its own elements, and createRoot with act becomes a mount in a container followed by a wait for the scheduler. What it asserts is the original's. The filter is drawn by the page's update; the original calls ReactDOM.flushSync in the input handler. |
| `upstream/select-ssr.test.tsx` | 1: server rendering a select with composed items, before they mount › items in a component of your own show their label when it takes the value and label | The author's component that draws an item is a plain function the view calls, as a component call in an Effect UI view has no props that a parent can read. |
| `upstream/separator.test.tsx` | all 1 | The markup has the same attributes in another order: the view's own come first. |
| `upstream/slot-events.test.tsx` | all 1 | The test is written for Effect UI: a component made with React's hooks (usePrimitive, usePart) becomes one made with this package's createParts over the same primitive. What it asserts is the original's. |
| `upstream/slot-state.test.tsx` | all 3 | The test is written for Effect UI: a component made with React's hooks (usePrimitive, usePart) becomes one made with this package's createParts over the same primitive. What it asserts is the original's. |
| `upstream/switch-async-agent.test.tsx` | all 1 | The test is written for Effect UI: React's components and JSX become one component call whose view decorates its own elements, and createRoot with act becomes a mount in a container followed by a wait for the scheduler. What it asserts is the original's. The example page of the project's documentation is written in the test file, with the same steps. |
| `upstream/tabs-late-default.test.tsx` | all 3 | The test is written for Effect UI: React's components and JSX become one component call whose view decorates its own elements, and createRoot with act becomes a mount in a container followed by a wait for the scheduler. What it asserts is the original's. The default tab comes late because the page's Model shows it later; the original loads it with React.lazy inside Suspense. |
| `upstream/tree-wrapped-group.test.tsx` | 2: a group inside a component of your own makes its item a branch; a collapsed wrapped group makes its item a collapsed branch | The item says with its `branch` prop that it has a group. The original's item learns it from React context, through a component of the author's. |

## not-applicable

Allowed only for a concept that cannot exist outside React. Hard to port is not a reason.

| Original file | Tests | Concept | Reason |
| --- | --- | --- | --- |
| `upstream/author-ids.test.tsx` | 1: a tab and its panel in one Suspense boundary that hydrates late match the server HTML | react-only | Suspense boundaries that hydrate late do not exist in Effect UI. |
| `upstream/concurrent.test.tsx` | 8: a transition to a tab whose panel suspends keeps showing the old tab, like plain state; a tab acts on what's on the page, not on a transition that never committed; a controller stays with the tabs on the page while their replacement suspends; a TriggerMenu from a render React threw away never follows the editor; parts from a render React threw away don't stay with the instance; usePart keeps committed props in event handlers while a transition suspends; a tree item from a render React threw away isn't checked with its folder; a panel stays labelled by its tab's id on the page, not one from a transition that never committed | react-only | It renders in a transition that suspends (startTransition, Suspense). Effect UI has no render that can be thrown away. |
| `upstream/concurrent.test.tsx` | 1: tabs Suspense hid and showed again keep their instance, and the agent still reaches them | react-only | Suspense hides a mounted tree and shows it again. Effect UI has no such state. |
| `upstream/concurrent.test.tsx` | 1: tabs <Activity> hid and showed again start where they were, and keep working | react-only | <Activity> keeps a hidden tree mounted. Effect UI has no such state. |
| `upstream/field-error-ids.test.tsx` | all 1 | react-only | The test hides an error with React.Activity, which keeps a hidden tree mounted. |
| `upstream/lazy-render.test.tsx` | all 5 | react-only | The tests render parts with React.lazy elements inside Suspense. Effect UI has neither: a view is a plain function and its elements are there when it returns. |
| `upstream/lifecycle.test.tsx` | 3: StrictMode's thrown-away instance is never observed, so scope and secrets hold; StrictMode's thrown-away TriggerMenu never follows the editor; an open dialog rendered into a container stays shown through StrictMode's second run of its effects | react-only | StrictMode mounts a component twice and throws one instance away. Effect UI mounts once. |
| `upstream/lifecycle.test.tsx` | 13: <Activity> hid and showed again keeps state that has no default option; <Activity> hid and showed again keeps the state of a primitive that binds no element; a primitive that binds no element lets its controller go while hidden, and when it leaves; <Activity> hid and showed again keeps a field's shown errors; an instance hidden and then removed with its elements is destroyed; an open dialog rendered $placement leaves the top layer while its <Activity> hides, and comes back; a dialog rendered $placement that opens while its <Activity> is hidden shows once it's visible; an open dialog rendered $placement that mounts in a hidden <Activity> shows once it's visible; a hidden dialog whose content renders nothing yet leaves an open popover in the same container shown; a hidden dialog in the body whose content renders nothing yet leaves the page shown; an open dialog in the body whose content renders an element after it hides both with its <Activity>; an open dialog in a container whose content changes element while its <Activity> hides stays hidden; an open dialog in a container keeps the display React gives it while its <Activity> hides | react-only | <Activity> keeps a hidden tree mounted. Effect UI has no such state. |
| `upstream/lifecycle.test.tsx` | 1: an open dialog rendered into a container hides while a Suspense boundary shows its fallback again | react-only | Suspense hides a mounted tree and shows it again. Effect UI has no such state. |
| `upstream/lifecycle.test.tsx` | 1: useAsyncOptions loads once React mounts, not while rendering, and cancels on unmount | react-only | It mounts the hook under StrictMode, which runs its effects twice. `createAsyncOptions` has its own tests in test/base. |
| `upstream/lifecycle.test.tsx` | 1: unmounting an open dialog lets the page go in the same commit | react-only | It takes the dialog away with ReactDOM.flushSync and reads the page inside that commit. Effect UI draws after its update. |
| `upstream/memo-part-reuse.test.tsx` | 1: a changed option renders only the memoized parts whose attributes changed | react-only | It counts the renders of React.memo components. Here a part whose attributes change is written in the page without running the view again. |
| `upstream/memo-part-reuse.test.tsx` | 1: under StrictMode, a changed option still renders only the parts whose attributes changed | react-only | It counts the renders of React.memo components under StrictMode. |
| `upstream/parts.test.tsx` | 1: a collapsible that Suspense hid and showed again opens and points at its panel | react-only | Suspense hides a mounted tree and shows it again. Effect UI has no such state. |
| `upstream/parts.test.tsx` | 1: a part keeps its committed props when a transition with new ones suspends | react-only | startTransition and a suspended render do not exist in Effect UI. |
| `upstream/preview.test.tsx` | 1: a date picker shows the months of a deferred render as it commits | react-only | useDeferredValue does not exist in Effect UI. |
| `upstream/tree-hydration.test.tsx` | all 1 | react-only | The test makes hydration yield inside a branch with Suspense and startTransition. Effect UI hydrates a page without yielding inside a component. |

## not-exposed

Tests of an API this adapter does not expose.

| Original file | Tests | API |
| --- | --- | --- |
| `upstream/merge.test.tsx` | all 8 | `mergeProps, mergeRefs, renderElement` |
| `upstream/preview.test.tsx` | 1: a handle extended with a context's keys shows what its render shows and follows live state | `extendHandle` |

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
| `test/color-picker-input-keys.test.ts` | 1 |
| `test/connected-context-trigger.test.ts` | 1 |
| `test/container-change.test.ts` | 3 |
| `test/container.test.ts` | 10 |
| `test/controlled-reset.test.ts` | 1 |
| `test/derived-state-ssr.test.ts` | 1 |
| `test/early-window.test.ts` | 6 |
| `test/field-error-release.test.ts` | 1 |
| `test/field-names.test.ts` | 5 |
| `test/form-input-default.test.ts` | 1 |
| `test/hidden-inputs-ssr.test.ts` | 2 |
| `test/hidden-inputs.test.ts` | 9 |
| `test/item-labels-ssr.test.ts` | 7 |
| `test/item-labels.test.ts` | 3 |
| `test/menu-radio-group-name.test.ts` | 1 |
| `test/nested-parts.test.ts` | 2 |
| `test/react-exports.test.ts` | 2 |
| `test/readme.example.test.ts` | 4 |
| `test/toolbar-tab-stop-ssr.test.ts` | 2 |
| `test/two-copies.test.ts` | 1 |
| `test/typed-before-hydration-opens.test.ts` | 2 |
