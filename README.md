# @danielterwiel/effect-ui-sdk

The components of [UI SDK](https://github.com/vercel-labs/ui) for [Effect UI](https://effect.website): the Effect UI counterpart of `@ui-sdk/react` 0.1.0-beta.24, over the framework-neutral `@ui-sdk/core` 0.1.0-beta.24, which does all the behaviour (state, keyboard, focus, dismissal, positioning, ARIA).

> **Experimental.** Every export of Effect UI (`effect/ui`) is tagged unstable, `@ui-sdk/core` is a beta, and this package is built on the core's `renderer` entry, which the core does not document as public. `effect` 4.2.1 and `@ui-sdk/core` 0.1.0-beta.24 are pinned exactly: a newer core needs a new version of this package. Do not install another version of `@ui-sdk/core` next to it.

## Install

```sh
npm install @danielterwiel/effect-ui-sdk effect@4.2.1
```

## Usage

Each component is called in a view with the caller's own elements. The component adds the attributes, the listeners and the behaviour; class names, styles and children stay the caller's.

```ts
import { Schema } from "effect"
import { Html } from "effect/ui/html"
import { Collapsible } from "@danielterwiel/effect-ui-sdk/collapsible"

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
- `container`: Effect UI has no portal, so a popup part that renders into a container leaves a hidden element (`data-ui-sdk-home`) where it was in the view, and the events inside the popup are relayed to that element so that the view's own handlers run. A popup inside such a popup stays inside it, where React makes it a child of the container too. Without the Popover API a popup without a `container` stays in place, where React moves it to `document.body`.
- Effect UI has no counterpart of React's `<Activity>`: a popup that is open inside an element the app hides stays open. A page that is cached as a bound child (`Component.child`) keeps the popup's `open` in its Model.
- Known from the base this package was built on, not yet fixed here: focus is not restored correctly when a dialog closes after its trigger was removed and an element with a positive `tabindex` exists; the server markup of a select or combobox with composed items shows the raw value until mount.

## Upstream tests that fail

None: every test that `bun run test` runs passes, and `known-failing.json` is empty.

## How it was verified

Every number is written by a script in this repository.

| What | Result | Command |
| --- | --- | --- |
| The tests of the base (see "Licence and attribution"), carried in `test/base/` | 69 files, 1,433 tests: 1,412 passed, 5 expected failures, 16 skipped | `bun run test` |
| This package's own tests: the `container` option, the export map, the example above | 3 files, 12 tests: 12 passed | `bun run test` |
| The upstream tests of `@ui-sdk/react` (`upstream/`, ported in `test/`) | 8 of 147 files carried so far: 17 tests, all adapted | `bun run parity` |
| The upstream conformance suite in Chromium (`e2e/`), against this package and against `@ui-sdk/react` | not run in full yet | `bun run conformance` |
| Mutation score of the three laws for the `container` option, over `src/portal.ts` (the laws and the surviving mutants are in [LAWS.md](LAWS.md) and [GAPS.md](GAPS.md)) | 49 of 88 mutants killed, 55.7% | `bun run laws && bun run gap` |
| Comparison against the React original in Chromium, screenshots, performance | not done yet | |

## Development

```sh
mise trust && mise install
bun install
bun run check
```

`bun run check` is typecheck, tests, the comparison of `upstream/` with `test/`, and build. [TEMPLATE.md](TEMPLATE.md) describes every script.

## Licence and attribution

Apache-2.0, see [LICENSE](LICENSE) and [NOTICE](NOTICE).

- UI SDK is by Vercel (`vercel-labs/ui`, "Copyright 2026 Vercel, Inc."). This package depends on `@ui-sdk/core` and carries tests copied from that repository.
- The source in `src/` was taken from `@gaganref/ui-sdk-effect` 0.1.0-beta.24-fork.4 (`gaganref/ui-sdk-effect`), which derives from the Effect UI adapter in the `Saissaken/ui` fork of UI SDK. **Those files were changed here**; [CHANGES.md](https://github.com/danielterwiel/effect-ui-sdk/blob/main/CHANGES.md) lists the changes, and [UPSTREAM.md](https://github.com/danielterwiel/effect-ui-sdk/blob/main/UPSTREAM.md) names the commits.
- Changes: Copyright (c) 2026 danielterwiel. Generated with Claude Code.
