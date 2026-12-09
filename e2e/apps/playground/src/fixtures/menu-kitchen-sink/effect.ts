import { UiSchema, type View } from "effect/ui"
import { Html } from "effect/ui/html"
import {
  Menu,
  menuCheckable,
  type MenuData,
  type MenuDataItem,
} from "@danielterwiel/effect-ui-sdk/menu"
import { contents } from "@danielterwiel/effect-ui-sdk/primitive"
import { Schema } from "effect"
import { mountRoot, settled } from "../../effect/mount"
import * as classes from "./classes"
import { kitchenSink, type Env } from "./shell"
import type { Variant } from "./variants"

const MenuWithChecks = Menu.with(menuCheckable)

const Message = UiSchema.TaggedEnum({
  Opened: { open: Schema.Boolean },
})
type Message = typeof Message.Type
type H = Html.H<Message>
type Parts = Parameters<
  NonNullable<Parameters<typeof MenuWithChecks>[1]["view"]>
>[0]

function entries(
  h: H,
  menu: Parts,
  items: MenuData,
  popup: string
): View.Children<Message> {
  return items.map((entry, index) => {
    const item: MenuDataItem =
      typeof entry === "string" ? { value: entry, label: entry } : entry
    switch (item.type) {
      case undefined:
      case "item":
        return menu
          .item(h.div.key(item.value), {
            value: item.value,
            disabled: item.disabled,
            shortcut: item.shortcut,
            closeOnSelect: item.closeOnSelect,
            destructive: item.destructive,
          })
          .class(classes.item)
          .children(item.label)
      case "separator":
        return menu
          .separator(h.div.key(`separator-${index}`))
          .class(classes.separator)
      case "group": {
        const id = `group-${index}`
        return menu
          .group(h.div.key(id), { id })
          .children(
            item.label
              ? menu
                  .groupLabel(h.div, { id, group: id })
                  .class(classes.groupLabel)
                  .children(item.label)
              : null,
            ...entries(h, menu, item.items, popup)
          )
      }
      case "checkbox": {
        const indicator = {
          id: `indicator-${item.value}`,
          item: "checkbox-item" as const,
          itemKey: item.value,
        }
        return menu
          .checkboxItem(h.div.key(item.value), {
            value: item.value,
            disabled: item.disabled,
            checked: item.checked,
            defaultChecked: item.defaultChecked,
            closeOnSelect: item.closeOnSelect,
          })
          .class(classes.item)
          .children(
            menu.present("item-indicator", indicator)
              ? menu
                  .itemIndicator(h.span, indicator)
                  .class(classes.indicator)
                  .children("✓")
              : null,
            item.label
          )
      }
      case "radio-group": {
        const name = item.name
        return menu
          .radioGroup(h.div.key(name), {
            id: name,
            name,
            value: item.value,
            defaultValue: item.defaultValue,
          })
          .children(
            item.label
              ? menu
                  .groupLabel(h.div, { id: name, group: name })
                  .class(classes.groupLabel)
                  .children(item.label)
              : null,
            ...item.items.map((radio) => {
              const indicator = {
                id: `indicator-${name}-${radio.value}`,
                item: "radio-item" as const,
                itemKey: radio.value,
                group: name,
              }
              return menu
                .radioItem(h.div.key(radio.value), {
                  value: radio.value,
                  disabled: radio.disabled,
                  group: name,
                })
                .class(classes.item)
                .children(
                  menu.present("item-indicator", indicator)
                    ? menu
                        .itemIndicator(h.span, indicator)
                        .class(classes.indicator)
                        .children("•")
                    : null,
                  radio.label
                )
            })
          )
      }
      case "submenu":
        return MenuWithChecks(h, {
          key: `submenu-${index}`,
          props: { parent: menu.api },
          view: (sub) =>
            contents(h).children(
              sub
                .trigger(h.div, { disabled: item.disabled })
                .class(classes.item)
                .children(
                  item.label,
                  h.span
                    .attr("aria-hidden", "true")
                    .class(classes.chevron)
                    .children("›")
                ),
              sub.present("content")
                ? sub
                    .content(h.div)
                    .class(popup)
                    .children(...entries(h, sub, item.items, popup))
                : null
            ),
        })
    }
  })
}

function variantMenu(variant: Variant, env: Env) {
  const popup = classes.content(variant.animation)
  return Html.component({
    name: "VariantMenu",
    model: Schema.Boolean,
    message: Message,
  }).make({
    init: () => false,
    update: (_$, message) =>
      Message.match(message, { Opened: ({ open }) => open }),
    view: (h, open) =>
      MenuWithChecks(h, {
        props: {
          ...variant.options,
          ...(env.controller && { controller: env.controller }),
          ...(env.container && { container: env.container }),
          ...(variant.controlled && { open }),
          ...(variant.mode === "data" && { items: variant.items }),
          onOpenChange: (next: boolean, details: { reason: string }) =>
            env.log(`openChange ${next} (${details.reason})`),
          onAction: (value: string) => env.log(`action ${value}`),
        },
        onEmit: (event) =>
          variant.controlled && event._tag === "OpenChange"
            ? Message.Opened({ open: event.args[0] })
            : undefined,
        view: (menu) => {
          const content = menu.present("content")
            ? menu
                .content(h.div, variant.content)
                .class(popup)
                .children(...entries(h, menu, variant.items, popup))
            : null
          return h.div
            .class("flex items-center gap-3")
            .children(
              menu
                .trigger(h.button)
                .class(classes.trigger)
                .children(variant.trigger ?? "Open"),
              content && menu.present("viewport")
                ? menu.viewport(h.div).children(content)
                : content,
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
      }),
  })
}

async function mount(root: HTMLElement) {
  kitchenSink(root, "effect" as never, (slot, variant, env) => {
    mountRoot(variantMenu(variant, env), slot)
  })
  await settled()
}

export { mount }
