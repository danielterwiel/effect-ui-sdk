# Oracle: the React original against the port

Written by `bun run oracle`. Both sides run in Chromium 156.0.8078.4, each in its own page, and are compared after mount and after every step.

Result: **PASS**

| Measure | Count |
| --- | --- |
| Scenarios hand-written | 15 |
| Scenarios generated (sequences run, shrinking included) | 60 |
| Steps compared | 337 |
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
