import { Effect, Exit, Schema, Scope } from "effect"
import type { View } from "effect/ui"
import { BrowserHost, Html } from "effect/ui/html"
import { Accordion } from "../src/accordion.ts"
import { Collapsible } from "../src/collapsible.ts"
import { Dialog } from "../src/dialog.ts"
import { Popover } from "../src/popover.ts"
import { Progress } from "../src/progress.ts"
import { Tabs } from "../src/tabs.ts"
import { Toggle, ToggleGroup } from "../src/toggle.ts"
import type { Subjects } from "./kit/types.ts"
import { sections, tabs, toggles } from "./samples.ts"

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

export const subjects: Subjects = Object.fromEntries(
  Object.keys(views).map((name) => [name, async ({ root, callback }) => ({ unmount: await mountView(name, root, callback) })])
)
