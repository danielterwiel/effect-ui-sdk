# Bench: the React original against the port

Written by `bun run bench`. Chromium 156.0.8078.4, headless, 15 runs for each side of each case, every run on a fresh page, the two sides taking turns. A time is the case's script plus a forced layout, in milliseconds. A long task is a main-thread task over 50 ms, counted with a PerformanceObserver.

## Where the port is slower or larger

- SLOWER: first mount: port median 43.7 ms against 39.0 ms for the original (1.12x).
- MORE LONG TASKS: first mount: port 3 against 1 for the original, over 15 runs.
- SLOWER: collapsible: mount, then open and close 50 times: port median 24.2 ms against 22.2 ms for the original (1.09x).
- SLOWER: tabs: mount, then switch 50 times: port median 34.6 ms against 29.8 ms for the original (1.16x).
- SLOWER: select: mount, then open and close 25 times: port median 47.3 ms against 43.0 ms for the original (1.10x).
- MORE LONG TASKS: select: mount, then open and close 25 times: port 1 against 0 for the original, over 15 runs.
- LARGER: the minimal consumer bundle of the port is 194.1 kB gzip against 188.4 kB for the original (1.03x).

## Bundle size of a minimal consumer

Each side is one entry file that imports the package and mounts it once, bundled and minified with everything it needs.

| Side | Files | Bytes | Gzip bytes |
| --- | --- | --- | --- |
| original | 2 | 581464 (581.5 kB) | 188414 (188.4 kB) |
| port | 2 | 578613 (578.6 kB) | 194058 (194.1 kB) |

## Cases

| Case | Original median | Original spread | Port median | Port spread | Port against original | Long tasks, original | Long tasks, port |
| --- | --- | --- | --- | --- | --- | --- | --- |
| first mount (one page for each of 20 component families) | 39.0 | 36.4 to 56.5, middle half 38.2 to 44.4 | 43.7 | 42.2 to 71.7, middle half 43.4 to 45.1 | 1.12x | 1 in 1 of 15 runs, longest 56.0 ms | 3 in 3 of 15 runs, longest 71.0 ms |
| collapsible: mount, then open and close 50 times | 22.2 | 21.1 to 31.6, middle half 21.8 to 22.6 | 24.2 | 22.7 to 35.7, middle half 24.0 to 24.6 | 1.09x | 0 | 0 |
| tabs: mount, then switch 50 times | 29.8 | 29.1 to 30.9, middle half 29.6 to 30.1 | 34.6 | 33.5 to 35.6, middle half 34.4 to 34.8 | 1.16x | 0 | 0 |
| toggle group: mount, then press 50 times | 20.3 | 18.6 to 30.3, middle half 20.0 to 20.5 | 17.2 | 17.0 to 21.2, middle half 17.2 to 17.5 | 0.85x | 0 | 0 |
| select: mount, then open and close 25 times | 43.0 | 41.2 to 50.4, middle half 42.3 to 43.6 | 47.3 | 45.5 to 51.3, middle half 46.9 to 48.7 | 1.10x | 0 | 1 in 1 of 15 runs, longest 51.0 ms |
