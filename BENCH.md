# Bench: the React original against the port

Written by `bun run bench`. Chromium 156.0.8078.4, headless, 15 runs for each side of each case, every run on a fresh page, the two sides taking turns. A time is the case's script plus a forced layout, in milliseconds. A long task is a main-thread task over 50 ms, counted with a PerformanceObserver.

## Where the port is slower or larger

- SLOWER: first mount: port median 39.4 ms against 33.6 ms for the original (1.17x).
- SLOWER: collapsible: mount, then open and close 50 times: port median 21.2 ms against 18.9 ms for the original (1.12x).
- SLOWER: tabs: mount, then switch 50 times: port median 31.7 ms against 26.8 ms for the original (1.18x).
- SLOWER: select: mount, then open and close 25 times: port median 43.3 ms against 37.6 ms for the original (1.15x).
- LARGER: the minimal consumer bundle of the port is 271.8 kB gzip against 268.4 kB for the original (1.01x).

## Bundle size of a minimal consumer

Each side is one entry file that imports the package and mounts it once, bundled and minified with everything it needs.

| Side | Files | Bytes | Gzip bytes |
| --- | --- | --- | --- |
| original | 2 | 825320 (825.3 kB) | 268424 (268.4 kB) |
| port | 2 | 817317 (817.3 kB) | 271761 (271.8 kB) |

## Cases

| Case | Original median | Original spread | Port median | Port spread | Port against original | Long tasks, original | Long tasks, port |
| --- | --- | --- | --- | --- | --- | --- | --- |
| first mount (one page for each of 20 component families) | 33.6 | 33.2 to 34.2, middle half 33.5 to 33.6 | 39.4 | 38.9 to 39.7, middle half 39.3 to 39.5 | 1.17x | 0 | 0 |
| collapsible: mount, then open and close 50 times | 18.9 | 18.5 to 19.2, middle half 18.7 to 19.1 | 21.2 | 20.5 to 21.8, middle half 20.9 to 21.4 | 1.12x | 0 | 0 |
| tabs: mount, then switch 50 times | 26.8 | 26.2 to 28.4, middle half 26.6 to 27.0 | 31.7 | 31.0 to 31.9, middle half 31.5 to 31.8 | 1.18x | 0 | 0 |
| toggle group: mount, then press 50 times | 17.3 | 16.7 to 17.7, middle half 17.2 to 17.4 | 14.9 | 14.6 to 15.1, middle half 14.8 to 15.0 | 0.86x | 0 | 0 |
| select: mount, then open and close 25 times | 37.6 | 37.0 to 38.5, middle half 37.3 to 37.8 | 43.3 | 42.5 to 43.6, middle half 43.2 to 43.5 | 1.15x | 0 | 0 |
