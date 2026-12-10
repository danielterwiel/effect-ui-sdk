import { Effect, Exit, Schema, Scope } from "effect"
import type { View } from "effect/ui"
import { BrowserHost, Html } from "effect/ui/html"
import { Accordion } from "../src/accordion.ts"
import { AlertDialog } from "../src/alert-dialog.ts"
import { Avatar } from "../src/avatar.ts"
import { Checkbox, CheckboxGroup } from "../src/checkbox.ts"
import { Collapsible } from "../src/collapsible.ts"
import { Combobox, formInputs as comboboxInputs } from "../src/combobox.ts"
import { Dialog } from "../src/dialog.ts"
import { Drawer } from "../src/drawer.ts"
import { Menu, menuContextTrigger } from "../src/menu.ts"
import { Popover } from "../src/popover.ts"
import { contents } from "../src/primitive.ts"
import { Progress } from "../src/progress.ts"
import { RadioGroup } from "../src/radio.ts"
import { ScrollArea } from "../src/scroll-area.ts"
import { formInputs as selectInputs, Select } from "../src/select.ts"
import { Switch } from "../src/switch.ts"
import { Tabs } from "../src/tabs.ts"
import { Toggle, ToggleGroup } from "../src/toggle.ts"
import { Tooltip } from "../src/tooltip.ts"
import { containerSubjects } from "./containers.port.ts"
import { formSubjects } from "./forms.port.ts"
import { scrollArrows } from "./scroll-arrows.port.ts"
import type { Subjects } from "./kit/types.ts"
import { plans, sections, tabs, toggles } from "./samples.ts"

type Callback = (name: string) => (...args: ReadonlyArray<unknown>) => void
type H = Html.H<never>

export const views: Record<string, (h: H, callback: Callback) => View.Content<never, any>> = {
  collapsible: (h, callback) => {
    const onOpenChange = callback("onOpenChange")
    return Collapsible(h, {
      props: { onOpenChange: (open, details) => onOpenChange(open, details.reason) },
      view: (parts) =>
        parts
          .root(h.div)
          .children(
            parts.trigger(h.button).attr("data-testid", "trigger").children("Details"),
            parts.present("panel") ? parts.panel(h.div).attr("data-testid", "panel").children("More text") : null
          )
    })
  },
  dialog: (h, callback) => {
    const onOpenChange = callback("onOpenChange")
    return Dialog(h, {
      props: { onOpenChange: (open, details) => onOpenChange(open, details.reason) },
      view: (dialog) =>
        h.div.children(
          dialog.trigger(h.button).attr("data-testid", "dialog-trigger").children("Settings"),
          dialog.present("backdrop") ? dialog.backdrop(h.div).attr("data-testid", "dialog-backdrop") : null,
          dialog.present("content")
            ? dialog
                .content(h.div)
                .attr("data-testid", "dialog-content")
                .children(
                  dialog.title(h.h2).children("Settings"),
                  dialog.description(h.p).children("Change how it works."),
                  h.input.attrs({ "data-testid": "dialog-name", "aria-label": "Name" }),
                  dialog.close(h.button).attr("data-testid", "dialog-close").children("Close")
                )
            : null
        )
    })
  },
  popover: (h, callback) => {
    const onOpenChange = callback("onOpenChange")
    return Popover(h, {
      props: { onOpenChange: (open, details) => onOpenChange(open, details.reason) },
      view: (popover) =>
        h.div.children(
          popover.trigger(h.button).attr("data-testid", "popover-trigger").children("Share"),
          popover.present("content")
            ? popover
                .content(h.div)
                .attr("data-testid", "popover-content")
                .children(
                  popover.title(h.h2).children("Share"),
                  popover.description(h.p).children("Anyone with the link can read."),
                  h.input.attrs({ "data-testid": "popover-name", "aria-label": "Link" }),
                  popover.close(h.button).attr("data-testid", "popover-close").children("Done")
                )
            : null
        )
    })
  },
  tabs: (h, callback) => {
    const onValueChange = callback("onValueChange")
    return Tabs(h, {
      props: { defaultValue: "one", onValueChange: (value, details) => onValueChange(value, details.reason) },
      view: (parts) =>
        parts.root(h.div).children(
          parts
            .list(h.div)
            .attr("aria-label", "Sections")
            .children(
              ...tabs.map((tab) =>
                parts
                  .tab(h.button.key(tab.value), { value: tab.value, disabled: tab.disabled })
                  .attr("data-testid", `tab-${tab.value}`)
                  .children(tab.label)
              )
            ),
          ...tabs
            .filter((tab) => parts.present("panel", { value: tab.value }))
            .map((tab) => parts.panel(h.div.key(tab.value), { value: tab.value }).children(tab.content))
        )
    })
  },
  accordion: (h, callback) => {
    const onValueChange = callback("onValueChange")
    return Accordion(h, {
      props: { onValueChange: (value, details) => onValueChange(value, details.reason) },
      view: (parts) =>
        parts.root(h.div).children(
          ...sections.map((section) => {
            const value = { value: section.value }
            return parts
              .item(h.div.key(section.value), { value: section.value, disabled: section.disabled })
              .children(
                parts
                  .header(h.h3, value)
                  .children(parts.trigger(h.button, value).attr("data-testid", `section-${section.value}`).children(section.label)),
                parts.present("panel", value) ? parts.panel(h.div, value).children(section.content) : null
              )
          })
        )
    })
  },
  progress: (h) =>
    Progress(h, {
      props: { value: 40 },
      view: (progress) =>
        progress
          .root(h.div)
          .children(
            progress.label(h.span).children("Upload"),
            progress.value(h.span).children(progress.stateOf("value").text),
            progress.track(h.div).children(progress.indicator(h.div))
          )
    }),
  toggles: (h, callback) => {
    const onValueChange = callback("onValueChange")
    return ToggleGroup(h, {
      props: { onValueChange: (value, details) => onValueChange(value, details.reason) },
      view: (group) =>
        group
          .group(h.div)
          .attr("aria-label", "Format")
          .children(
            ...toggles.map((toggle) =>
              Toggle(h, {
                key: toggle.value,
                props: { group: () => group.api, value: toggle.value, disabled: toggle.disabled },
                view: (parts) => parts.root(h.button).attr("data-testid", `toggle-${toggle.value}`).children(toggle.label)
              })
            )
          )
    })
  },
  alertDialog: (h, callback) => {
    const onOpenChange = callback("onOpenChange")
    return AlertDialog(h, {
      props: { onOpenChange: (open, details) => onOpenChange(open, details.reason) },
      view: (alert) =>
        h.div.children(
          alert.trigger(h.button).attr("data-testid", "alert-trigger").children("Delete"),
          alert.present("content")
            ? alert
                .content(h.div)
                .attr("data-testid", "alert-content")
                .children(
                  alert.title(h.h2).children("Delete it?"),
                  alert.description(h.p).children("It does not come back."),
                  alert.close(h.button).attr("data-testid", "alert-cancel").children("Keep"),
                  alert.close(h.button).attr("data-testid", "alert-action").children("Delete")
                )
            : null
        )
    })
  },
  avatar: (h) =>
    Avatar(h, {
      props: {},
      view: (avatar) =>
        avatar
          .root(h.span)
          .children(
            avatar.present("image") ? avatar.image(h.img.attrs({ src: "data:image/png;base64,broken", alt: "Ada" })) : null,
            avatar.present("fallback") ? avatar.fallback(h.span).children("AL") : null
          )
    }),
  checkboxes: (h, callback) => {
    const onValueChange = callback("onValueChange")
    return CheckboxGroup(h, {
      props: { name: "plans", defaultValue: ["pro"], onValueChange: (value, details) => onValueChange(value, details.reason) },
      view: (group) =>
        h.div.children(
          group
            .group(h.div)
            .attr("aria-label", "Plans")
            .children(
              ...plans.map((plan) =>
                Checkbox(h, {
                  key: plan.value,
                  props: { group: () => group.api, value: plan.value, disabled: plan.disabled },
                  view: (box) =>
                    contents(h).children(
                      box
                        .root(h.button)
                        .attrs({ "aria-label": plan.label, "data-testid": `check-${plan.value}` })
                        .children(box.present("indicator") ? box.indicator(h.span).children("x") : null),
                      box.input(h.input)
                    )
                })
              )
            ),
          group.groupInput(h.input)
        )
    })
  },
  combobox: (h, callback) => {
    const onValueChange = callback("onValueChange")
    const onOpenChange = callback("onOpenChange")
    const onQueryChange = callback("onQueryChange")
    return Combobox(h, {
      props: {
        onValueChange: (value, details) => onValueChange(value, details.reason),
        onOpenChange: (open, details) => onOpenChange(open, details.reason),
        onQueryChange: (query, details) => onQueryChange(query, details.reason)
      },
      view: (combobox) =>
        h.div.children(
          combobox.input(h.input).attrs({ "aria-label": "Plan", "data-testid": "combo-input" }),
          combobox.present("content")
            ? combobox
                .content(h.div)
                .attr("data-testid", "combo-content")
                .children(
                  combobox
                    .list(h.div)
                    .children(
                      ...plans
                        .filter((plan) => combobox.present("item", plan))
                        .map((plan) => combobox.item(h.div.key(plan.value), plan).attr("data-testid", `combo-${plan.value}`).children(plan.label))
                    )
                )
            : null,
          ...comboboxInputs(h, combobox)
        )
    })
  },
  contextMenu: (h, callback) => {
    const onOpenChange = callback("onOpenChange")
    const onAction = callback("onAction")
    return Menu.with(menuContextTrigger)(h, {
      props: { onOpenChange: (open, details) => onOpenChange(open, details.reason), onAction: (value) => onAction(value) },
      view: (menu) =>
        h.div.children(
          menu.contextTrigger(h.div).attrs({ "data-testid": "context-area", tabindex: "0" }).children("Files"),
          menu.present("content")
            ? menu
                .content(h.div)
                .attr("data-testid", "context-content")
                .children(
                  menu.item(h.div.key("rename"), { value: "rename" }).children("Rename"),
                  menu.item(h.div.key("remove"), { value: "remove" }).children("Remove")
                )
            : null
        )
    })
  },
  drawer: (h, callback) => {
    const onOpenChange = callback("onOpenChange")
    return Drawer(h, {
      props: { onOpenChange: (open, details) => onOpenChange(open, details.reason) },
      view: (drawer) =>
        h.div.children(
          drawer.trigger(h.button).attr("data-testid", "drawer-trigger").children("Filters"),
          drawer.present("viewport")
            ? drawer.viewport(h.div).children(
                drawer
                  .content(h.div)
                  .attr("data-testid", "drawer-content")
                  .children(
                    drawer.title(h.h2).children("Filters"),
                    h.input.attrs({ "data-testid": "drawer-name", "aria-label": "Name" }),
                    drawer.close(h.button).attr("data-testid", "drawer-close").children("Close")
                  )
              )
            : null
        )
    })
  },
  menu: (h, callback) => {
    const onOpenChange = callback("onOpenChange")
    const onAction = callback("onAction")
    return Menu(h, {
      props: { onOpenChange: (open, details) => onOpenChange(open, details.reason), onAction: (value) => onAction(value) },
      view: (menu) =>
        h.div.children(
          menu.trigger(h.button).attr("data-testid", "menu-trigger").children("File"),
          menu.present("content")
            ? menu
                .content(h.div)
                .attr("data-testid", "menu-content")
                .children(
                  menu.item(h.div.key("new"), { value: "new" }).attr("data-testid", "menu-new").children("New"),
                  menu.item(h.div.key("open"), { value: "open", disabled: true }).attr("data-testid", "menu-open").children("Open"),
                  menu.separator(h.div),
                  menu.item(h.div.key("save"), { value: "save" }).attr("data-testid", "menu-save").children("Save")
                )
            : null
        )
    })
  },
  radios: (h, callback) => {
    const onValueChange = callback("onValueChange")
    return RadioGroup(h, {
      props: { name: "plan", onValueChange: (value, details) => onValueChange(value, details.reason) },
      view: (group) =>
        group
          .group(h.div)
          .attr("aria-label", "Plan")
          .children(
            ...plans.flatMap(({ value, label, disabled }) => [
              group
                .root(h.button.key(value), { value, disabled })
                .attrs({ "aria-label": label, "data-testid": `radio-${value}` })
                .children(group.present("indicator", { value }) ? group.indicator(h.span, { value }).children("o") : null),
              group.input(h.input.key(`${value}-input`), { value, disabled })
            ])
          )
    })
  },
  scrollArea: (h) =>
    ScrollArea(h, {
      props: {},
      view: (area) =>
        area
          .root(h.div)
          .style({ width: "120px", height: "80px" })
          .children(
            area
              .viewport(h.div)
              .attr("data-testid", "scroll-viewport")
              .style({ width: "120px", height: "80px" })
              .children(area.content(h.div).children(h.div.style({ height: "400px" }).children("Long text"))),
            area.present("scrollbar") ? area.scrollbar(h.div).children(area.thumb(h.div)) : null
          )
    }),
  select: (h, callback) => {
    const onValueChange = callback("onValueChange")
    const onOpenChange = callback("onOpenChange")
    return Select(h, {
      props: {
        defaultValue: "pro",
        name: "plan",
        onValueChange: (value, details) => onValueChange(value, details.reason),
        onOpenChange: (open, details) => onOpenChange(open, details.reason)
      },
      view: (select) =>
        h.div.children(
          select
            .trigger(h.button)
            .attrs({ "aria-label": "Plan", "data-testid": "select-trigger" })
            .children(select.value(h.span).children(select.stateOf("value").label)),
          select.present("content")
            ? select
                .content(h.div)
                .attr("data-testid", "select-content")
                .children(
                  ...plans.map(({ value, label, disabled }) =>
                    select.item(h.div.key(value), { value, disabled }).attr("data-testid", `select-${value}`).children(label)
                  )
                )
            : null,
          ...selectInputs(h, select)
        )
    })
  },
  switch: (h, callback) => {
    const onCheckedChange = callback("onCheckedChange")
    return Switch(h, {
      props: { name: "sound", onCheckedChange: (checked, details) => onCheckedChange(checked, details.reason) },
      view: (parts) =>
        h.div.children(
          parts.root(h.button).attrs({ "aria-label": "Sound", "data-testid": "switch" }).children(parts.thumb(h.span)),
          parts.input(h.input)
        )
    })
  },
  tooltip: (h, callback) => {
    const onOpenChange = callback("onOpenChange")
    return Tooltip(h, {
      props: { onOpenChange: (open, details) => onOpenChange(open, details.reason) },
      view: (tooltip) =>
        h.div.children(
          tooltip.trigger(h.button).attr("data-testid", "tooltip-trigger").children("Save"),
          tooltip.present("content") ? tooltip.content(h.div).attr("data-testid", "tooltip-content").children("Saves the file") : null
        )
    })
  }
}

export const mountView = async (name: string, root: HTMLElement, callback: Callback): Promise<() => Promise<void>> => {
  const view = views[name]
  if (view === undefined) {
    throw new Error(`no view named ${name}`)
  }
  const Subject = Html.component({ name: `Subject-${name}`, model: Schema.Null, message: Schema.Never }).make({
    init: () => null,
    update: ($) => $.model,
    view: (h) => view(h, callback) as never
  })
  const scope = Effect.runSync(Scope.make())
  await Effect.runPromise(BrowserHost.mountEffect(Subject, {}, root, { head: false }).pipe(Scope.provide(scope)))
  return () => Effect.runPromise(Scope.close(scope, Exit.void))
}

export const subjects: Subjects = {
  ...containerSubjects,
  ...formSubjects,
  selectScrollArrows: scrollArrows,
  ...Object.fromEntries(
    Object.keys(views).map((name) => [name, async ({ root, callback }) => ({ unmount: await mountView(name, root, callback) })])
  )
}
