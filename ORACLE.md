# Oracle: the React original against the port

Written by `bun run oracle`. Both sides run in Chromium 156.0.8078.4, each in its own page, and are compared after mount and after every step.

Result: **PASS**

| Measure | Count |
| --- | --- |
| Scenarios hand-written | 199 |
| Scenarios generated (sequences run, shrinking included) | 140 |
| Steps compared | 1783 |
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
| field around checkbox: the name on the field | `field:checkbox` | real | 5 | 5 | equal |
| field around checkbox: the name on the component | `field:checkbox` | real | 5 | 5 | equal |
| field around checkbox: the name on both | `field:checkbox` | real | 5 | 5 | equal |
| field around checkbox: a disabled field | `field:checkbox` | real | 2 | 2 | equal |
| field around checkboxGroup: the name on the field | `field:checkboxGroup` | real | 6 | 6 | equal |
| field around checkboxGroup: the name on the component | `field:checkboxGroup` | real | 6 | 6 | equal |
| field around checkboxGroup: the name on both | `field:checkboxGroup` | real | 6 | 6 | equal |
| field around checkboxGroup: a disabled field | `field:checkboxGroup` | real | 2 | 2 | equal |
| field around switch: the name on the field | `field:switch` | real | 5 | 5 | equal |
| field around switch: the name on the component | `field:switch` | real | 5 | 5 | equal |
| field around switch: the name on both | `field:switch` | real | 5 | 5 | equal |
| field around switch: a disabled field | `field:switch` | real | 2 | 2 | equal |
| field around radioGroup: the name on the field | `field:radioGroup` | real | 5 | 5 | equal |
| field around radioGroup: the name on the component | `field:radioGroup` | real | 5 | 5 | equal |
| field around radioGroup: the name on both | `field:radioGroup` | real | 5 | 5 | equal |
| field around radioGroup: a disabled field | `field:radioGroup` | real | 2 | 2 | equal |
| field around segmentedControl: the name on the field | `field:segmentedControl` | real | 5 | 5 | equal |
| field around segmentedControl: the name on the component | `field:segmentedControl` | real | 5 | 5 | equal |
| field around segmentedControl: the name on both | `field:segmentedControl` | real | 5 | 5 | equal |
| field around segmentedControl: a disabled field | `field:segmentedControl` | real | 2 | 2 | equal |
| field around rating: the name on the field | `field:rating` | real | 6 | 6 | equal |
| field around rating: the name on the component | `field:rating` | real | 6 | 6 | equal |
| field around rating: the name on both | `field:rating` | real | 6 | 6 | equal |
| field around rating: a disabled field | `field:rating` | real | 2 | 2 | equal |
| field around numberInput: the name on the field | `field:numberInput` | real | 7 | 7 | equal |
| field around numberInput: the name on the component | `field:numberInput` | real | 7 | 7 | equal |
| field around numberInput: the name on both | `field:numberInput` | real | 7 | 7 | equal |
| field around numberInput: a disabled field | `field:numberInput` | real | 2 | 2 | equal |
| field around dateInput: the name on the field | `field:dateInput` | real | 6 | 6 | equal |
| field around dateInput: the name on the component | `field:dateInput` | real | 6 | 6 | equal |
| field around dateInput: the name on both | `field:dateInput` | real | 6 | 6 | equal |
| field around dateInput: a disabled field | `field:dateInput` | real | 2 | 2 | equal |
| field around timeInput: the name on the field | `field:timeInput` | real | 6 | 6 | equal |
| field around timeInput: the name on the component | `field:timeInput` | real | 6 | 6 | equal |
| field around timeInput: the name on both | `field:timeInput` | real | 6 | 6 | equal |
| field around timeInput: a disabled field | `field:timeInput` | real | 2 | 2 | equal |
| field around otpInput: the name on the field | `field:otpInput` | real | 6 | 6 | equal |
| field around otpInput: the name on the component | `field:otpInput` | real | 6 | 6 | equal |
| field around otpInput: the name on both | `field:otpInput` | real | 6 | 6 | equal |
| field around otpInput: a disabled field | `field:otpInput` | real | 2 | 2 | equal |
| field around slider: the name on the field | `field:slider` | real | 6 | 6 | equal |
| field around slider: the name on the component | `field:slider` | real | 6 | 6 | equal |
| field around slider: the name on both | `field:slider` | real | 6 | 6 | equal |
| field around slider: a disabled field | `field:slider` | real | 2 | 2 | equal |
| field around sliderRange: the name on the field | `field:sliderRange` | real | 8 | 8 | equal |
| field around sliderRange: the name on the component | `field:sliderRange` | real | 8 | 8 | equal |
| field around sliderRange: the name on both | `field:sliderRange` | real | 8 | 8 | equal |
| field around sliderRange: a disabled field | `field:sliderRange` | real | 2 | 2 | equal |
| field around select: the name on the field | `field:select` | real | 6 | 6 | equal |
| field around select: the name on the component | `field:select` | real | 6 | 6 | equal |
| field around select: the name on both | `field:select` | real | 6 | 6 | equal |
| field around select: a disabled field | `field:select` | real | 2 | 2 | equal |
| field around selectMultiple: the name on the field | `field:selectMultiple` | real | 7 | 7 | equal |
| field around selectMultiple: the name on the component | `field:selectMultiple` | real | 7 | 7 | equal |
| field around selectMultiple: the name on both | `field:selectMultiple` | real | 7 | 7 | equal |
| field around selectMultiple: a disabled field | `field:selectMultiple` | real | 2 | 2 | equal |
| field around combobox: the name on the field | `field:combobox` | real | 6 | 6 | equal |
| field around combobox: the name on the component | `field:combobox` | real | 6 | 6 | equal |
| field around combobox: the name on both | `field:combobox` | real | 6 | 6 | equal |
| field around combobox: a disabled field | `field:combobox` | real | 2 | 2 | equal |
| field around comboboxMultiple: the name on the field | `field:comboboxMultiple` | real | 7 | 7 | equal |
| field around comboboxMultiple: the name on the component | `field:comboboxMultiple` | real | 7 | 7 | equal |
| field around comboboxMultiple: the name on both | `field:comboboxMultiple` | real | 7 | 7 | equal |
| field around comboboxMultiple: a disabled field | `field:comboboxMultiple` | real | 2 | 2 | equal |
| field around listbox: the name on the field | `field:listbox` | real | 5 | 5 | equal |
| field around listbox: the name on the component | `field:listbox` | real | 5 | 5 | equal |
| field around listbox: the name on both | `field:listbox` | real | 5 | 5 | equal |
| field around listbox: a disabled field | `field:listbox` | real | 2 | 2 | equal |
| field around listboxMultiple: the name on the field | `field:listboxMultiple` | real | 5 | 5 | equal |
| field around listboxMultiple: the name on the component | `field:listboxMultiple` | real | 5 | 5 | equal |
| field around listboxMultiple: the name on both | `field:listboxMultiple` | real | 5 | 5 | equal |
| field around listboxMultiple: a disabled field | `field:listboxMultiple` | real | 2 | 2 | equal |
| field around colorPicker: the name on the field | `field:colorPicker` | real | 9 | 9 | equal |
| field around colorPicker: the name on the component | `field:colorPicker` | real | 9 | 9 | equal |
| field around colorPicker: the name on both | `field:colorPicker` | real | 9 | 9 | equal |
| field around colorPicker: a disabled field | `field:colorPicker` | real | 2 | 2 | equal |
| field around datePicker: the name on the field | `field:datePicker` | real | 9 | 9 | equal |
| field around datePicker: the name on the component | `field:datePicker` | real | 9 | 9 | equal |
| field around datePicker: the name on both | `field:datePicker` | real | 9 | 9 | equal |
| field around datePicker: a disabled field | `field:datePicker` | real | 2 | 2 | equal |
| field around datePickerRange: the name on the field | `field:datePickerRange` | real | 9 | 9 | equal |
| field around datePickerRange: the name on the component | `field:datePickerRange` | real | 9 | 9 | equal |
| field around datePickerRange: the name on both | `field:datePickerRange` | real | 9 | 9 | equal |
| field around datePickerRange: a disabled field | `field:datePickerRange` | real | 2 | 2 | equal |
| field around tokenInput: the name on the field | `field:tokenInput` | real | 6 | 6 | equal |
| field around tokenInput: the name on the component | `field:tokenInput` | real | 6 | 6 | equal |
| field around tokenInput: the name on both | `field:tokenInput` | real | 6 | 6 | equal |
| field around tokenInput: a disabled field | `field:tokenInput` | real | 2 | 2 | equal |
| field around fileInput: the name on the field | `field:fileInput` | real | 5 | 5 | equal |
| field around fileInput: the name on the component | `field:fileInput` | real | 5 | 5 | equal |
| field around fileInput: the name on both | `field:fileInput` | real | 5 | 5 | equal |
| field around fileInput: a disabled field | `field:fileInput` | real | 2 | 2 | equal |
| field around autocomplete: the name on the field | `field:autocomplete` | real | 6 | 6 | equal |
| field around autocomplete: the name on the component | `field:autocomplete` | real | 6 | 6 | equal |
| field around autocomplete: the name on both | `field:autocomplete` | real | 6 | 6 | equal |
| field around autocomplete: a disabled field | `field:autocomplete` | real | 2 | 2 | equal |
| field around passwordInput: the name on the field | `field:passwordInput` | real | 6 | 6 | equal |
| field around passwordInput: the name on the component | `field:passwordInput` | real | 6 | 6 | equal |
| field around passwordInput: the name on both | `field:passwordInput` | real | 6 | 6 | equal |
| field around passwordInput: a disabled field | `field:passwordInput` | real | 2 | 2 | equal |
| field around input: the name on the field | `field:input` | real | 6 | 6 | equal |
| field around input: the name on the component | `field:input` | real | 6 | 6 | equal |
| field around input: the name on both | `field:input` | real | 6 | 6 | equal |
| field around input: a disabled field | `field:input` | real | 2 | 2 | equal |
| field around textarea: the name on the field | `field:textarea` | real | 6 | 6 | equal |
| field around textarea: the name on the component | `field:textarea` | real | 6 | 6 | equal |
| field around textarea: the name on both | `field:textarea` | real | 6 | 6 | equal |
| field around textarea: a disabled field | `field:textarea` | real | 2 | 2 | equal |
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
