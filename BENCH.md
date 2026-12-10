# Bench: the React original against the port

Written by `bun run bench`. Chromium 156.0.8078.4, headless, 15 runs for each side of each case, every run on a fresh page, the two sides taking turns. A time is the case's script plus a forced layout, in milliseconds. A long task is a main-thread task over 50 ms, counted with a PerformanceObserver.

## Where the port is slower or larger

- SLOWER: first mount: port median 39.3 ms against 33.6 ms for the original (1.17x).
- SLOWER: collapsible: mount, then open and close 50 times: port median 21.3 ms against 19.0 ms for the original (1.12x).
- SLOWER: tabs: mount, then switch 50 times: port median 31.5 ms against 26.9 ms for the original (1.17x).
- SLOWER: select: mount, then open and close 25 times: port median 43.4 ms against 38.1 ms for the original (1.14x).
- LARGER: the minimal consumer bundle of the port is 259.1 kB gzip against 254.9 kB for the original (1.02x).

## Bundle size of a minimal consumer

Each side is one entry file that imports the package and mounts it once, bundled and minified with everything it needs.

| Side | Files | Bytes | Gzip bytes |
| --- | --- | --- | --- |
| original | 2 | 782974 (783.0 kB) | 254898 (254.9 kB) |
| port | 2 | 777003 (777.0 kB) | 259149 (259.1 kB) |

## Cases

| Case | Original median | Original spread | Port median | Port spread | Port against original | Long tasks, original | Long tasks, port |
| --- | --- | --- | --- | --- | --- | --- | --- |
| first mount (one page for each of 20 component families) | 33.6 | 33.3 to 34.7, middle half 33.5 to 33.7 | 39.3 | 38.7 to 39.7, middle half 39.2 to 39.4 | 1.17x | 0 | 0 |
| collapsible: mount, then open and close 50 times | 19.0 | 18.7 to 19.8, middle half 18.9 to 19.3 | 21.3 | 21.1 to 21.7, middle half 21.2 to 21.4 | 1.12x | 0 | 0 |
| tabs: mount, then switch 50 times | 26.9 | 26.3 to 28.2, middle half 26.5 to 27.0 | 31.5 | 30.8 to 32.7, middle half 31.3 to 31.7 | 1.17x | 0 | 0 |
| toggle group: mount, then press 50 times | 17.3 | 17.0 to 18.3, middle half 17.2 to 17.4 | 14.9 | 14.6 to 15.6, middle half 14.9 to 15.1 | 0.86x | 0 | 0 |
| select: mount, then open and close 25 times | 38.1 | 37.5 to 38.7, middle half 37.9 to 38.3 | 43.4 | 42.8 to 44.5, middle half 43.2 to 43.5 | 1.14x | 0 | 0 |
