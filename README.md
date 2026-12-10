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
- Effect UI has no fragment: a view returns one element. Where React puts the parts of two components side by side in one parent, place the parts of the outer component in the view of the inner one (`Dialog(h, { view: (d) => AlertDialog(h, { view: (alert) => h.div.children(d.trigger(...), alert.trigger(...)) }) })`); a wrapper element with `display: contents` changes which element is the parts' parent.
- A view is not a pure function of its Model here: a component's first render creates its core instance, and later renders hand new props to that instance.
- `container`: Effect UI has no portal, so a popup part that renders into a container leaves a hidden element (`data-ui-sdk-home`) where it was in the view, and the events inside the popup are relayed to that element so that the view's own handlers run. A popup inside such a popup that names the same container stays inside it, in an element with `display: contents`, where React makes it a child of the container too. Without the Popover API a popup without a `container` stays in place, where React moves it to `document.body`.
- The drawer ignores `container` and stays in place: moved, its backdrop ended above its content.
- Effect UI has no counterpart of React's `<Activity>`: a popup that is open inside an element the app hides stays open. A page that is cached as a bound child (`Component.child`) keeps the popup's `open` in its Model. A popover that is rendered already open when its page comes back is open from the start and takes no focus; to have focus move into it, the page passes `open` one render after it is back in the view (the `cached-page` fixture does so with a mount on the page's element).
- A menu whose trigger is in a shadow root does not stay open when it renders into a container.
- A closed select or combobox with composed items shows the selected item's label, in server markup too. `@ui-sdk/react` reads the labels from its children; here the view is run once ahead with every part present, until every selected value has a label, and again when a value without a label is selected. So a view may run once more than it renders, a view that throws when read ahead falls back to the value, and a label that changes while the list is closed is not read again before the list opens (what it shows then is not covered by a test).
- A data menu (`items`) does not render its content by itself, as `Menu` of `@ui-sdk/react` does when it has no `MenuContent`: the view composes the parts from the same data.
- In server markup a toolbar's single tab stop is on the first item the toolbar's own view makes. When the first item is a component of its own (a `Toggle`), the stop is on the toolbar's first own button until hydration moves it to the first item (`toolbar.ssr.spec.ts:40` fails for this reason; upstream skips the same test for its Angular adapter).
- A navigation menu's content does not move into the viewport by itself, as `NavigationMenuContent` of `@ui-sdk/react` does: the view renders it inside the viewport part while `menu.api.internal.inViewport(value)` holds, and in its item otherwise. A view that does so reads `menu.state.viewport` too: an item that is open from the start (`defaultValue`) moves when the viewport binds, and no other state the view asked for changes then (without the read, three tests of the navigation-menu kitchen sink failed: the open panel stayed in its item and was never positioned).
- A control inside a `Field` does not find its field: `@ui-sdk/react` reads the field's `name`, `disabled` and control id from context. Here the view passes them: an `Input` or a `Textarea` takes `field.control(h.input)` as its element, a `PasswordInput` or a `NumberInput` takes `controlId: fieldControlId(field)`, a `Slider` takes `thumbInputId: fieldControlId(field)`, and `name` and `disabled` are props of the control.

## Upstream tests that fail

None: every test that `bun run test` runs passes, and `known-failing.json` is empty.

## How it was verified

Every number is written by a script in this repository.

| What | Result | Command |
| --- | --- | --- |
| The tests of the base (see "Licence and attribution"), carried in `test/base/` | 69 files, 1,433 tests: 1,412 passed, 5 expected failures, 16 skipped | `bun run test` |
| This package's own tests: the `container` option, parts placed in the view of an inner component, item labels of a closed list, the example above (`test/container.test.ts`, `nested-parts`, `item-labels`, `item-labels-ssr`, `readme.example`) | 5 files, 23 tests: 23 passed | `bun run test` |
| The upstream tests of `@ui-sdk/react` (`upstream/`, ported in `test/`) | 8 of 147 files carried so far: 17 tests, all adapted | `bun run parity` |
| The upstream conformance suite in Chromium (`e2e/`), against this package and against `@ui-sdk/react` from one build on the same machine ([CONFORMANCE.md](https://github.com/danielterwiel/effect-ui-sdk/blob/main/CONFORMANCE.md) lists every failing test) | this package: 8,220 listed, 7,700 passed, 5 failed, 515 skipped; `@ui-sdk/react`: 8,223 listed, 7,735 passed, 11 failed, 477 skipped. The report accounts for the 3 tests that are listed for React only (React's `useTransition`) and for every skip that differs | `bun run conformance` |
| Mutation score of the three laws for the `container` option, over `src/portal.ts` (the laws and the surviving mutants are in [LAWS.md](https://github.com/danielterwiel/effect-ui-sdk/blob/main/LAWS.md) and [GAPS.md](https://github.com/danielterwiel/effect-ui-sdk/blob/main/GAPS.md)) | 52 of 109 mutants killed, 47.7% | `bun run laws && bun run gap` |
| Comparison against the React original in Chromium, step by step (DOM, focus, callbacks), for seven components: collapsible, dialog, popover, tabs, accordion, progress, toggle group ([ORACLE.md](https://github.com/danielterwiel/effect-ui-sdk/blob/main/ORACLE.md)) | 15 written scenarios and 60 generated sequences, 337 steps compared, 0 mismatches | `bun run oracle` |
| Screenshots of the same seven components on both sides ([evidence/SCREENS.md](https://github.com/danielterwiel/effect-ui-sdk/blob/main/evidence/SCREENS.md)) | 8 pairs, worst difference 0.00% | `bun run screens` |
| Performance against `@ui-sdk/react`, medians of 15 runs ([BENCH.md](https://github.com/danielterwiel/effect-ui-sdk/blob/main/BENCH.md)) | first mount of the seven components 25.2 ms against 21.9 ms (1.15x); collapsible opened and closed 50 times 21.8 ms against 19.1 ms (1.14x); tabs switched 50 times 32.1 ms against 27.0 ms (1.19x); toggle group pressed 50 times 16.1 ms against 17.3 ms (0.93x) | `bun run bench` |
| Size of the smallest program that mounts those seven components, minified, gzip | 143.1 kB against 133.0 kB for `@ui-sdk/react` with React (1.08x) | `bun run bench` |

### What is not proven

- 5 conformance tests fail for this package in the full run. Two fail for this package only and have their cause here: a toolbar's single tab stop in server markup (`toolbar.ssr.spec.ts:40`, see "Known differences") and a menu whose trigger is in a shadow root, in a container (`menu.spec.ts:135`, cause not found). Three fail for `@ui-sdk/react` in the same run too: `token-input.ssr.spec.ts:35` and `dialog.patterns.spec.ts:304` in two runs (it reads what is on top without waiting).
- `@ui-sdk/react` fails 11 tests in that run; 8 of them pass for this package. Which of the 8 depend on timing was not measured again in this run: at the run before, `menu.enhancements.spec.ts:196` failed for React every time alone and the others passed alone.
- Every kitchen-sink spec (32 files) and both virtual-list specs run for this package, from fixtures written here from the React ones. Two tests of the navigation-menu kitchen sink are for the web components only and are skipped, as upstream skips them for React. The only spec listed for React alone is `react-transitions` (3 tests of React's `useTransition`).
- A kitchen-sink page is driven by its spec only: each spec opens, uses and closes every variant and checks for errors. What a variant logs, and the variants' behaviour beyond that, was not compared with the React page.
- The number input's scrub-area cursor is rendered where the view puts it; `@ui-sdk/react` renders it into `document.body`. Read from the source, not tested.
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
