import { Effect, Exit, Schema, Scope } from "effect"
import { UiSchema, type View } from "effect/ui"
import { BrowserHost, Html } from "effect/ui/html"
import { AlertDialog } from "../src/alert-dialog.ts"
import { Combobox } from "../src/combobox.ts"
import { Dialog } from "../src/dialog.ts"
import { Drawer } from "../src/drawer.ts"
import { Menu } from "../src/menu.ts"
import { Popover } from "../src/popover.ts"
import { Select } from "../src/select.ts"
import { Tooltip } from "../src/tooltip.ts"
import { makeContainers, moving, type Place } from "./containers.ts"
import type { Subject, Subjects } from "./kit/types.ts"
import { plans } from "./samples.ts"

type OnOpenChange = (open: boolean, details: { readonly reason: string }) => void
type H = Html.H<never>

const views: Record<
  (typeof moving)[number],
  (h: H, container: HTMLElement | undefined, onOpenChange: OnOpenChange) => View.Content<never, any>
> = {
  dialog: (h, container, onOpenChange) =>
    Dialog(h, {
      props: { container: container ?? null, onOpenChange },
      view: (dialog) =>
        h.div.children(
          dialog.trigger(h.button).attr("data-testid", "trigger").children("Open"),
          dialog.present("backdrop") ? dialog.backdrop(h.div) : null,
          dialog.present("content")
            ? dialog
                .content(h.div)
                .children(
                  dialog.title(h.h2).children("Title"),
                  h.input.attrs({ "data-testid": "name", "aria-label": "Name" }),
                  dialog.close(h.button).attr("data-testid", "close").children("Close")
                )
            : null
        )
    }),
  alertDialog: (h, container, onOpenChange) =>
    AlertDialog(h, {
      props: { container: container ?? null, onOpenChange },
      view: (dialog) =>
        h.div.children(
          dialog.trigger(h.button).attr("data-testid", "trigger").children("Open"),
          dialog.present("backdrop") ? dialog.backdrop(h.div) : null,
          dialog.present("content")
            ? dialog
                .content(h.div)
                .children(dialog.title(h.h2).children("Title"), dialog.close(h.button).attr("data-testid", "close").children("Close"))
            : null
        )
    }),
  popover: (h, container, onOpenChange) =>
    Popover(h, {
      props: { container: container ?? null, onOpenChange },
      view: (popover) =>
        h.div.children(
          popover.trigger(h.button).attr("data-testid", "trigger").children("Open"),
          popover.present("content")
            ? popover
                .content(h.div)
                .children(
                  h.input.attrs({ "data-testid": "name", "aria-label": "Name" }),
                  popover.close(h.button).attr("data-testid", "close").children("Close")
                )
            : null
        )
    }),
  menu: (h, container, onOpenChange) =>
    Menu(h, {
      props: { container: container ?? null, onOpenChange },
      view: (menu) =>
        h.div.children(
          menu.trigger(h.button).attr("data-testid", "trigger").children("Open"),
          menu.present("content")
            ? menu
                .content(h.div)
                .children(
                  menu.item(h.div.key("new"), { value: "new" }).children("New"),
                  menu.item(h.div.key("save"), { value: "save" }).children("Save")
                )
            : null
        )
    }),
  select: (h, container, onOpenChange) =>
    Select(h, {
      props: { container: container ?? null, defaultValue: "pro", onOpenChange },
      view: (select) =>
        h.div.children(
          select
            .trigger(h.button)
            .attrs({ "aria-label": "Plan", "data-testid": "trigger" })
            .children(select.value(h.span).children(select.stateOf("value").label)),
          select.present("content")
            ? select
                .content(h.div)
                .children(...plans.map(({ value, label, disabled }) => select.item(h.div.key(value), { value, disabled }).children(label)))
            : null
        )
    }),
  combobox: (h, container, onOpenChange) =>
    Combobox(h, {
      props: { container: container ?? null, onOpenChange },
      view: (combobox) =>
        h.div.children(
          combobox.input(h.input).attrs({ "aria-label": "Plan", "data-testid": "trigger" }),
          combobox.present("content")
            ? combobox
                .content(h.div)
                .children(
                  combobox
                    .list(h.div)
                    .children(
                      ...plans
                        .filter((item) => combobox.present("item", item))
                        .map((item) => combobox.item(h.div.key(item.value), item).children(item.label))
                    )
                )
            : null
        )
    }),
  tooltip: (h, container, onOpenChange) =>
    Tooltip(h, {
      props: { container: container ?? null, onOpenChange },
      view: (tooltip) =>
        h.div.children(
          tooltip.trigger(h.button).attr("data-testid", "trigger").children("Open"),
          tooltip.present("content") ? tooltip.content(h.div).children("Text") : null
        )
    }),
  drawer: (h, container, onOpenChange) =>
    Drawer(h, {
      props: { container: container ?? null, onOpenChange },
      view: (drawer) =>
        h.div.children(
          drawer.trigger(h.button).attr("data-testid", "trigger").children("Open"),
          drawer.present("backdrop") ? drawer.backdrop(h.div) : null,
          drawer.present("viewport")
            ? drawer
                .viewport(h.div)
                .children(
                  drawer
                    .content(h.div)
                    .children(
                      drawer.title(h.h2).children("Title"),
                      h.input.attrs({ "data-testid": "name", "aria-label": "Name" }),
                      drawer.close(h.button).attr("data-testid", "close").children("Close")
                    )
                )
            : null
        )
    })
}

const Message = UiSchema.TaggedEnum({ Moved: { place: Schema.Literals(["one", "two", "none"]) } })

const subject =
  (name: (typeof moving)[number]): Subject =>
  async ({ root, callback }) => {
    const containers = makeContainers()
    const opened = callback("onOpenChange")
    const onOpenChange: OnOpenChange = (open, details) => opened(open, details.reason)
    const App = Html.component({
      name: `Container-${name}`,
      model: Schema.Struct({ place: Schema.Literals(["one", "two", "none"]) }),
      message: Message
    }).make({
      init: () => ({ place: "one" as const }),
      update: (_$, message) => ({ place: message.place }),
      view: (h, model) => views[name](h as never, containers.of(model.place), onOpenChange) as never
    })
    const scope = Effect.runSync(Scope.make())
    const mounted = await Effect.runPromise(BrowserHost.mountEffect(App, {}, root, { head: false }).pipe(Scope.provide(scope)))
    return {
      commands: containers.commands((place: Place) => {
        mounted.send(Message.Moved({ place }))
      }),
      unmount: async () => {
        await Effect.runPromise(Scope.close(scope, Exit.void))
        containers.remove()
      }
    }
  }

export const containerSubjects: Subjects = Object.fromEntries(moving.map((name) => [`container:${name}`, subject(name)]))
