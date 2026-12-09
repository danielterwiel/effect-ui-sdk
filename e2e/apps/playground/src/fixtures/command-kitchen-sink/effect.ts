import type { CommandData, CommandDataItem } from "@ui-sdk/core/command"
import { UiSchema, type View } from "effect/ui"
import { Html } from "effect/ui/html"
import { createAsyncOptions } from "@danielterwiel/effect-ui-sdk/async-options"
import { Command } from "@danielterwiel/effect-ui-sdk/command"
import { Dialog } from "@danielterwiel/effect-ui-sdk/dialog"
import { contents } from "@danielterwiel/effect-ui-sdk/primitive"
import { Schema } from "effect"
import { mountRoot, settled } from "../../effect/mount"
import * as classes from "./classes"
import { kitchenSink, type Env } from "./shell"
import {
  filterOf,
  listOf,
  pagesOf,
  runner,
  search,
  type Variant,
} from "./variants"

const Remote = Schema.Struct({
  status: Schema.Literals(["idle", "loading", "error"]),
  items: Schema.Any,
})

const Model = Schema.Struct({
  value: Schema.NullOr(Schema.String),
  query: Schema.String,
  pages: Schema.Array(Schema.String),
  open: Schema.Boolean,
  remote: Remote,
})
type Model = typeof Model.Type

const Message = UiSchema.TaggedEnum({
  Valued: { value: Schema.NullOr(Schema.String) },
  Queried: { query: Schema.String },
  Paged: { pages: Schema.Array(Schema.String) },
  Opened: { open: Schema.Boolean },
  Loaded: { remote: Remote },
})
type Message = typeof Message.Type
type H = Html.H<Message>
type Parts = Parameters<NonNullable<Parameters<typeof Command>[1]["view"]>>[0]
type Select = ((value: string) => void | Promise<unknown>) | undefined
type Where = { inPage?: string | null; group?: string; data?: boolean }

function items(
  h: H,
  command: Parts,
  list: CommandData,
  onSelect: Select,
  where: Where
): Array<View.Input<Message, any>> {
  const scope = where.inPage ?? ""
  return list.map((entry, index) => {
    if (typeof entry !== "string" && "type" in entry) {
      if (entry.type === "separator") {
        const id = `separator-${scope}-${where.group ?? ""}-${index}`
        return command
          .separator(h.div.key(id), { id })
          .class(classes.separator)
      }
      const id = `group-${scope}-${entry.label ?? index}`
      return command
        .group(h.div.key(id), { id })
        .children(
          entry.label
            ? command
                .groupLabel(h.div, { id, group: id })
                .class(classes.groupLabel)
                .children(entry.label)
            : null,
          ...items(h, command, entry.items, onSelect, { ...where, group: id })
        )
    }
    const item: CommandDataItem =
      typeof entry === "string" ? { value: entry, label: entry } : entry
    const props = {
      id: item.value,
      value: item.value,
      label: item.label,
      keywords: item.keywords,
      disabled: item.disabled,
      shortcut: item.shortcut,
      ...(where.group && { group: where.group }),
      ...(where.data
        ? { data: true }
        : {
            page: item.items ? item.value : undefined,
            onSelect: onSelect && (() => onSelect(item.value)),
            ...(where.inPage !== undefined && { inPage: where.inPage }),
          }),
    }
    const state = command.stateOf("item", props as never) as {
      pending?: boolean
      error?: unknown
    }
    const shortcut = { id: item.value, shortcut: item.shortcut }
    return command
      .item(h.div.key(`${scope}:${item.value}`), props as never)
      .class(classes.item)
      .children(
        item.label ?? item.value,
        where.data
          ? null
          : state.pending
            ? h.span.key("pending").class(classes.pending).children("Running…")
            : state.error
              ? h.span
                  .key("error")
                  .class(classes.error)
                  .children((state.error as Error).message)
              : item.shortcut
                ? command
                    .shortcut(h.span.key("shortcut"), shortcut as never)
                    .class(classes.shortcut)
                    .children(
                      command.stateOf("shortcut", shortcut as never).text
                    )
                : null
      )
  })
}

function variantCommand(variant: Variant, env: Env, slot: HTMLElement) {
  const {
    defaultValue,
    defaultQuery,
    defaultPages,
    filter: _filter,
    status,
    ...options
  } = variant.options ?? {}
  const remote = variant.async
    ? createAsyncOptions(search(variant.async), { immediate: false })
    : undefined
  const onAction = runner(variant.action, env.log, "onAction")
  const onSelect = variant.select
    ? runner(variant.select, env.log, "onSelect")
    : undefined
  const data = variant.mode === "data" || !!remote

  const command = (h: H, model: Model): Array<View.Input<Message, any>> => {
    const list = remote ? (model.remote.items as CommandData) : listOf(variant)
    const nested = data ? [] : pagesOf(list)
    return [
      Command(h, {
        key: "command",
        props: {
          ...options,
          ...(variant.controlled === "value"
            ? { value: model.value }
            : { defaultValue }),
          ...(variant.controlled === "query"
            ? { query: model.query }
            : { defaultQuery }),
          ...(variant.controlled === "pages"
            ? { pages: [...model.pages] }
            : { defaultPages }),
          filter: remote ? false : filterOf(variant),
          status: remote ? model.remote.status : status,
          items: data ? list : undefined,
          ...(env.controller && { controller: env.controller }),
          onValueChange: (
            next: string | null,
            details: { index: number; reason: string }
          ) =>
            env.log(
              `valueChange ${JSON.stringify(next)} #${details.index} (${details.reason})`
            ),
          onQueryChange: (next: string, details: { reason: string }) => {
            remote?.setQuery(next)
            env.log(`queryChange ${JSON.stringify(next)} (${details.reason})`)
          },
          onPagesChange: (next: string[], details: { reason: string }) =>
            env.log(`pagesChange ${JSON.stringify(next)} (${details.reason})`),
          onAction,
        } as never,
        onEmit: (event) => {
          switch (event._tag) {
            case "ValueChange":
              return variant.controlled === "value"
                ? Message.Valued({ value: event.args[0] as string | null })
                : undefined
            case "QueryChange":
              return variant.controlled === "query"
                ? Message.Queried({ query: event.args[0] as string })
                : undefined
            case "PagesChange":
              return Message.Paged({
                pages: event.args[0] as ReadonlyArray<string>,
              })
            case "Action":
              return variant.dialog
                ? Message.Opened({ open: false })
                : undefined
            default:
              return undefined
          }
        },
        view: (parts) => {
          const shown = remote || status ? parts.stateOf("status") : undefined
          const empty = parts.stateOf("empty")
          return parts
            .root(h.div)
            .class(variant.dialog ? classes.dialogRoot : classes.root)
            .children(
              model.pages.length > 0
                ? h.div
                    .key("breadcrumb")
                    .class(classes.breadcrumb)
                    .children(`Home / ${model.pages.join(" / ")}`)
                : null,
              parts
                .input(h.input.key("input"))
                .class(classes.input)
                .attrs({
                  "aria-label": variant.title,
                  placeholder: "Type a command…",
                }),
              shown
                ? parts
                    .status(h.div.key("status"))
                    .class(classes.status)
                    .children(
                      shown.loading
                        ? "Loading…"
                        : shown.status === "error"
                          ? "Couldn't load commands."
                          : remote
                            ? `${shown.count} results`
                            : ""
                    )
                : null,
              parts
                .empty(h.div.key("empty"))
                .class(classes.empty)
                .children(
                  empty.empty && !empty.loading ? "No results found." : null
                ),
              parts
                .list(h.div.key("list"))
                .class(classes.list)
                .children(
                  ...(data
                    ? items(
                        h,
                        parts,
                        parts.stateOf("list").items as CommandData,
                        undefined,
                        { data: true }
                      )
                    : nested.length
                      ? [
                          ...(parts.present("page", {})
                            ? items(h, parts, list, onSelect, { inPage: null })
                            : []),
                          ...nested.flatMap((page) =>
                            parts.present("page", { value: page.value })
                              ? items(h, parts, page.items, onSelect, {
                                  inPage: page.value,
                                })
                              : []
                          ),
                        ]
                      : items(h, parts, list, onSelect, {}))
                )
            )
        },
      }),
      ...(variant.controlled === "value"
        ? [
            h.span
              .key("shown")
              .class("text-xs text-neutral-600")
              .children(`value: ${JSON.stringify(model.value)}`),
            h.button
              .key("set")
              .attr("type", "button")
              .class(classes.button)
              .on("click", () => Message.Valued({ value: "billing" }))
              .children("Set “billing”"),
            h.button
              .key("null")
              .attr("type", "button")
              .class(classes.button)
              .on("click", () => Message.Valued({ value: null }))
              .children("Null"),
          ]
        : []),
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
              .on("click", () => Message.Queried({ query: "cal" }))
              .children("Set “cal”"),
            h.button
              .key("empty-query")
              .attr("type", "button")
              .class(classes.button)
              .on("click", () => Message.Queried({ query: "" }))
              .children("Empty"),
          ]
        : []),
      ...(variant.controlled === "pages"
        ? [
            h.span
              .key("shown")
              .class("text-xs text-neutral-600")
              .children(`pages: ${JSON.stringify(model.pages)}`),
            h.button
              .key("theme")
              .attr("type", "button")
              .class(classes.button)
              .on("click", () => Message.Paged({ pages: ["theme"] }))
              .children("Theme"),
            h.button
              .key("accent")
              .attr("type", "button")
              .class(classes.button)
              .on("click", () => Message.Paged({ pages: ["theme", "accent"] }))
              .children("Accent"),
            h.button
              .key("home")
              .attr("type", "button")
              .class(classes.button)
              .on("click", () => Message.Paged({ pages: [] }))
              .children("Home"),
          ]
        : []),
    ]
  }

  const keys = { shortcut: "mod+k" }
  const component = Html.component({
    name: "VariantCommand",
    model: Model,
    message: Message,
  }).make({
    init: (): Model => ({
      value: defaultValue ?? null,
      query: defaultQuery ?? "",
      pages: defaultPages ?? [],
      open: false,
      remote: { status: remote ? "loading" : "idle", items: [] },
    }),
    update: ($, message) =>
      Message.match(message, {
        Valued: ({ value }) => $.evolve({ value }),
        Queried: ({ query }) => $.evolve({ query }),
        Paged: ({ pages }) => $.evolve({ pages }),
        Opened: ({ open }) => $.evolve({ open }),
        Loaded: ({ remote }) => $.evolve({ remote }),
      }),
    view: (h, model) =>
      variant.dialog
        ? Dialog(h, {
            props: {
              open: model.open,
              onOpenChange: (next: boolean, details: { reason: string }) =>
                env.log(`dialog openChange ${next} (${details.reason})`),
            } as never,
            onEmit: (event) =>
              event._tag === "OpenChange"
                ? Message.Opened({ open: event.args[0] as boolean })
                : undefined,
            view: (dialog) => {
              const content = dialog.present("content")
                ? dialog
                    .content(h.div)
                    .class(classes.dialogContent)
                    .children(
                      dialog
                        .title(h.h2.key("title"))
                        .class("sr-only")
                        .children("Command palette"),
                      ...command(h, model)
                    )
                : null
              return contents(h).children(
                dialog
                  .trigger(h.button, keys)
                  .class(classes.trigger)
                  .children(
                    "Open command palette ",
                    dialog
                      .shortcut(h.kbd, keys)
                      .class(classes.shortcut)
                      .children(dialog.stateOf("shortcut", keys).text)
                  ),
                dialog.present("backdrop")
                  ? dialog
                      .backdrop(h.div.key("backdrop"))
                      .class(classes.dialogBackdrop)
                  : null,
                content && dialog.present("viewport")
                  ? dialog.viewport(h.div).key("content").children(content)
                  : content?.key("content")
              )
            },
          })
        : h.div.class("contents").children(...command(h, model)),
  })
  const mounted = mountRoot<Model, Message>(component, slot)
  if (remote) {
    remote.subscribe(() => {
      const { status: next, items: loaded } = remote.getState()
      mounted.send(Message.Loaded({ remote: { status: next, items: loaded } }))
    })
    remote.reload()
  }
}

async function mount(root: HTMLElement) {
  kitchenSink(root, "effect" as never, (slot, variant, env) => {
    variantCommand(variant, env, slot)
  })
  await settled()
}

export { mount }
