# Bench: the React original against the port

Written by `bun run bench`. Chromium 156.0.8078.4, headless, 15 runs for each side of each case, every run on a fresh page, the two sides taking turns. A time is the case's script plus a forced layout, in milliseconds. A long task is a main-thread task over 50 ms, counted with a PerformanceObserver.

## Where the port is slower or larger

- SLOWER: first mount: port median 25.2 ms against 21.9 ms for the original (1.15x).
- SLOWER: collapsible: mount, then open and close 50 times: port median 21.8 ms against 19.1 ms for the original (1.14x).
- SLOWER: tabs: mount, then switch 50 times: port median 32.1 ms against 27.0 ms for the original (1.19x).
- LARGER: the minimal consumer bundle of the port is 143.1 kB gzip against 133.0 kB for the original (1.08x).

## Bundle size of a minimal consumer

Each side is one entry file that imports the package and mounts it once, bundled and minified with everything it needs.

| Side | Files | Bytes | Gzip bytes |
| --- | --- | --- | --- |
| original | 3 | 401882 (401.9 kB) | 132982 (133.0 kB) |
| port | 3 | 414522 (414.5 kB) | 143101 (143.1 kB) |

## Cases

| Case | Original median | Original spread | Port median | Port spread | Port against original | Long tasks, original | Long tasks, port |
| --- | --- | --- | --- | --- | --- | --- | --- |
| first mount (seven components: collapsible, dialog, popover, tabs, accordion, progress, toggle group) | 21.9 | 21.7 to 22.1, middle half 21.8 to 22.0 | 25.2 | 24.9 to 25.6, middle half 25.0 to 25.3 | 1.15x | 0 | 0 |
| collapsible: mount, then open and close 50 times | 19.1 | 18.7 to 19.9, middle half 18.9 to 19.5 | 21.8 | 21.6 to 22.3, middle half 21.7 to 22.0 | 1.14x | 0 | 0 |
| tabs: mount, then switch 50 times | 27.0 | 26.4 to 27.5, middle half 26.9 to 27.1 | 32.1 | 31.3 to 32.7, middle half 31.9 to 32.2 | 1.19x | 0 | 0 |
| toggle group: mount, then press 50 times | 17.3 | 17.1 to 18.1, middle half 17.3 to 17.7 | 16.1 | 15.8 to 16.3, middle half 16.0 to 16.2 | 0.93x | 0 | 0 |
