import { UiSchema, type View } from "effect/ui"
import { Html } from "effect/ui/html"
import {
  ConnectedHoverCard,
  HoverCard,
} from "@danielterwiel/effect-ui-sdk/hover-card"
import { contents } from "@danielterwiel/effect-ui-sdk/primitive"
import { Tooltip } from "@danielterwiel/effect-ui-sdk/tooltip"
import { Schema } from "effect"
import { mountRoot, settled } from "../../effect/mount"
import * as classes from "./classes"
import { kitchenSink, type Env } from "./shell"
import { authors, type Variant } from "./variants"

const Message = UiSchema.TaggedEnum({
  Opened: { open: Schema.Boolean },
})
type Message = typeof Message.Type
type H = Html.H<Message>
type Parts = Parameters<NonNullable<Parameters<typeof HoverCard>[1]["view"]>>[0]

function body(
  h: H,
  variant: Variant,
  name: string
): Array<View.Input<Message, any>> {
  const heading = h.div
    .key("heading")
    .class("flex items-center gap-3")
    .children(
      h.div
        .class(classes.avatar)
        .attr("aria-hidden", "true")
        .children(name.slice(0, 1).toUpperCase()),
      h.div.children(
        h.div.class(classes.name).children(name),
        h.div.class(classes.handle).children(`@${name}`)
      )
    )
  const bio = h.p
    .key("bio")
    .class(classes.bio)
    .children(variant.note ?? "Writes about headless components.")
  if (variant.body === "text") {
    return [heading, bio]
  }
  if (variant.body === "long") {
    return [
      heading,
      ...Array.from({ length: 30 }, (_, index) =>
        h.p.key(String(index)).children(`Line ${index + 1}`)
      ),
    ]
  }
  if (variant.body === "tooltip") {
    const tip = { sideOffset: 6 }
    return [
      heading,
      bio,
      h.div
        .key("actions")
        .class("mt-3")
        .children(
          Tooltip(h, {
            props: { delay: 100 },
            view: (tooltip) =>
              contents(h).children(
                tooltip
                  .trigger(h.button)
                  .class(classes.button)
                  .children("Follow"),
                tooltip.present("content", tip)
                  ? tooltip
                      .content(h.div, tip)
                      .class(classes.tooltip)
                      .children(`Get updates from @${name}`)
                  : null
              ),
          })
        ),
    ]
  }
  return [
    heading,
    bio,
    h.div
      .key("actions")
      .class("mt-3 flex items-center gap-3")
      .children(
        h.a
          .attr("href", `#${name}`)
          .class(classes.link)
          .children("View profile"),
        h.button.class(classes.button).children("Follow")
      ),
  ]
}

function content(h: H, card: Parts, variant: Variant, env: Env) {
  const props = {
    sideOffset: 8,
    ...variant.content,
    ...(env.anchor && { anchor: env.anchor }),
  }
  if (!card.present("content", props)) {
    return null
  }
  return card
    .content(h.div.key("content"), props)
    .class(classes.content(variant.animation, variant.body === "long"))
    .children(
      variant.arrow !== false
        ? card.arrow(h.div.key("arrow")).class(classes.arrow)
        : null,
      ...body(
        h,
        variant,
        variant.controller
          ? String(card.stateOf("content", props).payload ?? "nobody")
          : variant.id
      )
    )
}

function variantHoverCard(variant: Variant, env: Env) {
  return Html.component({
    name: "VariantHoverCard",
    model: Schema.Boolean,
    message: Message,
  }).make({
    init: () => false,
    update: (_$, message) =>
      Message.match(message, { Opened: ({ open }) => open }),
    view: (h, open) => {
      const root = {
        ...variant.options,
        ...(env.container && { container: env.container }),
        ...(variant.controlled && { open }),
        onOpenChange: (next: boolean, details: { reason: string }) =>
          env.log(`openChange ${next} (${details.reason})`),
        onOpenChangeComplete: (next: boolean) =>
          env.log(`openChangeComplete ${next}`),
      }
      const emitted = (event: {
        _tag: string
        args: ReadonlyArray<unknown>
      }) =>
        event._tag === "OpenChange" && variant.controlled
          ? Message.Opened({ open: event.args[0] as boolean })
          : undefined
      if (variant.controller) {
        return h.div.class("flex gap-3").children(
          ...authors.map((author) =>
            ConnectedHoverCard(h, {
              key: author,
              props: { controller: env.controller! },
              view: (remote) =>
                remote
                  .trigger(h.a, { payload: author })
                  .attr("href", `#${author}`)
                  .class(classes.trigger)
                  .children(`@${author}`),
            })
          ),
          HoverCard(h, {
            key: "hover-card",
            props: { ...root, controller: env.controller } as never,
            onEmit: emitted,
            view: (card) =>
              contents(h).children(content(h, card, variant, env)),
          })
        )
      }
      return h.div.class("flex items-center gap-3").children(
        HoverCard(h, {
          key: "hover-card",
          props: root as never,
          onEmit: emitted,
          view: (card) =>
            contents(h).children(
              card
                .trigger(h.a.key("trigger"))
                .attr("href", `#${variant.id}`)
                .class(classes.trigger)
                .children(variant.trigger ?? `@${variant.id}`),
              content(h, card, variant, env)
            ),
        }),
        variant.controlled
          ? h.label
              .key("open")
              .class("flex items-center gap-1.5 text-xs text-neutral-600")
              .children(
                h.input
                  .attr("type", "checkbox")
                  .prop("checked", open)
                  .on("change", ({ checked }) => Message.Opened({ open: checked })),
                "open"
              )
          : null
      )
    },
  })
}

async function mount(root: HTMLElement) {
  kitchenSink(root, "effect" as never, (slot, variant, env) => {
    mountRoot(variantHoverCard(variant, env), slot)
  })
  await settled()
}

export { mount }
