# Conformance

The cross-adapter conformance suite of the UI SDK (`e2e/tests/specs`, upstream's but for the lines `CHANGES.md` lists), run in Chromium
against this adapter and against `@ui-sdk/react` from one playground build on one machine.

Command: `bun run conformance`

| run | Effect listed | passed | failed | skipped | React listed | passed | failed | skipped |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| browser | 3057 | 2911 | 2 | 144 | 3100 | 2978 | 5 | 117 |
| data | 669 | 577 | 0 | 92 | 669 | 576 | 1 | 92 |
| ssr | 2816 | 2639 | 2 | 175 | 2816 | 2639 | 4 | 173 |
| portal | 1336 | 1278 | 2 | 56 | 1342 | 1293 | 2 | 47 |
| sheet | 296 | 250 | 0 | 46 | 296 | 247 | 1 | 48 |
| all | 8174 | 7655 | 6 | 513 | 8223 | 7733 | 13 | 477 |

`browser` mounts each fixture in the page, `data` renders it from a list of items, `ssr` hydrates server markup,
`portal` renders every popup into a container, `sheet` presents popups as sheets. A skipped test is one the suite
itself skips for that adapter or browser.

## Failing against this adapter

- `effect` `dialog.patterns.spec.ts:304`: overlays from other code › wrapped in a persistent top-layer element, they stay on top and usable
- `effect-portal` `dialog.patterns.spec.ts:304`: overlays from other code › wrapped in a persistent top-layer element, they stay on top and usable
- `effect` `drawer.enhancements.spec.ts:435`: page › Escape on a drawer that can't be dismissed nudges it toward closing
- `effect-portal` `menu.spec.ts:135`: trigger › a click on a trigger in a shadow root opens the menu, and it stays open
- `effect-ssr` `token-input.ssr.spec.ts:35`: text typed before hydration stays, beside the tokens
- `effect-ssr` `toolbar.ssr.spec.ts:40`: the server renders exactly one tab stop in the toolbar, on its first item

## Failing against `@ui-sdk/react`

- `react-sheet` `combobox.spec.ts:74`: input › ArrowDown opens the list
- `react` `dialog.patterns.spec.ts:304`: overlays from other code › wrapped in a persistent top-layer element, they stay on top and usable
- `react-portal` `dialog.patterns.spec.ts:304`: overlays from other code › wrapped in a persistent top-layer element, they stay on top and usable
- `react` `menu.enhancements.spec.ts:196`: enhancements › moving the highlight changes only two elements
- `react-data` `menu.enhancements.spec.ts:196`: enhancements › moving the highlight changes only two elements
- `react-ssr` `menu.enhancements.spec.ts:196`: enhancements › moving the highlight changes only two elements
- `react-portal` `menu.enhancements.spec.ts:196`: enhancements › moving the highlight changes only two elements
- `react` `radio.field.spec.ts:85`: a disabled radio › disabling the first radio after it renders moves the tab stop to the next
- `react` `radio.field.spec.ts:99`: a disabled radio › enabling the first radio again gives it back the tab stop
- `react-ssr` `radio.field.spec.ts:85`: a disabled radio › disabling the first radio after it renders moves the tab stop to the next
- `react-ssr` `radio.field.spec.ts:99`: a disabled radio › enabling the first radio again gives it back the tab stop
- `react` `scroll-area.rtl.spec.ts:125`: the thumb follows the page when it turns right to left right after a rubber band
- `react-ssr` `token-input.ssr.spec.ts:35`: text typed before hydration stays, beside the tokens

## Tests that are listed for one adapter and not for the other

49 more tests are listed for `@ui-sdk/react`. A spec file is left out of a run when none of the fixtures it opens exists for that adapter.

| why | spec files | Effect listed | React listed |
| --- | --- | --- | --- |
| No kitchen-sink page for this adapter. Upstream runs the kitchen sinks for React, Vue and web components only; the pages that exist here are named in `e2e/tests/playwright.config.ts`. Not done yet. | 22: accordion.kitchen-sink, autocomplete.kitchen-sink, carousel.kitchen-sink, combobox.kitchen-sink, command.kitchen-sink, drawer.kitchen-sink, file-input.kitchen-sink, form.kitchen-sink, forms.kitchen-sink, hover-card.kitchen-sink, listbox.kitchen-sink, menubar.kitchen-sink, navigation-menu.kitchen-sink, number-input.kitchen-sink, otp-input.kitchen-sink, pagination.kitchen-sink, password-input.kitchen-sink, resizable.kitchen-sink, slider.kitchen-sink, timeline.kitchen-sink, toast.kitchen-sink, waterfall.kitchen-sink | 0 | 34 |
| No virtual-list fixture for this adapter. Not done yet. | 2: combobox.virtual, command.virtual | 0 | 12 |
| Tests React's `useTransition`, which has no counterpart. | 1: react-transitions | 0 | 3 |

## Skips that differ

The reason is the one the spec gives. A reason that both adapters meet equally often is left out.

| reason the spec gives | Effect skipped | React skipped |
| --- | --- | --- |
| Framework independent. | 46 | 20 |
| The ?late fixture is React only. | 8 | 0 |
| flushSync is React's, and the data fixture's list isn't the app's. | 4 | 1 |
| Counts React renders. | 2 | 0 |
| Class functions are React and Solid only. Vue uses slot state. | 2 | 0 |
| Only React parts render by the state they read. | 2 | 0 |
| Class functions are React only. Vue uses slot state. | 2 | 0 |
| Only React sets a controlled field's value back in a render. | 3 | 1 |
| React's fixture records the server markup. | 1 | 0 |
| Web components only. | 10 | 12 |
| React stops hearing events once its tree moves into a shadow root. | 0 | 10 |

How to read the rows:

- `Framework independent.`: upstream runs these specs once, against React.
- A reason that names React (`?late`, `flushSync`, render counts, class functions, parts that render by the state they read, a controlled field set back in a render, the fixture that records the server markup): the spec tests React's own API or React's fixture.
- `(no reason given) <spec file>`: a `test.skip(condition)` without a message in that spec file; the condition names the adapters or the runs the tests are for.
- `No ... fixture for the adapter`: the fixture the test opens does not exist for that adapter in that run (plain, `data`, `ssr`).
- Rows where React skips more: tests in spec files that are not listed for this adapter at all (the table above), and tests React cannot pass once its tree is in a shadow root, which run for this adapter.
