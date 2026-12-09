import { UiSchema, type View } from "effect/ui"
import { Html } from "effect/ui/html"
import { Field } from "@danielterwiel/effect-ui-sdk/field"
import {
  createListboxController,
  formInputs,
  Listbox,
  type ListData,
} from "@danielterwiel/effect-ui-sdk/listbox"
import { Schema } from "effect"
import { mountRoot, settled } from "../../effect/mount"
import * as classes from "./classes"
import { kitchenSink, type Env } from "./shell"
import {
  describe,
  groups,
  toppings,
  variantData,
  type Variant,
} from "./variants"

const Message = UiSchema.TaggedEnum({
  Valued: { value: Schema.Unknown },
})
type Message = typeof Message.Type
type H = Html.H<Message>
type Parts = Parameters<NonNullable<Parameters<typeof Listbox>[1]["view"]>>[0]
type FieldParts = Parameters<
  NonNullable<Parameters<typeof Field>[1]["view"]>
>[0]
type Entry = { value: unknown; label: string; disabled?: boolean }

function leaf(h: H) {
  return h.svg
    .attrs({
      "aria-hidden": "true",
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      "stroke-width": "2",
    })
    .class("size-3.5")
    .children(h.path.attr("d", "M5 19c8 0 14-6 14-14C11 5 5 11 5 19Zm0 0 7-7"))
}

function item(
  h: H,
  listbox: Parts,
  { value, label, disabled }: Entry,
  options: { group?: string; link?: boolean } = {}
) {
  const key = listbox.api.internal.keyOf(value as never)
  const indicator = { item: key, id: `${key}-indicator` }
  const props = {
    value,
    disabled,
    ...(options.group && { group: options.group }),
  } as never
  const children: Array<View.Input<Message, any>> = [
    listbox
      .itemIcon(h.span, { item: key, id: `${key}-icon` })
      .class(classes.icon)
      .children(leaf(h)),
    label,
    listbox.present("item-indicator", indicator)
      ? listbox
          .itemIndicator(h.span.key("indicator"), indicator)
          .class(classes.indicator)
          .children("✓")
      : null,
  ]
  return options.link
    ? listbox
        .item(h.a.key(label), props)
        .attr("href", `#${value}`)
        .class(classes.item)
        .children(...children)
    : listbox
        .item(h.div.key(label), props)
        .class(classes.item)
        .children(...children)
}

function group(
  h: H,
  listbox: Parts,
  label: string,
  children: (id: string) => Array<View.Input<Message, any>>
) {
  const id = `group-${label}`
  return listbox
    .group(h.div.key(id), { id })
    .class(classes.group)
    .children(
      listbox
        .groupLabel(h.div, { id, group: id })
        .class(classes.groupLabel)
        .children(label),
      ...children(id)
    )
}

function items(
  h: H,
  listbox: Parts,
  variant: Variant
): Array<View.Input<Message, any>> {
  if (variant.items !== "grouped") {
    return toppings.map((entry) =>
      item(h, listbox, entry, { link: variant.links })
    )
  }
  return groups.flatMap((entry, index) => [
    index > 0
      ? listbox
          .separator(h.div.key(`separator-${index}`))
          .class(classes.separator)
      : null,
    group(h, listbox, entry.label, (id) =>
      entry.items.map((inner) => item(h, listbox, inner, { group: id }))
    ),
  ])
}

function dataItems(
  h: H,
  listbox: Parts,
  list: ListData<any>,
  inGroup?: string
): Array<View.Input<Message, any>> {
  return list.map((entry, index) => {
    if (typeof entry === "string") {
      return item(h, listbox, { value: entry, label: entry }, { group: inGroup })
    }
    if ("type" in entry && entry.type === "separator") {
      return listbox
        .separator(h.div.key(`separator-${index}`))
        .class(classes.separator)
    }
    if ("type" in entry && entry.type === "group") {
      return group(h, listbox, entry.label ?? String(index), (id) =>
        dataItems(h, listbox, entry.items, id)
      )
    }
    return item(h, listbox, entry as Entry, { group: inGroup })
  })
}

function variantListbox(variant: Variant, env: Env) {
  const { fieldDisabled, ...options } = (variant.options ?? {}) as Record<
    string,
    any
  >
  const controller = variant.controller
    ? createListboxController<string, true>()
    : undefined
  if (controller) {
    env.controls([
      ["selectAll()", () => controller.selectAll()],
      ["clear()", () => controller.clear()],
      ['setValue(["onion"])', () => controller.setValue(["onion"])],
      ["getValue()", () => controller.getValue()],
      ["focus()", () => controller.focus()],
    ])
  }
  const data = variant.data ? variantData(variant) : undefined
  const onValueChange = (
    next: unknown,
    details: { reason: string; source: string; cancel: () => void }
  ) => {
    if (variant.cancel) {
      return details.cancel()
    }
    env.log(
      `valueChange ${describe(next)} (${details.reason}, ${details.source})`
    )
  }
  const listbox = (h: H, value: unknown, field?: FieldParts) =>
    Listbox(h, {
      key: "listbox",
      props: {
        ...options,
        ...(variant.controlled && { value }),
        ...(controller && { controller }),
        ...(fieldDisabled && { disabled: true }),
        items: data,
        onValueChange,
      } as never,
      onEmit: (event) =>
        event._tag === "ValueChange" && variant.controlled
          ? Message.Valued({ value: event.args[0] })
          : undefined,
      view: (parts) =>
        h.div.class("contents").children(
          parts
            .root(field ? field.control(h.div) : h.div)
            .class(classes.root)
            .attr("aria-label", variant.field ? undefined : "Toppings")
            .children(
              ...(variant.data
                ? dataItems(h, parts, parts.state.items as ListData<any>)
                : items(h, parts, variant))
            ),
          ...formInputs(h, parts)
        ),
    })
  return Html.component({
    name: "VariantListbox",
    model: Schema.Unknown,
    message: Message,
  }).make({
    init: (): unknown => (options.multiple ? [] : null),
    update: (_$, message) =>
      Message.match(message, { Valued: ({ value }) => value }),
    view: (h, value) => {
      if (variant.field) {
        return Field(h, {
          props: { disabled: !!fieldDisabled },
          view: (field) =>
            field
              .root(h.div)
              .class("flex flex-col gap-1.5")
              .children(
                field.label(h.label).class(classes.label).children("Toppings"),
                listbox(h, value, field),
                field
                  .description(h.p.key("description"))
                  .class(classes.description)
                  .children("Pick what goes on top.")
              ),
        })
      }
      if (!variant.form) {
        return listbox(h, value)
      }
      return h.form
        .class("flex flex-col items-start gap-2")
        .on("submit", ({ entries }) => {
          env.log(
            `submit ${new URLSearchParams(entries as [string, string][]).toString()}`
          )
          return undefined
        })
        .on("reset", () => {
          env.log("reset")
          return undefined
        })
        .children(
          listbox(h, value),
          h.div
            .key("buttons")
            .class("flex gap-2")
            .children(
              h.button.class(classes.button).children("Submit"),
              h.button
                .attr("type", "reset")
                .class(classes.control)
                .children("Reset")
            )
        )
    },
  })
}

async function mount(root: HTMLElement) {
  kitchenSink(root, "effect" as never, (slot, variant, env) => {
    mountRoot(variantListbox(variant, env), slot)
  })
  await settled()
}

export { mount }
