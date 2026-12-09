# @danielterwiel/effect-ui-sdk

The components of [UI SDK](https://github.com/vercel-labs/ui) for [Effect UI](https://effect.website): the Effect UI counterpart of `@ui-sdk/react` 0.1.0-beta.24, over the framework-neutral `@ui-sdk/core` 0.1.0-beta.24, which does all the behaviour (state, keyboard, focus, dismissal, positioning, ARIA).

> **Experimental.** Every export of Effect UI (`effect/ui`) is tagged unstable, `@ui-sdk/core` is a beta, and this package is built on the core's `renderer` entry, which the core does not document as public. `effect` 4.2.1 and `@ui-sdk/core` 0.1.0-beta.24 are pinned exactly: a newer core needs a new version of this package. Do not install another version of `@ui-sdk/core` next to it.

## Install

```sh
npm install @danielterwiel/effect-ui-sdk effect@4.2.1
bun add @danielterwiel/effect-ui-sdk effect@4.2.1
```

## Usage

Each component is called in a view with the caller's own elements. The component adds the attributes, the listeners and the behaviour; class names, styles and children stay the caller's.

```ts
import { Effect, Layer, Schema } from "effect"
import { BrowserHost, Html } from "effect/ui/html"
import { Collapsible } from "@danielterwiel/effect-ui-sdk"

export const Details = Html.component({
  name: "Details",
  model: Schema.Null,
  message: Schema.Never
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    Collapsible(h, {
      props: {},
      view: (collapsible) =>
        collapsible
          .root(h.div)
          .children(
            collapsible.trigger(h.button).class("details-trigger").children("Details"),
            collapsible.present("panel") ? collapsible.panel(h.div).class("details-panel").children("More text") : null
          )
    })
})

const root = document.getElementById("root")
if (root !== null) {
  Effect.runFork(Layer.launch(BrowserHost.mount(Details, {}, root)))
}
```

- `props` are the options `@ui-sdk/react` takes on the root component (`open`, `defaultOpen`, `onOpenChange`, ...).
- `view` gets one function per part, named as the core names its slots (`trigger`, `panel`, `content`, `item`, ...). A part takes the element to decorate and the part's props, and returns the element with the part's attributes, `data-slot`, `data-*` state attributes and listeners.
- `present(part)` says whether a part is in the page now (a closed popup is not, a closing one still is), and `stateOf(part)` gives the part's state for class names.

## Exposed surface

One entry per entry of `@ui-sdk/react`, under the same name, and a root entry that exports them all.

| Entries | Upstream counterpart |
| --- | --- |
| `accordion`, `alert-dialog`, `autocomplete`, `avatar`, `button`, `calendar`, `carousel`, `checkbox`, `collapsible`, `color-picker`, `combobox`, `command`, `date-input`, `date-picker`, `dialog`, `drawer`, `field`, `file-input`, `hover-card`, `image-cropper`, `input`, `label`, `listbox`, `menu`, `menubar`, `meter`, `navigation-menu`, `number-input`, `otp-input`, `overlays`, `pagination`, `password-input`, `popover`, `preferences`, `progress`, `radio`, `rating`, `resizable`, `scroll-area`, `segmented-control`, `select`, `separator`, `slider`, `switch`, `tabs`, `textarea`, `time-input`, `timeline`, `toast`, `toggle`, `token-input`, `toolbar`, `tooltip`, `tree`, `trigger-menu`, `waterfall` | the components of the same entry of `@ui-sdk/react`; one value per component here (`Dialog`, `Tabs`, ...) whose `view` gets the parts, where React exports one component per part (`DialogTrigger`, `TabsList`, ...) |
| `agent`, `async-options`, `color`, `date`, `gesture`, `history`, `image`, `number`, `observe`, `shortcuts`, `text-match`, `primitive` | the utility entries of the same name |

## Known differences from the original

This list is not final: the comparison against the React original is still being built (see "How it was verified").

- The API has another shape, as Effect UI has no JSX and no hooks: parts are functions that decorate the caller's elements, and a part that is not in the page is left out by the caller (`present`).
- A view is not a pure function of its Model here: a component's first render creates its core instance, and later renders hand new props to that instance.
- `container`: Effect UI has no portal, so a popup part that renders into a container leaves a hidden element (`data-ui-sdk-home`) where it was in the view, and the events inside the popup are relayed to that element so that the view's own handlers run. A popup inside such a popup that names the same container stays inside it, in an element with `display: contents`, where React makes it a child of the container too. Without the Popover API a popup without a `container` stays in place, where React moves it to `document.body`.
- The drawer ignores `container` and stays in place: moved, its backdrop ended above its content.
- Effect UI has no counterpart of React's `<Activity>`: a popup that is open inside an element the app hides stays open. A page that is cached as a bound child (`Component.child`) keeps the popup's `open` in its Model.
- A menu whose trigger is in a shadow root does not stay open when it renders into a container.
- Known from the base this package was built on, not yet fixed here: focus is not restored correctly when a dialog closes after its trigger was removed and an element with a positive `tabindex` exists; the server markup of a select or combobox with composed items shows the raw value until mount.

## Upstream tests that fail

None: every test that `bun run test` runs passes, and `known-failing.json` is empty.

## How it was verified

Every number is written by a script in this repository.

| What | Result | Command |
| --- | --- | --- |
| The tests of the base (see "Licence and attribution"), carried in `test/base/` | 69 files, 1,433 tests: 1,412 passed, 5 expected failures, 16 skipped | `bun run test` |
| This package's own tests: the `container` option, the export map, the example above | 4 files, 16 tests: 16 passed | `bun run test` |
| The upstream tests of `@ui-sdk/react` (`upstream/`, ported in `test/`) | 8 of 147 files carried so far: 17 tests, all adapted | `bun run parity` |
| The upstream conformance suite in Chromium (`e2e/`), against this package and against `@ui-sdk/react` on the same machine ([CONFORMANCE.md](https://github.com/danielterwiel/effect-ui-sdk/blob/main/CONFORMANCE.md) lists every failing test) | this package: 8,062 listed, 7,514 passed, 21 failed, 527 skipped; `@ui-sdk/react`: 8,223 listed, 7,733 passed, 13 failed, 477 skipped | `bun run conformance` |
| Mutation score of the three laws for the `container` option, over `src/portal.ts` (the laws and the surviving mutants are in [LAWS.md](https://github.com/danielterwiel/effect-ui-sdk/blob/main/LAWS.md) and [GAPS.md](https://github.com/danielterwiel/effect-ui-sdk/blob/main/GAPS.md)) | 52 of 109 mutants killed, 47.7% | `bun run laws && bun run gap` |
| Comparison against the React original in Chromium, step by step (DOM, focus, callbacks), for seven components: collapsible, dialog, popover, tabs, accordion, progress, toggle group ([ORACLE.md](https://github.com/danielterwiel/effect-ui-sdk/blob/main/ORACLE.md)) | 15 written scenarios and 60 generated sequences, 337 steps compared, 0 mismatches | `bun run oracle` |
| Screenshots of the same seven components on both sides ([evidence/SCREENS.md](https://github.com/danielterwiel/effect-ui-sdk/blob/main/evidence/SCREENS.md)) | 8 pairs, worst difference 0.00% | `bun run screens` |
| Performance against `@ui-sdk/react`, medians of 15 runs ([BENCH.md](https://github.com/danielterwiel/effect-ui-sdk/blob/main/BENCH.md)) | first mount of the seven components 28.5 ms against 25.1 ms (1.14x); collapsible opened and closed 50 times 24.8 ms against 22.9 ms (1.08x); tabs switched 50 times 36.0 ms against 30.1 ms (1.20x); toggle group pressed 50 times 17.8 ms against 20.0 ms (0.89x) | `bun run bench` |
| Size of the smallest program that mounts those seven components, minified, gzip | 142.0 kB against 133.0 kB for `@ui-sdk/react` with React (1.07x) | `bun run bench` |

### What is not proven

- 21 conformance tests fail for this package: focus after a dialog closes whose trigger is gone, with a positive `tabindex` in the page (3); the server markup of a select and a combobox with composed items (2); a popover that is open on a cached page (3); slider edge alignment (6); the count of elements for many closed selects (2); a toolbar's single tab stop in server markup (1); a menu whose trigger is in a shadow root, in a container (1); and three that fail for `@ui-sdk/react` on this machine too.
- 7 of upstream's 13 kitchen-sink pages have no page for this package and do not run for it: toggle, menu, drawer, select, tooltip, combobox, and the virtual combobox.
- 139 of the 147 test files of `@ui-sdk/react` are not carried. The tests of the base cover 111 of upstream's test titles under other names.
- The step-by-step comparison, the screenshots and the bench cover seven components. The laws cover the `container` option only.
- The example test runs in jsdom with `Element.prototype.getAnimations` stubbed.

## Development

```sh
mise trust && mise install
bun install
bun run check
```

`bun run check` is typecheck, tests, the comparison of `upstream/` with `test/`, and build. [TEMPLATE.md](https://github.com/danielterwiel/effect-ui-sdk/blob/main/TEMPLATE.md) describes every script.

## Licence and attribution

Apache-2.0, see [LICENSE](LICENSE) and [NOTICE](NOTICE).

- UI SDK is by Vercel (`vercel-labs/ui`, "Copyright 2026 Vercel, Inc."). This package depends on `@ui-sdk/core` and carries tests copied from that repository.
- The source in `src/` was taken from `@gaganref/ui-sdk-effect` 0.1.0-beta.24-fork.4 (`gaganref/ui-sdk-effect`), which derives from the Effect UI adapter in the `Saissaken/ui` fork of UI SDK. **Those files were changed here**; [CHANGES.md](https://github.com/danielterwiel/effect-ui-sdk/blob/main/CHANGES.md) lists the changes, and [UPSTREAM.md](https://github.com/danielterwiel/effect-ui-sdk/blob/main/UPSTREAM.md) names the commits.
- Changes: Copyright (c) 2026 danielterwiel. Generated with Claude Code.
