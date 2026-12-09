import { selectAllKey } from "@ui-sdk/core/renderer"
import { UiSchema, type View } from "effect/ui"
import { Html } from "effect/ui/html"
import { createAsyncOptions } from "@danielterwiel/effect-ui-sdk/async-options"
import {
  Combobox,
  comboboxChips,
  comboboxCreate,
  comboboxSelectAll,
  formInputs,
  type ListData,
} from "@danielterwiel/effect-ui-sdk/combobox"
import { Schema } from "effect"
import { mountRoot, settled } from "../../effect/mount"
import * as classes from "./classes"
import { kitchenSink, show, type Env } from "./shell"
import {
  createHandler,
  defaultValueOf,
  filterOf,
  listOf,
  objectOptions,
  recentCountries,
  sampleValue,
  search,
  type Variant,
} from "./variants"

const ComboboxWithAll = Combobox.with(
  comboboxChips,
  comboboxCreate,
  comboboxSelectAll
)

const Remote = Schema.Struct({
  status: Schema.Literals(["idle", "loading", "error"]),
  items: Schema.Any,
})

const Model = Schema.Struct({
  value: Schema.Unknown,
  open: Schema.Boolean,
  query: Schema.String,
  remote: Remote,
})
type Model = typeof Model.Type

const Message = UiSchema.TaggedEnum({
  Valued: { value: Schema.Unknown },
  Opened: { open: Schema.Boolean },
  Queried: { query: Schema.String },
  Loaded: { remote: Remote },
})
type Message = typeof Message.Type
type H = Html.H<Message>
type Parts = Parameters<
  NonNullable<Parameters<typeof ComboboxWithAll>[1]["view"]>
>[0]

function items(
  h: H,
  combobox: Parts,
  list: ListData<any>,
  variant: Variant,
  group?: string
): View.Children<Message> {
  return list.map((entry, index) => {
    if (typeof entry === "string") {
      return null
    }
    if ("type" in entry && entry.type === "separator") {
      return combobox
        .separator(h.div.key(`separator-${index}`))
        .class(classes.separator)
    }
    if ("type" in entry && entry.type === "group") {
      const id = `group-${entry.label ?? index}`
      return combobox
        .group(h.div.key(id), { id })
        .children(
          combobox
            .groupLabel(h.div, { id, group: id })
            .class(classes.groupLabel)
            .children(entry.label),
          ...items(h, combobox, entry.items, variant, id)
        )
    }
    const item = entry as {
      value: unknown
      label: string
      keywords?: string[]
      disabled?: boolean
    }
    const key = combobox.api.internal.keyOf(item.value)
    const text = { id: key, text: item.label }
    const indicator = {
      item: key,
      id: `${key}-indicator`,
      keepMounted: variant.indicatorKeepMounted,
    }
    return combobox
      .item(h.div.key(item.label), {
        value: item.value,
        label: item.label,
        keywords: item.keywords,
        disabled: item.disabled,
        ...(group && { group }),
      } as never)
      .class(classes.item)
      .children(
        combobox.present("item-indicator", indicator)
          ? combobox
              .itemIndicator(h.span.key("indicator"), indicator)
              .class(classes.indicator)
              .children("✓")
          : null,
        combobox
          .itemText(h.span.key("text"), text)
          .class(classes.itemText)
          .children(
            ...combobox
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

function variantCombobox(variant: Variant, env: Env, slot: HTMLElement) {
  const remote = variant.async
    ? createAsyncOptions(search(variant.async) as never, { immediate: false })
    : undefined
  const onCreate = variant.create
    ? createHandler(variant.create, env.log)
    : undefined
  const creating = { onCreate }
  const loadMore = () => remote?.loadMore()
  const data = variant.mode === "data" || !!remote
  const { defaultValue: _value, filter: _filter, ...options } =
    variant.options ?? {}
  const component = Html.component({
    name: "VariantCombobox",
    model: Model,
    message: Message,
  }).make({
    init: (): Model => ({
      value: defaultValueOf(variant) ?? (variant.options?.multiple ? [] : null),
      open: false,
      query: "",
      remote: { status: remote ? "loading" : "idle", items: [] },
    }),
    update: ($, message) =>
      Message.match(message, {
        Valued: ({ value }) => $.evolve({ value }),
        Opened: ({ open }) => $.evolve({ open }),
        Queried: ({ query }) => $.evolve({ query }),
        Loaded: ({ remote }) => $.evolve({ remote }),
      }),
    view: (h, model) => {
      const list = remote
        ? (model.remote.items as ListData<any>)
        : (listOf(variant) as ListData<any>)
      return h.div.class("contents").children(
        ComboboxWithAll(h, {
          key: "combobox",
          props: {
            ...options,
            ...(variant.list === "objects" && objectOptions),
            ...(variant.controlled === "value"
              ? { value: model.value }
              : { defaultValue: defaultValueOf(variant) }),
            ...(variant.controlled === "open" && { open: model.open }),
            ...(variant.controlled === "query" && { query: model.query }),
            filter: remote ? false : filterOf(variant),
            status: remote ? model.remote.status : undefined,
            onLoadMore: variant.async === "pages" ? loadMore : undefined,
            emptyItems: variant.recent ? recentCountries : undefined,
            items: data ? list : undefined,
            ...(env.controller && { controller: env.controller }),
            ...(env.container && { container: env.container }),
            onValueChange: (next: unknown, details: { reason: string }) =>
              env.log(`valueChange ${show(next)} (${details.reason})`),
            onOpenChange: (next: boolean, details: { reason: string }) =>
              env.log(`openChange ${next} (${details.reason})`),
            onQueryChange: (next: string, details: { reason: string }) => {
              remote?.setQuery(next)
              env.log(`queryChange ${JSON.stringify(next)} (${details.reason})`)
            },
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
            if (event._tag === "QueryChange" && variant.controlled === "query") {
              return Message.Queried({ query: event.args[0] as string })
            }
            return undefined
          },
          view: (combobox) => {
            const input = combobox
              .input(h.input.key("input"))
              .class(variant.chips ? classes.chipsInput : classes.input)
              .attr("placeholder", "Search countries…")
            const clear = { keepMounted: variant.clear === "keep-mounted" }
            const status = remote ? combobox.stateOf("status") : undefined
            const empty = combobox.stateOf("empty")
            const all = { id: selectAllKey(undefined) }
            const create =
              onCreate && combobox.present("create", creating as never)
                ? combobox
                    .create(h.div.key("create"), creating as never)
                    .class(classes.create)
                    .children(
                      ((state: {
                        pending?: boolean
                        error?: unknown
                        query: string
                      }) =>
                        state.pending
                          ? `Creating “${state.query}”…`
                          : state.error
                            ? `${(state.error as Error).message} Try again.`
                            : `Create “${state.query}”`)(
                        combobox.stateOf("create", creating as never)
                      )
                    )
                : null
            const content = combobox.present("content", variant.content)
              ? combobox
                  .content(h.div, variant.content)
                  .class(classes.content(variant.animation, variant.arrow))
                  .children(
                    variant.arrow
                      ? combobox.arrow(h.div.key("arrow")).class(classes.arrow)
                      : null,
                    status
                      ? combobox
                          .status(h.div.key("status"))
                          .class(classes.status)
                          .children(
                            status.loading
                              ? variant.async === "pages"
                                ? "Loading more…"
                                : "Loading…"
                              : status.status === "error"
                                ? "Couldn't load countries."
                                : `${status.count} results`
                          )
                      : null,
                    combobox
                      .empty(h.div.key("empty"))
                      .class(classes.empty)
                      .children(
                        empty.empty && !empty.loading
                          ? "No countries found."
                          : null
                      ),
                    combobox
                      .list(h.div.key("list"))
                      .class(variant.arrow ? classes.scrollingList : "")
                      .children(
                        !data &&
                          variant.selectAll &&
                          combobox.present("select-all", all)
                          ? combobox
                              .selectAll(h.div.key(all.id), all)
                              .class(classes.selectAll)
                              .children("Select all")
                          : null,
                        ...items(
                          h,
                          combobox,
                          data
                            ? (combobox.stateOf("list").items as ListData<any>)
                            : list,
                          variant
                        ),
                        create
                      )
                  )
              : null
            const chosen = variant.chips
              ? ((combobox.stateOf("value").value ?? []) as ReadonlyArray<unknown>)
              : []
            return h.div.class("contents").children(
              combobox
                .label(h.label)
                .class(classes.label)
                .children(variant.title),
              variant.chips
                ? combobox
                    .chips(h.div.key("chips"))
                    .class(variant.overflow ? classes.chipsLine : classes.chips)
                    .children(
                      ...chosen.map((value) => {
                        const chip = { value }
                        const label = combobox.stateOf("chip", chip as never)
                          .label as string
                        return combobox
                          .chip(
                            h.div.key(combobox.api.internal.keyOf(value)),
                            chip as never
                          )
                          .class(classes.chip)
                          .children(
                            label,
                            combobox
                              .chipRemove(h.button, chip as never)
                              .class(classes.chipRemove)
                              .attr("aria-label", `Remove ${label}`)
                              .children("×")
                          )
                      }),
                      variant.overflow
                        ? combobox
                            .chipsOverflow(h.span.key("overflow"))
                            .class(classes.overflow)
                            .children(
                              `+${combobox.stateOf("chips-overflow").count} more`
                            )
                        : null,
                      input
                    )
                : input,
              variant.max
                ? h.span
                    .key("max")
                    .class("text-xs text-neutral-600")
                    .children(
                      combobox.stateOf("value", { maxLabels: variant.max })
                        .label
                    )
                : null,
              variant.trigger
                ? combobox
                    .trigger(h.button.key("trigger"))
                    .class(classes.trigger)
                    .attr("aria-label", "Show countries")
                    .children("▾")
                : null,
              variant.clear && combobox.present("clear", clear)
                ? combobox
                    .clear(h.button.key("clear"), clear)
                    .class(classes.clear)
                    .children("Clear")
                : null,
              content && combobox.present("viewport")
                ? combobox.viewport(h.div).key("content").children(content)
                : content?.key("content"),
              ...formInputs(h, combobox)
            )
          },
        }),
        ...(variant.controlled === "value"
          ? [
              h.span
                .key("shown")
                .class("text-xs text-neutral-600")
                .children(`value: ${show(model.value)}`),
              h.button
                .key("set")
                .attr("type", "button")
                .class(classes.button)
                .on("click", () =>
                  Message.Valued({ value: sampleValue(variant) })
                )
                .children("Set"),
              h.button
                .key("null")
                .attr("type", "button")
                .class(classes.button)
                .on("click", () => Message.Valued({ value: null }))
                .children("Null"),
            ]
          : []),
        variant.controlled === "open"
          ? h.label
              .key("open")
              .class("flex items-center gap-1.5 text-xs text-neutral-600")
              .children(
                h.input
                  .attr("type", "checkbox")
                  .prop("checked", model.open)
                  .on("change", ({ checked }) => Message.Opened({ open: checked })),
                "open"
              )
          : null,
        ...(variant.controlled === "query"
          ? [
              h.span
                .key("shown")
                .class("text-xs text-neutral-600")
                .children(`query: ${JSON.stringify(model.query)}`),
              h.button
                .key("set")
                .attr("type", "button")
                .class(classes.button)
                .on("click", () => Message.Queried({ query: "ca" }))
                .children("Set “ca”"),
              h.button
                .key("empty-query")
                .attr("type", "button")
                .class(classes.button)
                .on("click", () => Message.Queried({ query: "" }))
                .children("Empty"),
            ]
          : [])
      )
    },
  })
  const mounted = mountRoot<Model, Message>(component, slot)
  if (remote) {
    remote.subscribe(() => {
      const { status, items: loaded } = remote.getState()
      mounted.send(Message.Loaded({ remote: { status, items: loaded } }))
    })
    remote.reload()
  }
}

async function mount(root: HTMLElement) {
  kitchenSink(root, "effect" as never, (slot, variant, env) => {
    variantCombobox(variant, env, slot)
  })
  await settled()
}

export { mount }
