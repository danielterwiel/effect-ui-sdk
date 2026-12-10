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

### Parts that need a feature

Some parts belong to an optional feature of the core, which is in a program only when it is used. `Component.with(feature)` gives the component with those parts. Without the feature the part does not exist: a type error, and in untyped code `TypeError: menu.radioGroup is not a function`.

| Parts | Component |
| --- | --- |
| menu `checkboxItem`, `radioGroup`, `radioItem`, `itemIndicator` | `Menu.with(menuCheckable)` |
| menu `contextTrigger` (a context menu) | `Menu.with(menuContextTrigger)` |
| menu `itemIcon` | `Menu.with(menuItemIcons)` |
| select `itemIcon`, `valueIcon` | `Select.with(selectItemIcons)` |
| select `selectAll` | `Select.with(selectSelectAll)` |
| combobox `chips`, `chip`, `chipRemove`, `chipsOverflow` | `Combobox.with(comboboxChips)` |
| combobox `create` | `Combobox.with(comboboxCreate)` |
| combobox `itemIcon`, `valueIcon` | `Combobox.with(comboboxItemIcons)` |
| combobox `selectAll` | `Combobox.with(comboboxSelectAll)` |

Make the component once, outside the view, and pass several features in one call (`Menu.with(menuCheckable, menuContextTrigger)`). A radio item names its group in `group`:

```ts
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Menu, menuCheckable } from "@danielterwiel/effect-ui-sdk"

const CheckableMenu = Menu.with(menuCheckable)

const Message = UiSchema.TaggedEnum({
  Wrapped: { wrapped: Schema.Boolean },
  Aligned: { align: Schema.String }
})

export const ViewMenu = Html.component({
  name: "ViewMenu",
  model: Schema.Struct({ wrapped: Schema.Boolean, align: Schema.String }),
  message: Message
}).make({
  init: () => ({ wrapped: true, align: "left" }),
  update: ($, message) =>
    message._tag === "Wrapped" ? { ...$.model, wrapped: message.wrapped } : { ...$.model, align: message.align },
  view: (h, { wrapped, align }) => {
    const check = { item: "checkbox-item", itemKey: "wrap" } as const
    return CheckableMenu(h, {
      props: {},
      onEmit: (event) =>
        event._tag === "CheckboxItemCheckedChange"
          ? Message.Wrapped({ wrapped: event.args[0] })
          : event._tag === "RadioGroupValueChange"
            ? Message.Aligned({ align: event.args[0] })
            : undefined,
      view: (menu) =>
        h.div.children(
          menu.trigger(h.button).children("View"),
          menu.present("content")
            ? menu.content(h.div).children(
                menu
                  .checkboxItem(h.div, { value: "wrap", checked: wrapped })
                  .children("Wrap lines", menu.present("item-indicator", check) ? menu.itemIndicator(h.span, check).children("*") : null),
                menu
                  .radioGroup(h.div, { name: "align", value: align })
                  .children(
                    ...["left", "right"].map((value) =>
                      menu.radioItem(h.div.key(value), { group: "align", value }).children(value)
                    )
                  )
              )
            : null
        )
    })
  }
})
```

### Forms

A component with a `name` submits what the same component of `@ui-sdk/react` submits when the view draws its visible parts only: the package adds the hidden form control itself (checkbox, checkbox group, switch, radio group, segmented control, rating, number, date and time input, OTP input, slider, select, combobox, listbox, color picker, date picker, token input, file input). A view that places the part itself (`checkbox.input(h.input)`, `...formInputs(h, select)`) gets no second one. Inside a `Field`, the component whose element `field.control` decorates takes the field's `name` and `disabled` when it has none of its own, as in `@ui-sdk/react`.

When the part it belongs beside (a checkbox, a switch, a select's trigger) is itself the root of the view, both are put in a `<span role="none" style="display: contents">`, with or without a `name`, as an Effect UI view returns one element. The span takes no room, but the part is then no direct child of the element around the component, so that element's CSS misses it: `> button`, `> :first-child` and `> :not(:last-child)` (the margins of `space-x-*` utilities) do not match it, where they do with `@ui-sdk/react`; `gap` works. To avoid the span, let the view return the element that has that CSS, so that the part is inside the view, where its input is put beside it without a span: `view: (box) => h.div.class("row").children(box.root(h.button), "I agree")`. Placing the input yourself (`box.input(h.input)`) avoids the span too, and needs such an element as well.

## Exposed surface

One entry per entry of `@ui-sdk/react`, under the same name, and a root entry that exports them all.

| Entries | Upstream counterpart |
| --- | --- |
| `accordion`, `alert-dialog`, `autocomplete`, `avatar`, `button`, `calendar`, `carousel`, `checkbox`, `collapsible`, `color-picker`, `combobox`, `command`, `date-input`, `date-picker`, `dialog`, `drawer`, `field`, `file-input`, `hover-card`, `image-cropper`, `input`, `label`, `listbox`, `menu`, `menubar`, `meter`, `navigation-menu`, `number-input`, `otp-input`, `overlays`, `pagination`, `password-input`, `popover`, `preferences`, `progress`, `radio`, `rating`, `resizable`, `scroll-area`, `segmented-control`, `select`, `separator`, `slider`, `switch`, `tabs`, `textarea`, `time-input`, `timeline`, `toast`, `toggle`, `token-input`, `toolbar`, `tooltip`, `tree`, `trigger-menu`, `waterfall` | the components of the same entry of `@ui-sdk/react`; one value per component here (`Dialog`, `Tabs`, ...) whose `view` gets the parts, where React exports one component per part (`DialogTrigger`, `TabsList`, ...) |
| `agent`, `async-options`, `color`, `date`, `gesture`, `history`, `image`, `number`, `observe`, `shortcuts`, `text-match`, `primitive` | the utility entries of the same name |

## Known differences from the original

- The API has another shape, as Effect UI has no JSX and no hooks: parts are functions that decorate the caller's elements, and a part that is not in the page is left out by the caller (`present`).
- Effect UI has no fragment: a view returns one element. Where React puts the parts of two components side by side in one parent, place the parts of the outer component in the view of the inner one (`Dialog(h, { view: (d) => AlertDialog(h, { view: (alert) => h.div.children(d.trigger(...), alert.trigger(...)) }) })`); a wrapper element with `display: contents` changes which element is the parts' parent.
- A view is not a pure function of its Model here: a component's first render creates its core instance, and later renders hand new props to that instance.
- `container`: Effect UI has no portal, so a popup part that renders into a container leaves a hidden element (`data-ui-sdk-home`) where it was in the view, and the events inside the popup are relayed to that element so that the view's own handlers run. A popup inside such a popup that names the same container stays inside it, in an element with `display: contents`, where React makes it a child of the container too. Without the Popover API a popup without a `container` stays in place, where React moves it to `document.body`.
- Effect UI has no counterpart of React's `<Activity>`: a popup that is open inside an element the app hides stays open. A page that is cached as a bound child (`Component.child`) keeps the popup's `open` in its Model. A popover that is rendered already open when its page comes back is open from the start and takes no focus; to have focus move into it, the page passes `open` one render after it is back in the view (the `cached-page` fixture does so with a mount on the page's element).
- A menu whose trigger is in a shadow root and that renders into a container outside it opens and stays open, and has no accessible name: `aria-labelledby` does not reach into a shadow tree. `@ui-sdk/react` leaves the same menu without a name (measured: named before its trigger moved into a shadow root, not after); upstream skips the test for React for another reason, so `menu.spec.ts:135` fails in the container run for this package only.
- The value type of a component comes from `value`, `items` or `allValues`, as in `@ui-sdk/react`, but not from `defaultValue` alone, which gives the general type (`string`). A `defaultValue` or `value` of the wrong shape (a list without `multiple`, one value with it) compiles for a select, combobox, listbox and tree, where `@ui-sdk/react` reports an error. A part's own value (a menu's radio group, a trigger menu's item) is not typed by what is passed to it.
- A closed select or combobox with composed items shows the selected item's label, in server markup too. `@ui-sdk/react` reads the labels from its children; here the view is run once ahead with every part present, until every selected value has a label, and again when a value without a label is selected or the author draws the view again. So while a list is closed its view runs twice for each time the author draws it, and a view that throws when read ahead falls back to the value.
- A data menu (`items`) does not render its content by itself, as `Menu` of `@ui-sdk/react` does when it has no `MenuContent`: the view composes the parts from the same data.
- A navigation menu's content does not move into the viewport by itself, as `NavigationMenuContent` of `@ui-sdk/react` does: the view renders it inside the viewport part while `menu.api.internal.inViewport(value)` holds, and in its item otherwise. A view that does so reads `menu.state.viewport` too: an item that is open from the start (`defaultValue`) moves when the viewport binds, and no other state the view asked for changes then (without the read, three tests of the navigation-menu kitchen sink failed: the open panel stayed in its item and was never positioned).
- A control inside a `Field` is joined to it by the view, where `@ui-sdk/react` finds the field through context: the view gives `field.control(h.input)` as the element of the control's main part, whose component then takes the field's `name` and `disabled`. Beside that, a `PasswordInput` or a `NumberInput` takes `controlId: fieldControlId(field)` and a `Slider` takes `thumbInputId: fieldControlId(field)`. For the same reason the view places the element that `field.control` decorates itself: the OTP input's `control` and the slider thumb's `input` inside a `Field`.
- When the view places the hidden inputs of a radio group itself, it places all of them or none: with the input of the default radio alone, put there after another radio was chosen, the browser unchecks the chosen one and the form loses the value, where React keeps it.
- A token input whose `editor` is the whole view is made again when its `name` appears or goes away, as the span around it comes and goes; put the editor inside an element of the view to keep it.
- A popup whose `container` changes while it is open is drawn again in the new container, as in `@ui-sdk/react`: its elements are new, so what its inputs held that no Model holds is lost.
- The trigger of a select in a `Field` has no `aria-labelledby` in the first draw and gets it when the view is drawn again. Its accessible name is the same meanwhile, from the `for` of the field's label (read from Chromium's accessibility tree).
- Ids come from a component's path in the page, which is what makes them the same on the server. One node placed twice in a view, or the same component mounted as two roots, therefore gives two elements one id, and a click on the second label focuses the first input, where React gives each copy its own. Call the component once for each place with another `key`, and give each mount a `key` (`BrowserHost.mount(App, {}, root, { key: "left" })`).
- A menu's radio item must name its group (`{ group: "align", value: "left" }`): without it, it is never checked and calls nothing, where React finds the group it stands in.
- The combobox's `empty` part is in the page whatever the list holds: give it its text only while `combobox.stateOf("empty").empty`, where `ComboboxEmpty` of `@ui-sdk/react` hides its children by itself.
- `autofocus` on an input that a render adds after the page has focus does nothing, where React focuses it; in a dialog the input with `autofocus` gets the focus, and in React the first one.
- After a change of `key` that removes the focused element, the next Tab skips the new component, where React's goes into it (measured with a dialog and a tab list).
- An ancestor's `keydown` handler runs before the part handles the key, in React after it, and two triggers on one button call back in the opposite order.
- A popup that is made ready when the pointer comes over its trigger is made at once, in React a moment later. With a select's scroll arrows this shows as the browser's harmless `ResizeObserver loop` notice on a press in that same moment, which React gives only after a normal pause between the two.
- For a select and a combobox, an `onValueChange` whose own parameter type is wrong (`(plan: Plan) => void`, which does not accept `null`) compiles here and is an error in React; an inline `(value) => ...` has the right type.

## Upstream tests that fail

None: every test that `bun run test` runs passes, and `known-failing.json` is empty.

## How it was verified

Every number is written by a script in this repository.

| What | Result | Command |
| --- | --- | --- |
| The tests of the base (see "Licence and attribution"), carried in `test/base/` | 69 files, 1,433 tests: 1,412 passed, 5 expected failures, 16 skipped | `bun run test` |
| This package's own tests (`test/*.test.ts`) | 21 files, 271 tests: 271 passed | `bun run test` |
| The upstream tests of `@ui-sdk/react` (`upstream/`, ported in `test/`) | 108 of 147 files, 348 tests: 252 run unchanged, 45 adapted (written again for Effect UI, with the same assertions), 42 not applicable (React only: `lazy`, `Suspense`, `StrictMode`, `flushSync`, `Activity`, `useDeferredValue`, render counts of `memo`), 9 for functions this package does not have (`mergeProps`, `mergeRefs`, `renderElement`, `extendHandle`). The unchanged files run over a test-only layer that gives this package React's names (`compat/`, see [CHANGES.md](https://github.com/danielterwiel/effect-ui-sdk/blob/main/CHANGES.md)) | `bun run parity` |
| The upstream conformance suite in Chromium (`e2e/`), against this package and against `@ui-sdk/react`, full runs on the same machine ([CONFORMANCE.md](https://github.com/danielterwiel/effect-ui-sdk/blob/main/CONFORMANCE.md) lists every failing test) | this package: 8,220 listed, 7,700 passed, 5 failed, 515 skipped; `@ui-sdk/react`: 8,223 listed, 7,735 passed, 11 failed, 477 skipped. The report accounts for the 3 tests that are listed for React only (React's `useTransition`) and for every skip that differs | `bun run conformance` |
| Mutation score of the laws (four; three are for the `container` option), over `src/portal.ts` (the laws and the surviving mutants are in [LAWS.md](https://github.com/danielterwiel/effect-ui-sdk/blob/main/LAWS.md) and [GAPS.md](https://github.com/danielterwiel/effect-ui-sdk/blob/main/GAPS.md)) | 52 of 109 mutants killed, 47.7% | `bun run laws && bun run gap` |
| Comparison against the React original in Chromium, step by step (DOM, focus, callbacks), for 20 component families: accordion, alert dialog, avatar, checkbox, collapsible, combobox, context menu, dialog, drawer, menu, popover, progress, radio group, scroll area, select, switch, tabs, toggle, toggle group, tooltip; with more pages for a form around each of 23 named controls, for a `Field` around each of 27 controls, for a `container` that changes and for a select's scroll arrows ([ORACLE.md](https://github.com/danielterwiel/effect-ui-sdk/blob/main/ORACLE.md)) | 199 written scenarios and 140 generated sequences, 1,783 steps compared, 0 mismatches | `bun run oracle` |
| Screenshots of both sides, unstyled, of the same families but the drawer, which is outside the window without styles ([evidence/SCREENS.md](https://github.com/danielterwiel/effect-ui-sdk/blob/main/evidence/SCREENS.md)) | 17 pairs, worst difference 0.00% | `bun run screens` |
| Performance against `@ui-sdk/react`, medians of 15 runs, the two sides taking turns, on a machine with other work ([BENCH.md](https://github.com/danielterwiel/effect-ui-sdk/blob/main/BENCH.md)) | first mount of 20 component families 39.4 ms against 33.6 ms (1.17x); collapsible opened and closed 50 times 21.2 ms against 18.9 ms (1.12x); tabs switched 50 times 31.7 ms against 26.8 ms (1.18x); toggle group pressed 50 times 14.9 ms against 17.3 ms (0.86x); select opened and closed 25 times 43.3 ms against 37.6 ms (1.15x) | `bun run bench` |
| Size of a program with every page of the comparison (the 20 families, the forms, the fields, the containers), minified, gzip | 271.8 kB against 268.4 kB for `@ui-sdk/react` with React (1.01x) | `bun run bench` |

### What is not proven

- 5 conformance tests failed for this package in the last full run. One fails for this package only: a menu whose trigger is in a shadow root, in a container (`menu.spec.ts:135`, see "Known differences"). Three fail for `@ui-sdk/react` in its full run too: `token-input.ssr.spec.ts:35`, and `dialog.patterns.spec.ts:304` in two projects (it reads what is on top without waiting). The fifth, `menu.cases.spec.ts:460`, fails in some runs only (next point).
- `menu.cases.spec.ts:460` failed in two of the last four full runs. `@ui-sdk/core` has a race that both sides share: it shows a menu at once and moves the focus into it one frame later, and the test moves the focus elsewhere in between. With the focus recorded and the rest of the spec file running beside it, the menu took the focus back in 7 of 30 runs for this package and in 4 of 30 for `@ui-sdk/react`. That the failures in the full runs were this race is a conclusion: the focus was not recorded there. `popover.spec.ts:475` in the sheet project depends on timing too: it failed in one of those runs, and alone 3 times in 40 for this package and 2 in 40 for `@ui-sdk/react`. The full run of this package is of the source as it is here; the full run of `@ui-sdk/react`, which did not change, is older.
- `@ui-sdk/react` fails 11 tests in its run; 8 of them pass for this package. Which of the 8 depend on timing was not measured again: at the run before, `menu.enhancements.spec.ts:196` failed for React every time alone and the others passed alone.
- Every kitchen-sink spec (32 files) and both virtual-list specs run for this package, from fixtures written here from the React ones. Two tests of the navigation-menu kitchen sink are for the web components only and are skipped, as upstream skips them for React. The only spec listed for React alone is `react-transitions` (3 tests of React's `useTransition`).
- A kitchen-sink page is driven by its spec only: each spec opens, uses and closes every variant and checks for errors. What a variant logs, and the variants' behaviour beyond that, was not compared with the React page.
- The number input's scrub-area cursor is rendered where the view puts it; `@ui-sdk/react` renders it into `document.body`. Read from the source, not tested.
- 39 of the 147 test files of `@ui-sdk/react` are not carried: 20 test files, most of which pass in part, and the 19 type tests, of which 17 have a counterpart here. [UPSTREAM.md](https://github.com/danielterwiel/effect-ui-sdk/blob/main/UPSTREAM.md) gives the reason for each.
- The step-by-step comparison uses one small page for each family, and those for forms, containers and scroll arrows; the families' other options are covered by the conformance suite only. The performance cases with interaction cover four components. The laws cover the `container` option, and for tabs, radio group, accordion and checkbox group that a value the application holds is what is shown; the mutation score is measured for the `container` laws over `src/portal.ts` only, and `src/create-parts.ts` has none.
- The tests of the two examples run in jsdom with `Element.prototype.getAnimations` and `scrollIntoView` stubbed.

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
