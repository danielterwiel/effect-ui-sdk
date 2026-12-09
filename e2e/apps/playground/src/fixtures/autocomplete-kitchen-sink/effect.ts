import { UiSchema, type View } from "effect/ui"
import { Html } from "effect/ui/html"
import { createAsyncOptions } from "@danielterwiel/effect-ui-sdk/async-options"
import {
  Autocomplete,
  type ListData,
} from "@danielterwiel/effect-ui-sdk/autocomplete"
import { Schema } from "effect"
import { mountRoot, settled } from "../../effect/mount"
import * as classes from "./classes"
import { kitchenSink, type Env } from "./shell"
import { anchorOf, filterOf, listOf, search, type Variant } from "./variants"

const Remote = Schema.Struct({
  status: Schema.Literals(["idle", "loading", "error"]),
  items: Schema.Any,
})

const Model = Schema.Struct({
  value: Schema.String,
  open: Schema.Boolean,
  remote: Remote,
})
type Model = typeof Model.Type

const Message = UiSchema.TaggedEnum({
  Valued: { value: Schema.String },
  Opened: { open: Schema.Boolean },
  Loaded: { remote: Remote },
})
type Message = typeof Message.Type
type H = Html.H<Message>
type Parts = Parameters<
  NonNullable<Parameters<typeof Autocomplete>[1]["view"]>
>[0]

function items(
  h: H,
  ac: Parts,
  list: ListData<string>,
  group?: string
): View.Children<Message> {
  return list.map((entry, index) => {
    if (typeof entry === "string") {
      return null
    }
    if ("type" in entry && entry.type === "separator") {
      return ac
        .separator(h.div.key(`separator-${index}`))
        .class(classes.separator)
    }
    if ("type" in entry && entry.type === "group") {
      const id = `group-${entry.label ?? index}`
      return ac
        .group(h.div.key(id), { id })
        .children(
          ac
            .groupLabel(h.div, { id, group: id })
            .class(classes.groupLabel)
            .children(entry.label),
          ...items(h, ac, entry.items as ListData<string>, id)
        )
    }
    const item = entry as {
      value: string
      label: string
      keywords?: string[]
      disabled?: boolean
    }
    return ac
      .item(h.div.key(item.value), {
        value: item.value,
        label: item.label,
        keywords: item.keywords,
        disabled: item.disabled,
        ...(group && { group }),
      })
      .class(classes.item)
      .children(item.label)
  })
}

function variantAutocomplete(variant: Variant, env: Env, slot: HTMLElement) {
  const remote = variant.async
    ? createAsyncOptions(search(variant.async), { immediate: false })
    : undefined
  const data = variant.mode === "data" || !!remote
  const { defaultValue, filter: _filter, ...options } = variant.options ?? {}
  const component = Html.component({
    name: "VariantAutocomplete",
    model: Model,
    message: Message,
  }).make({
    init: (): Model => ({
      value: defaultValue ?? "",
      open: false,
      remote: { status: remote ? "loading" : "idle", items: [] },
    }),
    update: ($, message) =>
      Message.match(message, {
        Valued: ({ value }) => $.evolve({ value }),
        Opened: ({ open }) => $.evolve({ open }),
        Loaded: ({ remote }) => $.evolve({ remote }),
      }),
    view: (h, model) => {
      const list = remote
        ? (model.remote.items as ListData<string>)
        : listOf(variant)
      return h.div.class("contents").children(
        Autocomplete(h, {
          key: "autocomplete",
          props: {
            ...options,
            ...(variant.controlled === "value"
              ? { value: model.value }
              : { defaultValue }),
            ...(variant.controlled === "open" && { open: model.open }),
            filter: remote ? false : filterOf(variant),
            status: remote ? model.remote.status : undefined,
            items: data ? list : undefined,
            ...(env.controller && { controller: env.controller }),
            ...(env.container && { container: env.container }),
            onValueChange: (next: string, details: { reason: string }) => {
              remote?.setQuery(next)
              env.log(`valueChange ${JSON.stringify(next)} (${details.reason})`)
            },
            onOpenChange: (next: boolean, details: { reason: string }) =>
              env.log(`openChange ${next} (${details.reason})`),
            onOpenChangeComplete: (next: boolean) =>
              env.log(`openChangeComplete ${next}`),
            onHighlight: (next: unknown, details: { index: number }) =>
              env.log(`highlight ${JSON.stringify(next)} #${details.index}`),
            onSubmit: (next: string) =>
              env.log(`onSubmit ${JSON.stringify(next)}`),
          } as never,
          onEmit: (event) => {
            if (event._tag === "ValueChange" && variant.controlled === "value") {
              return Message.Valued({ value: event.args[0] as string })
            }
            if (event._tag === "OpenChange" && variant.controlled === "open") {
              return Message.Opened({ open: event.args[0] as boolean })
            }
            return undefined
          },
          view: (ac) => {
            const placed = { ...variant.content, anchor: anchorOf(variant) }
            const clear = { keepMounted: variant.clear === "keep-mounted" }
            const status = remote ? ac.stateOf("status") : undefined
            const empty = ac.stateOf("empty")
            const content = ac.present("content", placed)
              ? ac
                  .content(h.div, placed)
                  .class(classes.content(variant.animation, variant.arrow))
                  .children(
                    variant.arrow
                      ? ac.arrow(h.div.key("arrow")).class(classes.arrow)
                      : null,
                    status
                      ? ac
                          .status(h.div.key("status"))
                          .class(classes.status)
                          .children(
                            status.loading
                              ? "Loading…"
                              : status.status === "error"
                                ? "Couldn't load fruits."
                                : `${status.count} results`
                          )
                      : null,
                    ac
                      .empty(h.div.key("empty"))
                      .class(classes.empty)
                      .children(
                        empty.empty && !empty.loading
                          ? "No fruits found."
                          : null
                      ),
                    ac
                      .list(h.div.key("list"))
                      .class(variant.arrow ? classes.scrollingList : "")
                      .children(
                        ...items(
                          h,
                          ac,
                          data
                            ? (ac.stateOf("list").items as ListData<string>)
                            : list
                        )
                      )
                  )
              : null
            return h.div.class("contents").children(
              ac.label(h.label).class(classes.label).children(variant.title),
              ac
                .input(h.input)
                .class(classes.input)
                .attr("placeholder", "Search fruits…"),
              variant.trigger
                ? ac
                    .trigger(h.button.key("trigger"))
                    .class(classes.trigger)
                    .attr("aria-label", "Show fruits")
                    .children("▾")
                : null,
              variant.clear && ac.present("clear", clear)
                ? ac
                    .clear(h.button.key("clear"), clear)
                    .class(classes.clear)
                    .attr("aria-label", "Clear")
                    .children("Clear")
                : null,
              content && ac.present("viewport")
                ? ac.viewport(h.div).key("content").children(content)
                : content?.key("content")
            )
          },
        }),
        variant.controlled === "value"
          ? h.span
              .key("shown")
              .class("text-xs text-neutral-600")
              .children(`value: ${JSON.stringify(model.value)}`)
          : null,
        variant.controlled === "value"
          ? h.button
              .key("set")
              .attr("type", "button")
              .class(classes.button)
              .on("click", () => Message.Valued({ value: "Mango" }))
              .children("Set “Mango”")
          : null,
        variant.controlled === "value"
          ? h.button
              .key("empty")
              .attr("type", "button")
              .class(classes.button)
              .on("click", () => Message.Valued({ value: "" }))
              .children("Empty")
          : null,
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
          : null
      )
    },
  })
  const mounted = mountRoot<Model, Message>(component, slot)
  if (remote) {
    remote.subscribe(() => {
      const { status, items } = remote.getState()
      mounted.send(Message.Loaded({ remote: { status, items } }))
    })
    remote.reload()
  }
}

async function mount(root: HTMLElement) {
  kitchenSink(root, "effect" as never, (slot, variant, env) => {
    variantAutocomplete(variant, env, slot)
  })
  await settled()
}

export { mount }
