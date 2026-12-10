# Oracle: the React original against the port

Written by `bun run oracle`. Both sides run in Chromium 156.0.8078.4, each in its own page, and are compared after mount and after every step.

Result: **PASS**

| Measure | Count |
| --- | --- |
| Scenarios hand-written | 91 |
| Scenarios generated (sequences run, shrinking included) | 140 |
| Steps compared | 1222 |
| Mismatches | 0 |

## What is compared

Tags, every attribute (`role`, `aria-*`, `data-*` and the rest), text, the value and checked state of form controls, which element has focus, every callback with its arguments in order, the return value of every command, and uncaught errors.

- `class`: not compared
- `style`: not compared
- Generated ids are numbered by first appearance when they match: `:r[0-9a-z]+:`, `«r[0-9a-z]+»`, `_r_[0-9a-z]+_`, `ui-sdk-_[0-9a-zA-Z_]+_-`

### Not compared

| What | Reason | Set by |
| --- | --- | --- |
| elements matching `head, script, style, link, template, noscript` | not rendered content | the kit |
| elements matching `[data-ui-sdk-home]:empty` | the hidden element that keeps the place of a popup that renders into a container (README, Known differences) | this repository |

## Hand-written scenarios

| Scenario | Subject | Clock | Steps | Steps compared | Result |
| --- | --- | --- | --- | --- | --- |
| collapsible opens and closes | `collapsible` | real | 2 | 2 | equal |
| collapsible by keyboard | `collapsible` | real | 3 | 3 | equal |
| dialog opens, takes text and closes with its button | `dialog` | real | 3 | 3 | equal |
| dialog closes with Escape and gives focus back | `dialog` | real | 2 | 2 | equal |
| dialog keeps Tab inside | `dialog` | real | 6 | 6 | equal |
| popover opens and closes with its button | `popover` | real | 2 | 2 | equal |
| popover closes with Escape and on its trigger | `popover` | real | 4 | 4 | equal |
| popover by keyboard | `popover` | real | 5 | 5 | equal |
| tabs by pointer, with a disabled tab | `tabs` | real | 4 | 4 | equal |
| tabs by arrow keys, Home and End | `tabs` | real | 7 | 7 | equal |
| accordion by pointer, with a disabled item | `accordion` | real | 4 | 4 | equal |
| accordion by keyboard | `accordion` | real | 7 | 7 | equal |
| progress shows its value | `progress` | real | 1 | 1 | equal |
| toggle group by pointer, with a disabled toggle | `toggles` | real | 4 | 4 | equal |
| toggle group by keyboard | `toggles` | real | 7 | 7 | equal |
| alert dialog opens and closes with each button | `alertDialog` | real | 4 | 4 | equal |
| alert dialog by keyboard | `alertDialog` | real | 5 | 5 | equal |
| avatar shows its fallback for a broken image | `avatar` | real | 1 | 1 | equal |
| checkbox group by pointer, with a disabled checkbox | `checkboxes` | real | 4 | 4 | equal |
| checkbox group by keyboard | `checkboxes` | real | 5 | 5 | equal |
| combobox filters and picks | `combobox` | real | 4 | 4 | equal |
| combobox closes with Escape and opens again | `combobox` | real | 6 | 6 | equal |
| context menu by keyboard | `contextMenu` | real | 4 | 4 | equal |
| drawer opens, takes text and closes with its button | `drawer` | real | 4 | 4 | equal |
| drawer closes with Escape and gives focus back | `drawer` | real | 2 | 2 | equal |
| menu by pointer, with a disabled item | `menu` | real | 3 | 3 | equal |
| menu by keyboard | `menu` | real | 8 | 8 | equal |
| radio group by pointer, with a disabled radio | `radios` | real | 3 | 3 | equal |
| radio group by keyboard | `radios` | real | 5 | 5 | equal |
| scroll area shows its scrollbar | `scrollArea` | real | 2 | 2 | equal |
| select by pointer, with a disabled item | `select` | real | 3 | 3 | equal |
| select by keyboard | `select` | real | 8 | 8 | equal |
| switch by pointer and keyboard | `switch` | real | 3 | 3 | equal |
| tooltip by focus, closed with Escape | `tooltip` | real | 3 | 3 | equal |
| dialog: another container while it is open | `container:dialog` | real | 13 | 13 | equal |
| dialog: no container any more while it is open | `container:dialog` | real | 8 | 8 | equal |
| dialog: its container leaves the page while it is open | `container:dialog` | real | 8 | 8 | equal |
| dialog: its container leaves the page and another takes its place at once | `container:dialog` | real | 6 | 6 | equal |
| alertDialog: another container while it is open | `container:alertDialog` | real | 13 | 13 | equal |
| alertDialog: no container any more while it is open | `container:alertDialog` | real | 8 | 8 | equal |
| alertDialog: its container leaves the page while it is open | `container:alertDialog` | real | 8 | 8 | equal |
| alertDialog: its container leaves the page and another takes its place at once | `container:alertDialog` | real | 6 | 6 | equal |
| popover: another container while it is open | `container:popover` | real | 13 | 13 | equal |
| popover: no container any more while it is open | `container:popover` | real | 8 | 8 | equal |
| popover: its container leaves the page while it is open | `container:popover` | real | 8 | 8 | equal |
| popover: its container leaves the page and another takes its place at once | `container:popover` | real | 6 | 6 | equal |
| menu: another container while it is open | `container:menu` | real | 13 | 13 | equal |
| menu: no container any more while it is open | `container:menu` | real | 8 | 8 | equal |
| menu: its container leaves the page while it is open | `container:menu` | real | 8 | 8 | equal |
| menu: its container leaves the page and another takes its place at once | `container:menu` | real | 6 | 6 | equal |
| select: another container while it is open | `container:select` | real | 13 | 13 | equal |
| select: no container any more while it is open | `container:select` | real | 8 | 8 | equal |
| select: its container leaves the page while it is open | `container:select` | real | 8 | 8 | equal |
| select: its container leaves the page and another takes its place at once | `container:select` | real | 6 | 6 | equal |
| combobox: another container while it is open | `container:combobox` | real | 13 | 13 | equal |
| combobox: no container any more while it is open | `container:combobox` | real | 8 | 8 | equal |
| combobox: its container leaves the page while it is open | `container:combobox` | real | 8 | 8 | equal |
| combobox: its container leaves the page and another takes its place at once | `container:combobox` | real | 6 | 6 | equal |
| tooltip: another container while it is open | `container:tooltip` | real | 11 | 11 | equal |
| tooltip: no container any more while it is open | `container:tooltip` | real | 7 | 7 | equal |
| tooltip: its container leaves the page while it is open | `container:tooltip` | real | 7 | 7 | equal |
| tooltip: its container leaves the page and another takes its place at once | `container:tooltip` | real | 5 | 5 | equal |
| drawer: another container while it is open | `container:drawer` | real | 13 | 13 | equal |
| drawer: no container any more while it is open | `container:drawer` | real | 8 | 8 | equal |
| drawer: its container leaves the page while it is open | `container:drawer` | real | 8 | 8 | equal |
| drawer: its container leaves the page and another takes its place at once | `container:drawer` | real | 6 | 6 | equal |
| form with checkbox: what it submits with the main part only | `form:checkbox` | real | 5 | 5 | equal |
| form with checkboxGroup: what it submits with the main part only | `form:checkboxGroup` | real | 6 | 6 | equal |
| form with switch: what it submits with the main part only | `form:switch` | real | 5 | 5 | equal |
| form with radioGroup: what it submits with the main part only | `form:radioGroup` | real | 5 | 5 | equal |
| form with segmentedControl: what it submits with the main part only | `form:segmentedControl` | real | 5 | 5 | equal |
| form with rating: what it submits with the main part only | `form:rating` | real | 6 | 6 | equal |
| form with numberInput: what it submits with the main part only | `form:numberInput` | real | 7 | 7 | equal |
| form with dateInput: what it submits with the main part only | `form:dateInput` | real | 6 | 6 | equal |
| form with timeInput: what it submits with the main part only | `form:timeInput` | real | 6 | 6 | equal |
| form with otpInput: what it submits with the main part only | `form:otpInput` | real | 6 | 6 | equal |
| form with slider: what it submits with the main part only | `form:slider` | real | 6 | 6 | equal |
| form with sliderRange: what it submits with the main part only | `form:sliderRange` | real | 8 | 8 | equal |
| form with select: what it submits with the main part only | `form:select` | real | 6 | 6 | equal |
| form with selectMultiple: what it submits with the main part only | `form:selectMultiple` | real | 7 | 7 | equal |
| form with combobox: what it submits with the main part only | `form:combobox` | real | 6 | 6 | equal |
| form with comboboxMultiple: what it submits with the main part only | `form:comboboxMultiple` | real | 7 | 7 | equal |
| form with listbox: what it submits with the main part only | `form:listbox` | real | 5 | 5 | equal |
| form with listboxMultiple: what it submits with the main part only | `form:listboxMultiple` | real | 5 | 5 | equal |
| form with colorPicker: what it submits with the main part only | `form:colorPicker` | real | 9 | 9 | equal |
| form with datePicker: what it submits with the main part only | `form:datePicker` | real | 9 | 9 | equal |
| form with datePickerRange: what it submits with the main part only | `form:datePickerRange` | real | 9 | 9 | equal |
| form with tokenInput: what it submits with the main part only | `form:tokenInput` | real | 6 | 6 | equal |
| form with fileInput: what it submits with the main part only | `form:fileInput` | real | 5 | 5 | equal |
| select scroll arrows hide where the list ends | `selectScrollArrows` | real | 10 | 10 | equal |
| select scroll arrows scroll the list while the pointer is on them | `selectScrollArrows` | real | 10 | 10 | equal |

## Generated scenarios

Sequences are drawn with fast-check from the steps the repository lists. A failing sequence is shrunk to the shortest one that still differs.

| Scenario | Subject | Clock | Seed | Sequences asked | Sequences run | Longest | Steps compared | Shrinks | Result |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| collapsible, random clicks and keys | `collapsible` | real | 20261208 | 10 | 10 | 8 | 46 | 0 | equal |
| dialog, random clicks and keys | `dialog` | real | 20261208 | 10 | 10 | 8 | 46 | 0 | equal |
| popover, random clicks and keys | `popover` | real | 20261208 | 10 | 10 | 8 | 46 | 0 | equal |
| tabs, random clicks and keys | `tabs` | real | 20261208 | 10 | 10 | 8 | 46 | 0 | equal |
| accordion, random clicks and keys | `accordion` | real | 20261208 | 10 | 10 | 8 | 46 | 0 | equal |
| toggle group, random clicks and keys | `toggles` | real | 20261208 | 10 | 10 | 8 | 46 | 0 | equal |
| alert dialog, random clicks and keys | `alertDialog` | real | 20261208 | 10 | 10 | 8 | 46 | 0 | equal |
| checkbox group, random clicks and keys | `checkboxes` | real | 20261208 | 10 | 10 | 8 | 46 | 0 | equal |
| combobox, random clicks and keys | `combobox` | real | 20261208 | 10 | 10 | 8 | 46 | 0 | equal |
| drawer, random clicks and keys | `drawer` | real | 20261208 | 10 | 10 | 8 | 46 | 0 | equal |
| menu, random clicks and keys | `menu` | real | 20261208 | 10 | 10 | 8 | 46 | 0 | equal |
| radio group, random clicks and keys | `radios` | real | 20261208 | 10 | 10 | 8 | 46 | 0 | equal |
| select, random clicks and keys | `select` | real | 20261208 | 10 | 10 | 8 | 46 | 0 | equal |
| switch, random clicks and keys | `switch` | real | 20261208 | 10 | 10 | 8 | 46 | 0 | equal |
