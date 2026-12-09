import { UiSchema, type View } from "effect/ui"
import { Html } from "effect/ui/html"
import {
  formInputs,
  type ListData,
  Select,
  selectSelectAll,
} from "@danielterwiel/effect-ui-sdk/select"
import { Schema } from "effect"
import { mountRoot, settled } from "../../effect/mount"
import * as classes from "./classes"
import { kitchenSink, show, type Env } from "./shell"
import {
  countryOptions,
  defaultValueOf,
  listOf,
  recentItems,
  sampleValue,
  valuePlaceholder,
  type Variant,
} from "./variants"

const SelectWithSelectAll = Select.with(selectSelectAll)

const Message = UiSchema.TaggedEnum({
  Valued: { value: Schema.Unknown },
  Opened: { open: Schema.Boolean },
})
type Message = typeof Message.Type
type H = Html.H<Message>
type Parts = Parameters<
  NonNullable<Parameters<typeof SelectWithSelectAll>[1]["view"]>
>[0]

const Model = Schema.Struct({ value: Schema.Unknown, open: Schema.Boolean })

const marked =
  "[&_mark]:bg-transparent [&_mark]:font-semibold [&_mark]:underline"

function selectAll(h: H, select: Parts, label: string, group?: string) {
  const props = { id: group ? `select-all-${group}` : "select-all" }
  return select.present("select-all", props)
    ? select
        .selectAll(h.div.key(props.id), props)
        .class(classes.selectAll)
        .children(label)
    : null
}

function items(
  h: H,
  select: Parts,
  list: ListData<any>,
  variant: Variant,
  group?: string
): View.Children<Message> {
  return list.map((entry, index) => {
    if (typeof entry === "string") {
      return null
    }
    if ("type" in entry && entry.type === "separator") {
      return select
        .separator(h.div.key(`separator-${index}`))
        .class(classes.separator)
    }
    if ("type" in entry && entry.type === "group") {
      const id = `group-${entry.label ?? index}`
      return select
        .group(h.div.key(id), { id })
        .children(
          select
            .groupLabel(h.div, { id, group: id })
            .class(classes.groupLabel)
            .children(entry.label),
          variant.selectAll
            ? selectAll(h, select, `All ${entry.label}`, id)
            : null,
          ...items(h, select, entry.items, variant, id)
        )
    }
    const item = entry as { value: unknown; label: string; disabled?: boolean }
    const key = select.api.internal.keyOf(item.value)
    const text = { id: key, text: item.label }
    const indicator = {
      item: key,
      id: `${key}-indicator`,
      keepMounted: variant.indicatorKeepMounted,
    }
    return select
      .item(h.div.key(item.label), {
        value: item.value,
        label: item.label,
        disabled: item.disabled,
        ...(group && { group }),
      })
      .class(classes.item)
      .children(
        select.present("item-indicator", indicator)
          ? select
              .itemIndicator(h.span, indicator)
              .class(classes.indicator)
              .children("✓")
          : null,
        select
          .itemText(h.span, text)
          .class(marked)
          .children(
            ...select
              .stateOf("item-text", text)
              .segments.map((segment, at) =>
                segment.match
                  ? h.mark.key(String(at)).children(segment.text)
                  : segment.text
              )
          )
      )
  })
}

function variantSelect(variant: Variant, env: Env) {
  const data = variant.mode === "data"
  const list = listOf(variant)
  const { defaultValue: _defaultValue, ...options } = variant.options ?? {}
  const initial =
    defaultValueOf(variant) ?? (variant.options?.multiple ? [] : null)
  return Html.component({
    name: "VariantSelect",
    model: Model,
    message: Message,
  }).make({
    init: () => ({ value: initial, open: false }),
    update: ($, message) =>
      Message.match(message, {
        Valued: ({ value }) => $.evolve({ value }),
        Opened: ({ open }) => $.evolve({ open }),
      }),
    view: (h, model) =>
      SelectWithSelectAll(h, {
        props: {
          ...options,
          ...(variant.list === "countries" && countryOptions),
          ...(variant.controlled === "value"
            ? { value: model.value }
            : { defaultValue: defaultValueOf(variant) }),
          ...(variant.controlled === "open" && { open: model.open }),
          ...(data && { items: list }),
          ...(variant.recent && { emptyItems: recentItems }),
          ...(env.controller && { controller: env.controller }),
          ...(env.container && { container: env.container }),
          onValueChange: (next: unknown, details: { reason: string }) =>
            env.log(`valueChange ${show(next)} (${details.reason})`),
          onOpenChange: (next: boolean, details: { reason: string }) =>
            env.log(`openChange ${next} (${details.reason})`),
          onOpenChangeComplete: (next: boolean) =>
            env.log(`openChangeComplete ${next}`),
          onHighlight: (next: unknown, details: { index: number }) =>
            env.log(`highlight ${show(next)} #${details.index}`),
        } as never,
        onEmit: (event) => {
          if (event._tag === "ValueChange" && variant.controlled === "value") {
            return Message.Valued({ value: event.args[0] })
          }
          if (event._tag === "OpenChange" && variant.controlled === "open") {
            return Message.Opened({ open: event.args[0] as boolean })
          }
          return undefined
        },
        view: (select) => {
          const placed = {
            ...variant.content,
            ...(env.anchor && { anchor: env.anchor }),
          }
          const value = {
            placeholder: valuePlaceholder(variant),
            maxLabels: variant.max,
          }
          const shown = select.stateOf("value", value)
          const all =
            variant.selectAll && variant.list !== "grouped"
              ? selectAll(h, select, "Select all")
              : null
          let content: View.Input<Message, any> = null
          if (select.present("content", placed)) {
            content = variant.search
              ? select
                  .content(h.div, placed)
                  .class(classes.content(variant.animation))
                  .children(
                    select
                      .input(h.input)
                      .class(classes.search)
                      .attrs({ "aria-label": "Search", placeholder: "Search…" }),
                    select.present("empty")
                      ? select
                          .empty(h.div)
                          .class(classes.empty)
                          .children(
                            select.stateOf("empty").empty
                              ? "Nothing found"
                              : null
                          )
                      : null,
                    select
                      .list(h.div)
                      .children(
                        ...(data
                          ? items(
                              h,
                              select,
                              select.stateOf("list").items as ListData<any>,
                              variant
                            )
                          : [all, ...items(h, select, list, variant)])
                      )
                  )
              : select
                  .content(h.div, placed)
                  .class(classes.content(variant.animation, variant.arrow))
                  .children(
                    ...(data
                      ? items(
                          h,
                          select,
                          select.stateOf("content", placed)
                            .items as ListData<any>,
                          variant
                        )
                      : [
                          variant.arrow
                            ? select.arrow(h.div).class(classes.arrow)
                            : null,
                          all,
                          ...items(h, select, list, variant),
                        ])
                  )
          }
          return h.div.class("contents").children(
            select.label(h.div).class(classes.label).children(variant.title),
            select
              .trigger(h.button, { disabled: variant.triggerDisabled })
              .class(classes.trigger)
              .children(
                select
                  .value(h.span, value)
                  .class(classes.value)
                  .children(
                    shown.placeholder
                      ? (value.placeholder ?? select.state.placeholder ?? null)
                      : shown.label
                  ),
                h.span
                  .class(classes.chevron)
                  .attr("aria-hidden", "true")
                  .children("▾")
              ),
            variant.clear &&
              select.present("clear", {
                keepMounted: variant.clear === "keep-mounted",
              })
              ? select
                  .clear(h.button, {
                    keepMounted: variant.clear === "keep-mounted",
                  })
                  .key("clear")
                  .class(classes.clear)
                  .children("Clear")
              : null,
            content && select.present("viewport")
              ? select.viewport(h.div).key("content").children(content)
              : content?.key("content"),
            ...formInputs(h, select),
            variant.controlled === "value"
              ? h.span
                  .key("shown")
                  .class("text-xs text-neutral-600")
                  .children(`value: ${show(model.value)}`)
              : null,
            variant.controlled === "value"
              ? h.button
                  .key("set")
                  .attr("type", "button")
                  .class(classes.button)
                  .on("click", () =>
                    Message.Valued({ value: sampleValue(variant) })
                  )
                  .children("Set")
              : null,
            variant.controlled === "value"
              ? h.button
                  .key("null")
                  .attr("type", "button")
                  .class(classes.button)
                  .on("click", () => Message.Valued({ value: null }))
                  .children("Null")
              : null,
            variant.controlled === "open"
              ? h.label
                  .key("open")
                  .class("flex items-center gap-1.5 text-xs text-neutral-600")
                  .children(
                    h.input
                      .attr("type", "checkbox")
                      .prop("checked", model.open)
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
    mountRoot(variantSelect(variant, env), slot)
  })
  await settled()
}

export { mount }
