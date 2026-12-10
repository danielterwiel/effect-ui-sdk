# Changes to the files this repository was built on

Apache-2.0, section 4b, asks that changed files say so. This file is that statement. The sources and their commits are in [UPSTREAM.md](UPSTREAM.md); the base's own notice is in [NOTICE](NOTICE).

## `src/`, from `@gaganref/ui-sdk-effect` 0.1.0-beta.24-fork.4 `src/`

Every file:

- Code comments were removed, except `/* @__PURE__ */` and lint directives.
- Relative imports carry the `.ts` extension.

By file:

| File | Change |
| --- | --- |
| `create-parts.ts` | Three index reads carry a non-null assertion, for `noUncheckedIndexedAccess`. |
| `overlays.ts` | A toast's cancel button passes `action` only when the toast has an `onCancel`, for `exactOptionalPropertyTypes`. |
| `create-parts.ts` | The `container` option is honoured: a `backdrop`, `content`, `viewport` or `region` part whose component or part props name a container renders inside a hidden element that stays in place, and its mount moves the part into the container and back (see `portal.ts`). The base ignored the option. |
| `create-parts.ts` | A closed select or combobox reads its items ahead again when the author draws its view again, so a label that changed while the list is closed shows. Before, a label was read once. |
| `create-parts.ts` | A part that a draw no longer asks for is released right after that draw, not at the next one: a field whose error is gone gives the browser its message back. |
| `create-parts.ts` | A controlled text field with no default value moves the element's own default with its value, as React does, so a form reset keeps the value. |
| `create-parts.ts`, `combobox.ts`, `autocomplete.ts` | `settlesText`: text typed before hydration opened the list even when the field had lost focus, since Effect UI replays `input` for text the core has settled already. That one replay is skipped. |
| `create-parts.ts` | A component that derives state gets its options applied once more when it is made, as `@ui-sdk/react` does: a checkbox group's value is in the order of `allValues` in server markup and before its checkboxes are there. |
| `menu.ts`, `create-parts.ts` | `ConnectedMenu` has a `contextTrigger` part, as `MenuContextTrigger` takes a `controller` in `@ui-sdk/react`. `createConnected` takes the features its parts come from. |
| `create-parts.ts`, `color-picker.ts` | `numbered`: the inputs of a color picker that have no id each get their own part. Two inputs shared one, and a color typed in the first was not taken. |
| `create-parts.ts` | The hidden `textarea` a select or a combobox puts in a form has its value as its default text too, as in React's markup. |
| `create-parts.ts` | Every component whose core primitive has a value type is generic, as in `@ui-sdk/react`; the base had select, slider and tabs only. |
| `toolbar.ts` | `claimsInPageOrder`: on the server a toolbar item's attributes are made when its element is placed, so the single tab stop goes to the first item in the page. |
| `create-parts.ts` | A moved part is placed by its place holder's own mount (`PlacePart`, `beforeCommit`), before any part binds: a content that was shown before its viewport moved left the top layer and came back under its backdrop (the drawer). |
| `portal.ts` | A `content` part whose place is inside a `viewport` part (a sheet) stays a child of that viewport, which is what moves. |
| `create-parts.ts`, `select.ts`, `combobox.ts` | New option `itemLabels`, set for the select and the combobox: before the author's view runs, the items of a closed list are read ahead from that view (called once more with every part present and parts that only mark the elements), and the labels of the selected values are handed to the core's `learnLabels`, as `@ui-sdk/react` does from its children. The server markup then shows the label; the base showed the raw value until the items mounted. In the page the view is read ahead only while a selected value has no label yet. |
| `portal.ts` | New file, written here: moves a popup part into its container, and relays the events inside it to the element that holds its place, so that Effect UI's handlers of the view still run. |
| `create-parts.ts` | The element that holds the place of a moved part is keyed by its component instance as well as its slot. With the slot alone, the moved parts of two components that are siblings in one element shared a key, and the view failed. |
| `create-parts.ts` | A part without an id or a value is numbered per render pass (`rendering`, `Placed`, `passFor`): the component that is rendering when the part is placed, known by a small token so that the last component that rendered is not kept alive (`leaks.spec.ts`). The base counted per render of the part's own component, so a part placed in the view of a component inside its own became a second part (no id, the closed state) when only the inner component rendered again. |
| `create-parts.ts` | The element that holds the place of a moved part is keyed by its container too: when the `container` of an open popup changes, the popup is drawn again in the new one. Before, its element was moved, which took it out of the top layer, and the page behind it stayed inert. |
| `own-parts.ts` | New file, written here: the rules for the hidden form controls that `@ui-sdk/react` draws itself. |
| `create-parts.ts` and the files of the components with a `name` | `ownParts`: a hidden form control that the view did not place is drawn by the package, so a form submits what it submits with `@ui-sdk/react`. `startsWithValue`: the input of a number input, an OTP input and a date picker keeps its first value as its default, as React's `defaultValue` does, for a form reset. |
| `create-parts.ts`, `field.ts` and the files of the components with a `name` | `joinsField`, `ownsControl`: the component whose element `field.control` decorates takes the field's `name` and `disabled`, and the field does not name the visible input of a component that names its own. Before, a combobox, a number input or a date picker in a named field submitted its text too. |
| `select.ts` | The parts `scroll-up-arrow` and `scroll-down-arrow`, which the base left out. |
| `menu.ts` | A radio group is found again by its `name`, not by its value: with a `name`, a controlled value that changed made another group and no item was checked. |

## `test/base/`, from `@gaganref/ui-sdk-effect` 0.1.0-beta.24-fork.4 `test/`

- Import paths point at this repository's `src/` and `node_modules/`.
- `helpers.ts`: the mount is typed with the scope it needs.
- Seven files moved to `test/` as the ports of the upstream tests of the same name, each with its `@vitest-environment` line and import paths changed: `author-attributes-ssr`, `calendar-ssr`, `close-actions` (which also passes a toast's `action` only when there is one), `color-picker-presets-popover`, `file-input-ssr`, `key-prop-default-key`, `rename-focused-option`.
- `combobox-ssr.test.ts`, `components-ssr.test.ts`: the test "composed items without itemToLabel show the value until the items mount" asserted the base's behaviour, which upstream's conformance suite calls wrong (`select.ssr.spec.ts:100`, `combobox.ssr.spec.ts:54`). Each is now "composed items without itemToLabel show the selected item's label" and expects the label (`Pro`) where it expected the raw value (`pro`).
- `token-input.test.ts`: the test "tokens a token input starts with show only what the render function renders, or their label without it" was marked `it.fails` for a defect of `effect` 4.2.0. It passes on `effect` 4.2.1, so the marker is removed and the test must pass.

## `e2e/`, the conformance suite

| Files | From | Change |
| --- | --- | --- |
| `e2e/tests/specs/`, `e2e/tests/fixtures/`, `e2e/tests/perf/` (without its README), `e2e/tests/fixtures.ts`, `fixture-files.ts`, `css.d.ts` | vercel-labs/ui `tests/` | None: byte-identical, but for the files in the table of changed specs below. |
| `e2e/apps/playground/index.html`, `src/index.css`, `src/fixtures/**/react*.tsx` and the shared `classes`, `shell`, `variants`, `styles`, `shared`, `data` files | vercel-labs/ui `apps/playground/` | None: byte-identical. |
| `e2e/apps/playground/src/index.ts` | vercel-labs/ui `apps/playground/src/index.ts` | The list of frameworks is `react` and `effect`. |
| `e2e/apps/playground/src/main.ts`, `ssr-plugin.ts`, `src/effect/mount.ts`, `src/ssr/effect.ts`, `src/ssr/effect-hydrate.ts` | `@gaganref/ui-sdk-effect` `e2e/playground/` | `main.ts` loads core's modules from this repository's `node_modules`. |
| `e2e/apps/playground/src/fixtures/**/effect*.ts` | `@gaganref/ui-sdk-effect` `e2e/playground/src/fixtures/` | Imports of `@gaganref/ui-sdk-effect` became `@danielterwiel/effect-ui-sdk`. Later changes are listed below by file. |
| `e2e/tests/playwright.config.ts`, `e2e/apps/playground/vite.config.ts` | written here | Projects for both adapters from one build: `effect`, `effect-data`, `effect-ssr`, `effect-portal`, `effect-sheet` and the same five for `react`. |

Later changes to the Effect fixtures and the playground, by file:

| File | Change |
| --- | --- |
| `e2e/apps/playground/src/effect/mount.ts` | `mountRoot` returns the mounted root, for a page that sends it messages, and `settled` waits for the mounts. |
| `e2e/apps/playground/src/fixtures/cached-page/effect.ts` | Rewritten: the base called `h.keepAlive`, which `effect` 4.2.1 does not have. The two pages are bound children (`Component.child`), and the profile page keeps the popup's open state and the field's text in its Model. |
| `e2e/apps/playground/src/fixtures/{accordion,autocomplete,avatar,carousel,collapsible,combobox,command,dialog,drawer,file-input,form,forms,hover-card,listbox,menu,menubar,navigation-menu,number-input,otp-input,pagination,password-input,popover,progress,resizable,scroll-area,select,slider,timeline,toast,toggle,tooltip,waterfall}-kitchen-sink/effect.ts` | New files, written here from the React fixture of the same folder. |
| `e2e/apps/playground/src/fixtures/menu/effect.ts`, `menu/effect-data.ts` | The menu fixture also renders as a data menu (`items`), with the radio groups named as `menu/data.ts` names them; `effect-data.ts` is new and mounts it so. `@ui-sdk/react` renders the content of a data menu by itself; here the view composes it. |
| `e2e/apps/playground/src/fixtures/agent-reach/effect.ts`, `dialog-nested-sheet/effect.ts`, `combobox-virtual/effect.ts`, `command-virtual/effect.ts` | New files, written here from the React fixture of the same folder. |
| `e2e/apps/playground/src/fixtures/dialog/effect.ts` | The dialog and the alert dialog no longer wrap their parts in an element with `display: contents`: the dialog's view returns the alert dialog, whose view returns the fixture's element, so every part is a child of that element, as in the React fixture. With the wrapper, the button that `dialog.enhancements.spec.ts:112` adds to the trigger's parent landed right after the trigger, and the core rightly gave it focus. |
| `e2e/apps/playground/src/fixtures/cached-page/effect.ts` | The profile page's Model also says whether the page is in the view (set by a mount on its element, cleared when it leaves), and the popover is open only then. A popover that mounts already open is open from the start and takes no focus; opened one render after its page is back, it opens as any other and focus moves in, which is what the three popover tests of `cached-page.spec.ts` ask. |
| `e2e/apps/playground/src/fixtures/slider/effect.ts` | The sliders take `thumbAlignment` from the URL (`?edge`), as the React fixture does. The base's fixture left the option out, so the six edge-alignment tests ran without it. |
| `e2e/tsconfig.json` | New file: typechecks the Effect fixtures. |
| `e2e/apps/playground/src/effect/listen.ts` | New file: a mount that adds a native listener to its element (`invalid`, which does not bubble, is outside Effect UI's events). |

Changes to upstream's conformance specs (every other spec file is byte-identical to upstream's):

| File | Change |
| --- | --- |
| `e2e/tests/specs/{accordion,autocomplete,avatar,carousel,collapsible,combobox,command,dialog,drawer,file-input,form,forms,hover-card,listbox,menu,menubar,navigation-menu,number-input,otp-input,pagination,password-input,popover,progress,resizable,scroll-area,select,slider,timeline,toast,toggle,tooltip,waterfall}.kitchen-sink.spec.ts` | The list of adapters the test runs for (`["react", "vue", "web"]`) also names `"effect"`. Upstream skips every other adapter there; these pages have an Effect fixture. |
| `e2e/tests/specs/menu.cases.spec.ts` | The "controlled menus" tests run for the adapters named in a list (`["react", "vue", "svelte"]`); the list also names `"effect"`, whose fixture has the controlled menu and `__closeControlled`. |
| `e2e/tests/playwright.config.ts` | Written here. It runs the suite for the Effect and the React adapter only, and runs the kitchen-sink specs above for the Effect adapter. |
| `e2e/tests/perf/budgets.ts` | The table of elements per row of `rows.mount` (`react: 8, vue: 8, web: 17, svelte: 8, solid: 8`) also has `effect: 8`, React's number. Without an entry `rows.counts.spec.ts:13` compares the Effect adapter's count with `NaN` and cannot pass. |

Other files written here: `scripts/readme-example.test.ts` and `scripts/readme-example/` (the test that compiles and runs the README's example against the built package), `examples/collapsible.ts`, `laws/container.oracle.test.ts`, `oracle/`, `demo/` and `bench/` (the comparison against the React original), `test/container.test.ts`, `test/nested-parts.test.ts`, `test/item-labels.test.ts`, `test/item-labels-ssr.test.ts`.

## `compat/`, written here for the upstream tests

Upstream's test files for `@ui-sdk/react` (`upstream/*.test.tsx`) run unchanged: `test/<name>.test.tsx` is the same file. Their imports resolve, for those files only (`compat/plugin.ts`), to `compat/`:

| Import | What it gets |
| --- | --- |
| `react`, `react/jsx-runtime` | Elements, the state, ref, memo and effect hooks and `act`, without React. `StrictMode` draws its children once. |
| `react-dom/client`, `react-dom/server` | `createRoot`, `hydrateRoot` and `renderToString` over Effect UI's `BrowserHost`, `HtmlHydrate` and `HtmlServer`. Server markup is respelled as React writes it: `hidden=""` for `hidden`, `autoComplete` for `autocomplete`, and without hydration comments where there is no DOM. |
| `../src/<name>` | This package's `src/<name>.ts`, with the component names of `@ui-sdk/react` (`DialogTrigger`) drawn as parts of this package's component (`dialog.trigger(h.button)`). `compat/families.ts` adds what `@ui-sdk/react` composes by itself and a view composes here: the sheet's viewport, default content of a rating, a tree item and a date picker, the input of an OTP input or a slider thumb inside a field, a field joined by its control, the content of a data list. |

Nothing in `src/` imports `compat/`, and it is not published.
