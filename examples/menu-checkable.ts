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
