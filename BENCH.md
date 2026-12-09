# Bench: the React original against the port

Written by `bun run bench`. Chromium 156.0.8078.4, headless, 15 runs for each side of each case, every run on a fresh page, the two sides taking turns. A time is the case's script plus a forced layout, in milliseconds. A long task is a main-thread task over 50 ms, counted with a PerformanceObserver.

## Where the port is slower or larger

- SLOWER: first mount: port median 28.5 ms against 25.1 ms for the original (1.14x).
- SLOWER: collapsible: mount, then open and close 50 times: port median 24.8 ms against 22.9 ms for the original (1.08x).
- SLOWER: tabs: mount, then switch 50 times: port median 36.0 ms against 30.1 ms for the original (1.20x).
- LARGER: the minimal consumer bundle of the port is 142.0 kB gzip against 133.0 kB for the original (1.07x).

## Bundle size of a minimal consumer

Each side is one entry file that imports the package and mounts it once, bundled and minified with everything it needs.

| Side | Files | Bytes | Gzip bytes |
| --- | --- | --- | --- |
| original | 3 | 401882 (401.9 kB) | 132982 (133.0 kB) |
| port | 3 | 411929 (411.9 kB) | 142000 (142.0 kB) |

## Cases

| Case | Original median | Original spread | Port median | Port spread | Port against original | Long tasks, original | Long tasks, port |
| --- | --- | --- | --- | --- | --- | --- | --- |
| first mount (seven components: collapsible, dialog, popover, tabs, accordion, progress, toggle group) | 25.1 | 24.2 to 54.6, middle half 24.5 to 25.8 | 28.5 | 27.2 to 34.6, middle half 28.3 to 29.4 | 1.14x | 1 in 1 of 15 runs, longest 54.0 ms | 0 |
| collapsible: mount, then open and close 50 times | 22.9 | 20.7 to 31.2, middle half 21.5 to 24.0 | 24.8 | 23.9 to 37.0, middle half 24.6 to 26.4 | 1.08x | 0 | 0 |
| tabs: mount, then switch 50 times | 30.1 | 29.2 to 32.5, middle half 29.5 to 30.2 | 36.0 | 34.7 to 46.1, middle half 35.3 to 38.1 | 1.20x | 0 | 0 |
| toggle group: mount, then press 50 times | 20.0 | 18.6 to 21.8, middle half 18.8 to 20.8 | 17.8 | 17.3 to 21.7, middle half 17.5 to 18.3 | 0.89x | 0 | 0 |
