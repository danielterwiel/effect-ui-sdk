import { UiSchema, type View } from "effect/ui"
import { Html } from "effect/ui/html"
import { Collapsible } from "@danielterwiel/effect-ui-sdk/collapsible"
import { Schema } from "effect"
import { mountRoot, settled } from "../../effect/mount"
import * as classes from "./classes"
import { kitchenSink, type Env } from "./shell"
import { content, tree, type TreeNode, type Variant } from "./variants"

const Message = UiSchema.TaggedEnum({
  Opened: { open: Schema.Boolean },
  Toggled: {},
  Grew: {},
})
type Message = typeof Message.Type
type H = Html.H<Message>
type Parts = Parameters<
  NonNullable<Parameters<typeof Collapsible>[1]["view"]>
>[0]

const Model = Schema.Struct({ open: Schema.Boolean, lines: Schema.Number })
type Model = typeof Model.Type

const lines = (h: H, count: number) =>
  Array.from({ length: count }, (_, index) =>
    h.p.key(String(index)).children(`Line ${index + 1}`)
  )

function body(h: H, variant: Variant, model: Model): View.Children<Message> {
  if (variant.body === "long") {
    return lines(h, 20)
  }
  if (variant.body === "form") {
    return [
      h.label
        .class("flex flex-col")
        .children(
          content.text,
          h.input
            .class(classes.input)
            .attrs({ value: "Ada", "aria-label": "Name" })
        ),
    ]
  }
  if (variant.body === "grow") {
    return [
      ...lines(h, model.lines),
      h.button
        .key("grow")
        .class(`${classes.button} self-start`)
        .on("click", () => Message.Grew())
        .children("Add a line"),
    ]
  }
  return [content.text]
}

function folder(h: H, node: TreeNode, env: Env): View.Content<Message, any> {
  if (!node.children) {
    return h.div.key(node.name).class(classes.treeFile).children(node.name)
  }
  const children = node.children
  return Collapsible(h, {
    key: node.name,
    props: {
      onOpenChange: (open, details) =>
        env.log(`${node.name} openChange ${open} (${details.reason})`),
      onOpenChangeComplete: (open) =>
        env.log(`${node.name} openChangeComplete ${open}`),
    },
    view: (parts) =>
      parts
        .root(h.div)
        .children(
          parts
            .trigger(h.button)
            .class(classes.treeTrigger)
            .children(
              h.span
                .attr("aria-hidden", "true")
                .class(classes.treeChevron)
                .children("▸"),
              `${node.name}/`
            ),
          parts.present("panel")
            ? parts
                .panel(h.div)
                .class(classes.treePanel)
                .children(...children.map((child) => folder(h, child, env)))
            : null
        ),
  })
}

function variantCollapsible(variant: Variant, env: Env) {
  const trigger = (h: H, parts: Parts) => {
    const inside = [
      content.trigger,
      h.span.attr("aria-hidden", "true").class(classes.chevron).children("▾"),
    ]
    if (variant.render?.trigger === "div") {
      return parts.trigger(h.div).class(classes.trigger).children(...inside)
    }
    if (variant.render?.trigger === "link") {
      return parts
        .trigger(h.a)
        .attr("href", "#collapsible-link")
        .class(classes.trigger)
        .children(...inside)
    }
    return parts.trigger(h.button).class(classes.trigger).children(...inside)
  }
  const panel = (h: H, parts: Parts, model: Model) => {
    const inside = h.div
      .class(classes.inner)
      .children(...body(h, variant, model))
    return variant.render?.panel === "section"
      ? parts
          .panel(h.section, variant.panel)
          .class(classes.panel(variant.animation))
          .children(inside)
      : parts
          .panel(h.div, variant.panel)
          .class(classes.panel(variant.animation))
          .children(inside)
  }
  return Html.component({
    name: "VariantCollapsible",
    model: Model,
    message: Message,
  }).make({
    init: () => ({ open: variant.options?.defaultOpen ?? false, lines: 1 }),
    update: ($, message) =>
      Message.match(message, {
        Opened: ({ open }) => $.evolve({ open }),
        Toggled: () => $.evolve({ open: !$.model.open }),
        Grew: () => $.evolve({ lines: $.model.lines + 1 }),
      }),
    view: (h, model) => {
      if (variant.body === "tree") {
        return h.div
          .class("w-full rounded-lg border border-neutral-200 bg-white p-2")
          .children(folder(h, tree, env))
      }
      return h.div.class("flex flex-col gap-2").children(
        Collapsible(h, {
          props: {
            ...variant.options,
            ...(env.controller && { controller: env.controller }),
            ...(variant.controlled && { open: model.open }),
            onOpenChange: (next, details) => {
              if (variant.cancel === (next ? "open" : "close")) {
                details.cancel()
                env.log(`openChange ${next} canceled`)
                return
              }
              env.log(`openChange ${next} (${details.reason})`)
            },
            onOpenChangeComplete: (next) =>
              env.log(`openChangeComplete ${next}`),
          },
          onEmit: (event) =>
            variant.controlled && event._tag === "OpenChange"
              ? Message.Opened({ open: event.args[0] })
              : undefined,
          view: (parts) =>
            parts
              .root(h.div)
              .class(classes.root)
              .children(
                trigger(h, parts),
                parts.present("panel", variant.panel)
                  ? panel(h, parts, model)
                  : null
              ),
        }),
        variant.controlled
          ? h.div
              .class("flex items-center gap-2 text-xs")
              .children(
                h.code
                  .class("text-neutral-500")
                  .children(`open=${String(model.open)}`),
                h.button
                  .class(classes.button)
                  .on("click", () => Message.Opened({ open: true }))
                  .children("Open"),
                h.button
                  .class(classes.button)
                  .on("click", () => Message.Opened({ open: false }))
                  .children("Close"),
                h.button
                  .class(classes.button)
                  .on("click", () => Message.Toggled())
                  .children("Toggle")
              )
          : null
      )
    },
  })
}

async function mount(root: HTMLElement) {
  kitchenSink(root, "effect" as never, (slot, variant, env) => {
    mountRoot(variantCollapsible(variant, env), slot)
  })
  await settled()
}

export { mount }
