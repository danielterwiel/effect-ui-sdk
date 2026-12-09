import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { ToastRegion } from "@danielterwiel/effect-ui-sdk/toast"
import { Schema } from "effect"
import { mountRoot, settled } from "../../effect/mount"
import { classes, createShell, type RegionOptions } from "./shell"

const Message = UiSchema.TaggedEnum({
  Changed: { options: Schema.Any },
})
type Message = typeof Message.Type

async function mount(root: HTMLElement) {
  const shell = createShell(root)
  const Region = Html.component({
    name: "Region",
    model: Schema.Any,
    message: Message,
  }).make({
    init: () => shell.options(),
    update: (_$, message) =>
      Message.match(message, { Changed: ({ options }) => options }),
    view: (h, options: RegionOptions) =>
      ToastRegion(h, {
        props: { ...options, toaster: shell.toast },
        view: (region) =>
          h.div.class("contents").children(
            region.present("region")
              ? region
                  .region(h.section)
                  .class(classes.region)
                  .children(
                    region.list(h.ol).children(
                      ...region.stateOf("region").toasts.map(({ toast }) => {
                        const part = { id: toast.id }
                        const action = {
                          id: `${toast.id}-action`,
                          toast: toast.id,
                        }
                        const href = toast.action?.href
                        const acting = toast.action
                          ? region.stateOf("action", action)
                          : undefined
                        return region
                          .root(h.li.key(toast.id), part)
                          .class(classes.toast)
                          .children(
                            h.div
                              .class(classes.content)
                              .children(
                                toast.title != null
                                  ? region
                                      .title(h.div, part)
                                      .class(classes.title)
                                      .children(String(toast.title))
                                  : null,
                                toast.description != null
                                  ? region
                                      .description(h.div, part)
                                      .class(classes.description)
                                      .children(String(toast.description))
                                  : null
                              ),
                            toast.action
                              ? (href
                                  ? region.action(h.a, action).attr("href", href)
                                  : region
                                      .action(h.button, action)
                                      .attr("type", "button")
                                )
                                  .class(classes.action)
                                  .children(
                                    acting?.pending
                                      ? "…"
                                      : acting?.error
                                        ? "Retry"
                                        : String(toast.action.label)
                                  )
                              : null,
                            toast.cancel
                              ? region
                                  .close(h.button.key("cancel"), {
                                    id: `${toast.id}-cancel`,
                                    toast: toast.id,
                                    action: toast.cancel.onCancel,
                                  })
                                  .attr("type", "button")
                                  .class(classes.close)
                                  .children(String(toast.cancel.label))
                              : null,
                            region
                              .close(h.button.key("close"), {
                                id: `${toast.id}-close`,
                                toast: toast.id,
                              })
                              .attrs({ type: "button", "aria-label": "Close" })
                              .class(classes.close)
                              .children("×")
                          )
                      })
                    )
                  )
              : null
          ),
      }),
  })
  const mounted = mountRoot<RegionOptions, Message>(Region, shell.slot)
  shell.onChange(() =>
    mounted.send(Message.Changed({ options: shell.options() }))
  )
  await settled()
}

export { mount }
