import { UiSchema, type View } from "effect/ui"
import { Html } from "effect/ui/html"
import { Popover } from "@danielterwiel/effect-ui-sdk/popover"
import { contents } from "@danielterwiel/effect-ui-sdk/primitive"
import { Schema } from "effect"
import { mountRoot, settled } from "../../effect/mount"
import * as classes from "./classes"
import { kitchenSink, type Env } from "./shell"
import type { Variant } from "./variants"

const Message = UiSchema.TaggedEnum({
  Opened: { open: Schema.Boolean },
})
type Message = typeof Message.Type
type H = Html.H<Message>

function body(h: H, variant: Variant): View.Children<Message> {
  if (variant.body === "text") {
    return []
  }
  if (variant.body === "long") {
    return Array.from({ length: 30 }, (_, index) =>
      h.p.key(String(index)).children(`Line ${index + 1}`)
    )
  }
  if (variant.body === "nested") {
    const more = { sideOffset: 8 }
    return [
      Popover(h, {
        key: "nested",
        view: (nested) =>
          contents(h).children(
            nested.trigger(h.button).class(classes.trigger).children("More"),
            nested.present("content", more)
              ? nested
                  .content(h.div, more)
                  .class(classes.content())
                  .children(
                    nested.arrow(h.div).class(classes.arrow),
                    nested
                      .title(h.h2)
                      .class(classes.title)
                      .children("More options"),
                    nested
                      .close(h.button)
                      .class(classes.button)
                      .children("Done")
                  )
              : null
          ),
      }),
    ]
  }
  return [
    h.label
      .key("name")
      .class("mb-3 flex flex-col gap-1")
      .children("Name", h.input.class(classes.input).attr("value", "Ada")),
  ]
}

function variantPopover(variant: Variant, env: Env) {
  return Html.component({
    name: "VariantPopover",
    model: Schema.Boolean,
    message: Message,
  }).make({
    init: () => false,
    update: (_, message) => message.open,
    view: (h, open) => {
      const content = {
        sideOffset: 8,
        ...variant.content,
        ...(env.anchor && { anchor: env.anchor }),
      }
      return h.div.class("flex items-center gap-3").children(
        Popover(h, {
          props: {
            ...variant.options,
            ...(env.controller && { controller: env.controller }),
            ...(env.container && { container: env.container }),
            ...(variant.controlled && { open }),
            onOpenChange: (next, details) =>
              env.log(`openChange ${next} (${details.reason})`),
          },
          onEmit: (event) =>
            variant.controlled && event._tag === "OpenChange"
              ? Message.Opened({ open: event.args[0] })
              : undefined,
          view: (popover) =>
            contents(h).children(
              popover
                .trigger(h.button)
                .class(classes.trigger)
                .children(variant.trigger ?? "Open"),
              popover.present("content", content)
                ? popover
                    .content(h.div, content)
                    .class(classes.content(variant.animation))
                    .children(
                      variant.arrow !== false
                        ? popover.arrow(h.div).class(classes.arrow)
                        : null,
                      variant.titled !== false
                        ? popover
                            .title(h.h2)
                            .class(classes.title)
                            .children(variant.title)
                        : null,
                      popover
                        .description(h.p)
                        .class(classes.description)
                        .children(variant.note ?? "A popover."),
                      ...body(h, variant),
                      h.div
                        .class("flex gap-2")
                        .children(
                          h.button
                            .class(classes.button)
                            .attr("data-save", "")
                            .on("click", () => {
                              env.log("save")
                              return undefined
                            })
                            .children("Save"),
                          popover
                            .close(h.button)
                            .class(classes.button)
                            .children("Close")
                        )
                    )
                : null
            ),
        }),
        variant.controlled
          ? h.label
              .class("flex items-center gap-1.5 text-xs text-neutral-600")
              .children(
                h.input
                  .attr("type", "checkbox")
                  .prop("checked", open)
                  .on("change", ({ checked }) =>
                    Message.Opened({ open: checked })
                  ),
                "open"
              )
          : null
      )
    },
  })
}

async function mount(root: HTMLElement) {
  kitchenSink(root, "effect" as never, (slot, variant, env) => {
    mountRoot(variantPopover(variant, env), slot)
  })
  await settled()
}

export { mount }
