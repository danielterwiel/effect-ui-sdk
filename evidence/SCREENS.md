# Screenshots: the React original against the port

Written by `bun run screens`. Each state is opened in a fresh agent-browser 0.45.0 session for each side, the steps are replayed, and the two screenshots are compared pixel by pixel.

Result: **PASS**

| Measure | Value |
| --- | --- |
| Screenshot pairs | 8 |
| Worst difference | 0.00% (initial) |
| Pairs over their allowance | 0 |

## Pairs

| State | Size | Pixels that differ | Difference | Allowed | Result |
| --- | --- | --- | --- | --- | --- |
| initial | 640x520 | 0 | 0.00% | 0% | identical |
| collapsible open | 640x520 | 0 | 0.00% | 0% | identical |
| dialog open | 640x520 | 0 | 0.00% | 0% | identical |
| popover open | 640x520 | 0 | 0.00% | 0% | identical |
| second tab | 640x520 | 0 | 0.00% | 0% | identical |
| last tab by keyboard | 640x520 | 0 | 0.00% | 0% | identical |
| accordion item open | 640x520 | 0 | 0.00% | 0% | identical |
| two toggles pressed | 640x520 | 0 | 0.00% | 0% | identical |

## Images

| State | Original | Port | Difference |
| --- | --- | --- | --- |
| initial | ![original](initial.original.png) | ![port](initial.port.png) | ![difference](initial.diff.png) |
| collapsible open | ![original](collapsible-open.original.png) | ![port](collapsible-open.port.png) | ![difference](collapsible-open.diff.png) |
| dialog open | ![original](dialog-open.original.png) | ![port](dialog-open.port.png) | ![difference](dialog-open.diff.png) |
| popover open | ![original](popover-open.original.png) | ![port](popover-open.port.png) | ![difference](popover-open.diff.png) |
| second tab | ![original](second-tab.original.png) | ![port](second-tab.port.png) | ![difference](second-tab.diff.png) |
| last tab by keyboard | ![original](last-tab-by-keyboard.original.png) | ![port](last-tab-by-keyboard.port.png) | ![difference](last-tab-by-keyboard.diff.png) |
| accordion item open | ![original](accordion-item-open.original.png) | ![port](accordion-item-open.port.png) | ![difference](accordion-item-open.diff.png) |
| two toggles pressed | ![original](two-toggles-pressed.original.png) | ![port](two-toggles-pressed.port.png) | ![difference](two-toggles-pressed.diff.png) |
