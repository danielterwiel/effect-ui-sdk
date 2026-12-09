import { UiSchema, type View } from "effect/ui"
import { Html } from "effect/ui/html"
import { Accordion } from "@danielterwiel/effect-ui-sdk/accordion"
import { Schema } from "effect"
import { mountRoot, settled } from "../../effect/mount"
import * as classes from "./classes"
import { itemsOf, kitchenSink, type Env } from "./shell"
import type { Variant } from "./variants"

const Item = Schema.Struct({
  value: Schema.String,
  label: Schema.String,
  content: Schema.String,
})

const Model = Schema.Struct({
  list: Schema.Array(Item),
  value: Schema.Array(Schema.String),
  lines: Schema.Number,
})

const Message = UiSchema.TaggedEnum({
  Valued: { value: Schema.Array(Schema.String) },
  Reversed: {},
  Grown: {},
})
type Message = typeof Message.Type
type H = Html.H<Message>

function grow(h: H, lines: number) {
  return h.div
    .class("flex flex-col gap-1")
    .children(
      ...Array.from({ length: lines }, (_, index) =>
        h.p.key(String(index)).children(`Line ${index + 1}`)
      ),
      h.button
        .key("add")
        .class(`${classes.button} self-start`)
        .on("click", () => Message.Grown())
        .children("Add a line")
    )
}

function nested(
  h: H,
  env: Env,
  path: string,
  depth = 1
): View.Content<Message> {
  return Accordion(h, {
    key: path,
    props: { multiple: true },
    view: (acc) =>
      acc
        .root(h.div)
        .class(classes.root)
        .children(
          ...["One", "Two"].map((label) => {
            const value = { value: label }
            return acc
              .item(h.div.key(label), {
                value: label,
                onOpenChange: (open: boolean) =>
                  env.log(`${path}/${label} openChange ${open}`),
                onOpenChangeComplete: (open: boolean) =>
                  env.log(`${path}/${label} openChangeComplete ${open}`),
              })
              .children(
                acc
                  .header(h.h3, value)
                  .class(classes.header)
                  .children(
                    acc
                      .trigger(h.button, value)
                      .class(classes.trigger)
                      .children(`Level ${depth}, ${label.toLowerCase()}`)
                  ),
                acc.present("panel", value)
                  ? acc
                      .panel(h.div, value)
                      .class(classes.panel())
                      .children(
                        h.div
                          .class(classes.inner)
                          .children(
                            depth < 2
                              ? nested(h, env, `${path}/${label}`, depth + 1)
                              : `Inside ${path}/${label}.`
                          )
                      )
                  : null
              )
          })
        ),
  })
}

function body(
  h: H,
  variant: Variant,
  content: string,
  env: Env,
  lines: number
): Array<View.Input<Message, any>> {
  if (variant.body === "long") {
    return Array.from({ length: 20 }, (_, index) =>
      h.p.key(String(index)).children(`Line ${index + 1}`)
    )
  }
  if (variant.body === "form") {
    return [
      h.label
        .class("flex flex-col")
        .children(
          content,
          h.input
            .class(classes.input)
            .attrs({ value: "Ada", "aria-label": "Name" })
        ),
    ]
  }
  if (variant.body === "nested") {
    return [
      Accordion(h, {
        key: "nested",
        view: (acc) =>
          acc
            .root(h.div)
            .class(classes.root)
            .children(
              ...["Nested one", "Nested two"].map((label) => {
                const value = { value: label }
                return acc
                  .item(h.div.key(label), value)
                  .children(
                    acc
                      .header(h.h3, value)
                      .class(classes.header)
                      .children(
                        acc
                          .trigger(h.button, value)
                          .class(classes.trigger)
                          .children(label)
                      ),
                    acc.present("panel", value)
                      ? acc
                          .panel(h.div, value)
                          .class(classes.panel())
                          .children(
                            h.div
                              .class(classes.inner)
                              .children(`Inside ${label.toLowerCase()}.`)
                          )
                      : null
                  )
              })
            ),
      }),
    ]
  }
  if (variant.body === "nested-deep") {
    return [nested(h, env, "b")]
  }
  if (variant.body === "grow") {
    return [grow(h, lines)]
  }
  return [content]
}

function variantAccordion(variant: Variant, env: Env) {
  const onValueChange = (
    next: string[],
    details: { reason: string; cancel: () => void }
  ) => {
    if (variant.cancel && next.includes(variant.cancel)) {
      details.cancel()
      env.log(`valueChange ${JSON.stringify(next)} canceled`)
      return
    }
    env.log(`valueChange ${JSON.stringify(next)} (${details.reason})`)
  }
  return Html.component({
    name: "VariantAccordion",
    model: Model,
    message: Message,
  }).make({
    init: () => ({
      list: itemsOf(variant),
      value: variant.options?.defaultValue ?? [],
      lines: 1,
    }),
    update: ($, message) =>
      Message.match(message, {
        Valued: ({ value }) => $.evolve({ value }),
        Reversed: () => $.evolve({ list: [...$.model.list].reverse() }),
        Grown: () => $.evolve({ lines: $.model.lines + 1 }),
      }),
    view: (h, model) =>
      h.div.class("flex flex-col gap-2").children(
        Accordion(h, {
          key: "accordion",
          props: {
            ...variant.options,
            ...(env.controller && { controller: env.controller }),
            ...(variant.controlled && { value: [...model.value] }),
            onValueChange,
          } as never,
          onEmit: (event) =>
            event._tag === "ValueChange" && variant.controlled
              ? Message.Valued({
                  value: event.args[0] as ReadonlyArray<string>,
                })
              : undefined,
          view: (acc) =>
            acc
              .root(h.div)
              .class(classes.root)
              .children(
                ...model.list.map((item, index) => {
                  const value = { value: item.value }
                  const trigger = {
                    value: item.value,
                    disabled: variant.disabledTriggers?.includes(item.value),
                  }
                  const panel = {
                    value: item.value,
                    ...(index === 1 && variant.panel),
                  }
                  return acc
                    .item(h.div.key(item.value), {
                      value: item.value,
                      disabled: variant.disabledItems?.includes(item.value),
                      onOpenChange: (
                        open: boolean,
                        details: { canceled: boolean; cancel: () => void }
                      ) => {
                        if (variant.itemCancel === item.value) {
                          details.cancel()
                        }
                        env.log(
                          `${item.value} openChange ${open}${details.canceled ? " canceled" : ""}`
                        )
                      },
                      onOpenChangeComplete: (open: boolean) =>
                        env.log(`${item.value} openChangeComplete ${open}`),
                    })
                    .class(classes.item)
                    .children(
                      acc
                        .header(h.h3, value)
                        .class(classes.header)
                        .children(
                          acc
                            .trigger(h.button, trigger)
                            .class(classes.trigger)
                            .children(
                              item.label,
                              variant.index
                                ? h.span
                                    .key("index")
                                    .class(classes.index)
                                    .children(
                                      `#${acc.stateOf("trigger", trigger).index}`
                                    )
                                : null,
                              h.span
                                .key("chevron")
                                .attr("aria-hidden", "true")
                                .class(classes.chevron)
                                .children("▾")
                            )
                        ),
                      acc.present("panel", panel)
                        ? acc
                            .panel(h.div, panel)
                            .class(classes.panel(variant.animation))
                            .children(
                              h.div
                                .class(classes.inner)
                                .children(
                                  ...(index === 1
                                    ? body(
                                        h,
                                        variant,
                                        item.content,
                                        env,
                                        model.lines
                                      )
                                    : [item.content])
                                )
                            )
                        : null
                    )
                })
              ),
        }),
        variant.index
          ? h.button
              .key("reverse")
              .class(`${classes.button} self-start`)
              .on("click", () => Message.Reversed())
              .children("Reverse items")
          : null,
        variant.controlled
          ? h.div
              .key("controlled")
              .class("flex items-center gap-2 text-xs")
              .children(
                h.code
                  .class("text-neutral-500")
                  .children(JSON.stringify(model.value)),
                h.button
                  .class("rounded border border-neutral-200 px-2 py-1")
                  .on("click", () => Message.Valued({ value: [] }))
                  .children("Collapse all"),
                h.button
                  .class("rounded border border-neutral-200 px-2 py-1")
                  .on("click", () =>
                    Message.Valued({
                      value: model.list.map((item) => item.value),
                    })
                  )
                  .children("Expand all")
              )
          : null
      ),
  })
}

async function mount(root: HTMLElement) {
  kitchenSink(root, "effect" as never, (slot, variant, env) => {
    mountRoot(variantAccordion(variant, env), slot)
  })
  await settled()
}

export { mount }
