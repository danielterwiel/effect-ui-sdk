# Conformance

The cross-adapter conformance suite of the UI SDK (`e2e/tests/specs`, unchanged from upstream), run in Chromium
against this adapter and against `@ui-sdk/react` from one playground build on one machine.

Command: `bun run conformance`

| run | Effect listed | passed | failed | skipped | React listed | passed | failed | skipped |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| browser | 3042 | 2883 | 10 | 149 | 3100 | 2979 | 4 | 117 |
| data | 572 | 476 | 0 | 96 | 669 | 576 | 1 | 92 |
| ssr | 2816 | 2633 | 8 | 175 | 2816 | 2638 | 5 | 173 |
| portal | 1336 | 1272 | 3 | 61 | 1342 | 1293 | 2 | 47 |
| sheet | 296 | 250 | 0 | 46 | 296 | 247 | 1 | 48 |
| all | 8062 | 7514 | 21 | 527 | 8223 | 7733 | 13 | 477 |

`browser` mounts each fixture in the page, `data` renders it from a list of items, `ssr` hydrates server markup,
`portal` renders every popup into a container, `sheet` presents popups as sheets. A skipped test is one the suite
itself skips for that adapter or browser.

## Failing against this adapter

- `effect` `cached-page.spec.ts:33`: an open popover rendered in place goes with its cached page and comes back as it was
- `effect` `cached-page.spec.ts:33`: an open popover rendered into a container goes with its cached page and comes back as it was
- `effect` `cached-page.spec.ts:76`: an open popover presented as a sheet goes with its cached page and comes back
- `effect` `dialog.enhancements.spec.ts:112`: focus that always lands somewhere useful › closing after the trigger is gone skips past a later positive tabindex
- `effect-ssr` `dialog.enhancements.spec.ts:112`: focus that always lands somewhere useful › closing after the trigger is gone skips past a later positive tabindex
- `effect-portal` `dialog.enhancements.spec.ts:112`: focus that always lands somewhere useful › closing after the trigger is gone skips past a later positive tabindex
- `effect` `dialog.patterns.spec.ts:304`: overlays from other code › wrapped in a persistent top-layer element, they stay on top and usable
- `effect-portal` `dialog.patterns.spec.ts:304`: overlays from other code › wrapped in a persistent top-layer element, they stay on top and usable
- `effect-portal` `menu.spec.ts:135`: trigger › a click on a trigger in a shadow root opens the menu, and it stays open
- `effect` `rows.counts.spec.ts:13`: work to mount many closed popups › closed rows grow only with their select's options (n=10)
- `effect` `rows.counts.spec.ts:13`: work to mount many closed popups › closed rows grow only with their select's options (n=500)
- `effect` `slider.rtl.spec.ts:50`: edge alignment keeps thumbs inside the track
- `effect-ssr` `slider.rtl.spec.ts:50`: edge alignment keeps thumbs inside the track
- `effect` `slider.spec.ts:311`: edge alignment › thumbs meet the ends of the track at min and max
- `effect` `slider.spec.ts:323`: edge alignment › a press lands the thumb's center under the pointer
- `effect-ssr` `slider.spec.ts:311`: edge alignment › thumbs meet the ends of the track at min and max
- `effect-ssr` `slider.spec.ts:323`: edge alignment › a press lands the thumb's center under the pointer
- `effect-ssr` `combobox.ssr.spec.ts:54`: the server markup shows the selected item's label in the input, with composed items
- `effect-ssr` `select.ssr.spec.ts:100`: the server markup shows the selected item's label, with composed items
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
- `react-ssr` `scroll-area.rtl.spec.ts:206`: the thumb follows scrolling when the page turns right to left after mount
- `react-ssr` `token-input.ssr.spec.ts:35`: text typed before hydration stays, beside the tokens
