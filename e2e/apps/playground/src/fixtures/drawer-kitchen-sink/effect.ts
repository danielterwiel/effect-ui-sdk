import { UiSchema, type View } from "effect/ui"
import { Html } from "effect/ui/html"
import {
  ConnectedDrawer,
  Drawer,
  type SnapPoint,
} from "@danielterwiel/effect-ui-sdk/drawer"
import { contents } from "@danielterwiel/effect-ui-sdk/primitive"
import { Schema } from "effect"
import { mountRoot, settled } from "../../effect/mount"
import * as classes from "./classes"
import {
  kitchenSink,
  openChangeMessage,
  refuses,
  snapPointChangeMessage,
  snapPointsOf,
  type Env,
} from "./shell"
import { flakyAction, type Variant } from "./variants"

const Model = Schema.Struct({
  open: Schema.Boolean,
  snapPoint: Schema.Any,
})
type Model = typeof Model.Type

const Message = UiSchema.TaggedEnum({
  Opened: { open: Schema.Boolean },
  Snapped: { snapPoint: Schema.Any },
})
type Message = typeof Message.Type
type H = Html.H<Message>

function body(
  h: H,
  variant: Variant,
  env: Env
): Array<View.Input<Message, any>> {
  if (variant.body === "scroll") {
    return [
      h.ul
        .key("scroll")
        .class(classes.scroll)
        .attrs({ "aria-label": "Activity", tabindex: "0" })
        .children(
          ...Array.from({ length: 40 }, (_, index) =>
            h.li
              .key(String(index))
              .class(classes.scrollItem)
              .children(`Day ${index + 1}`)
          )
        ),
    ]
  }
  if (variant.body === "tall") {
    return Array.from({ length: 60 }, (_, index) =>
      h.p.key(`paragraph-${index}`).children(`Paragraph ${index + 1}`)
    )
  }
  if (variant.body === "form") {
    return [
      h.div
        .key("form")
        .class("flex flex-col gap-3")
        .children(
          h.label
            .class(classes.field)
            .children("Name", h.input.class(classes.input).attr("value", "Ada")),
          h.label
            .class(classes.field)
            .children(
              "Email",
              h.input.class(classes.input).attr("type", "email")
            ),
          h.label
            .class(classes.field)
            .children("Notes", h.textarea.class(classes.textarea))
        ),
    ]
  }
  if (variant.body === "snap-buttons") {
    return [
      h.div
        .key("snap")
        .class(classes.snapButtons)
        .children(
          ...snapPointsOf(variant).map((point) =>
            h.button
              .key(String(point))
              .class(classes.button)
              .on("click", () => {
                if (variant.controlled?.snapPoint) {
                  return Message.Snapped({ snapPoint: point })
                }
                env.controller.setSnapPoint(point)
                return undefined
              })
              .children(String(point))
          )
        ),
    ]
  }
  return []
}

function nested(
  h: H,
  variant: Variant,
  depth: number,
  env: Env
): View.Content<Message> {
  const level = (variant.nested ?? 0) - depth + 2
  return Drawer(h, {
    key: `level-${level}`,
    props: {
      side: variant.options?.side,
      onOpenChange: (
        next: boolean,
        details: { reason: string; returnValue?: string }
      ) => env.log(`level ${level} ${openChangeMessage(next, details)}`),
    } as never,
    view: (drawer) => {
      const content = drawer.present("content")
        ? drawer
            .content(h.div)
            .class(classes.content())
            .children(
              drawer
                .handle(h.button)
                .class(classes.handle)
                .attr("aria-label", "Resize"),
              h.div
                .class(classes.header)
                .children(
                  drawer
                    .title(h.h2)
                    .class(classes.title)
                    .children(`Level ${level}`),
                  drawer
                    .description(h.p)
                    .class(classes.description)
                    .children("The one beneath scales back.")
                ),
              h.div
                .class(classes.actions)
                .children(
                  depth > 1 ? nested(h, variant, depth - 1, env) : null,
                  drawer
                    .close(h.button.key("close"))
                    .class(classes.button)
                    .children("Close")
                )
            )
        : null
      return contents(h).children(
        drawer
          .trigger(h.button)
          .class(classes.trigger)
          .children(`Open level ${level}`),
        drawer.present("backdrop")
          ? drawer.backdrop(h.div.key("backdrop")).class(classes.backdrop)
          : null,
        content && drawer.present("viewport")
          ? drawer.viewport(h.div).key("content").children(content)
          : content?.key("content")
      )
    },
  })
}

function variantDrawer(variant: Variant, env: Env) {
  const { controlled } = variant
  const short = variant.body === "short"
  const saving = { value: "saved", action: flakyAction }
  const keyframes = variant.outlet && { keyframes: variant.outlet.keyframes }
  return Html.component({
    name: "VariantDrawer",
    model: Model,
    message: Message,
  }).make({
    init: (): Model => ({ open: false, snapPoint: snapPointsOf(variant)[0] }),
    update: ($, message) =>
      Message.match(message, {
        Opened: ({ open }) => $.evolve({ open }),
        Snapped: ({ snapPoint }) => $.evolve({ snapPoint }),
      }),
    view: (h, model) =>
      h.div.class("contents").children(
        h.div
          .key("row")
          .class("flex w-full flex-wrap items-center gap-3")
          .children(
            Drawer(h, {
              key: "drawer",
              props: {
                ...variant.options,
                controller: env.controller,
                ...(env.container && { container: env.container }),
                ...(controlled?.open && { open: model.open }),
                ...(controlled?.snapPoint && { snapPoint: model.snapPoint }),
                onOpenChange: (
                  next: boolean,
                  details: { reason: string; returnValue?: string }
                ) => env.log(openChangeMessage(next, details)),
                onOpenChangeComplete: (next: boolean) =>
                  env.log(`openChangeComplete ${next}`),
                onSnapPointChange: (
                  point: SnapPoint,
                  details: { reason: string; cancel: () => void }
                ) => {
                  const refused = refuses(variant, point)
                  if (refused) {
                    details.cancel()
                  }
                  env.log(snapPointChangeMessage(point, details, refused))
                },
                onDismissAttempt: (details: { reason: string }) =>
                  env.log(`dismissAttempt (${details.reason})`),
              } as never,
              onEmit: (event) => {
                if (event._tag === "OpenChange" && controlled?.open) {
                  return Message.Opened({ open: event.args[0] as boolean })
                }
                if (event._tag === "SnapPointChange" && controlled?.snapPoint) {
                  return Message.Snapped({ snapPoint: event.args[0] })
                }
                return undefined
              },
              view: (drawer) => {
                const content = drawer.present("content", variant.content)
                  ? drawer
                      .content(h.div, variant.content)
                      .class(classes.content(variant.size))
                      .children(
                        short
                          ? null
                          : drawer
                              .handle(h.button.key("handle"))
                              .class(classes.handle)
                              .attr("aria-label", "Resize"),
                        h.div
                          .key("header")
                          .class(classes.header)
                          .children(
                            drawer
                              .title(h.h2)
                              .class(classes.title)
                              .children(variant.title),
                            short
                              ? null
                              : drawer
                                  .description(h.p)
                                  .class(classes.description)
                                  .children(variant.note ?? "A drawer.")
                          ),
                        ...body(h, variant, env),
                        h.div
                          .key("actions")
                          .class(classes.actions)
                          .children(
                            variant.nested
                              ? nested(h, variant, variant.nested, env)
                              : null,
                            variant.action
                              ? drawer
                                  .close(h.button.key("save"), saving)
                                  .class(classes.primary)
                                  .children(
                                    drawer.stateOf("close", saving).pending
                                      ? "Saving…"
                                      : drawer.stateOf("close", saving).error
                                        ? "Retry"
                                        : "Save"
                                  )
                              : null,
                            drawer
                              .close(h.button.key("close"))
                              .class(classes.button)
                              .children("Close")
                          )
                      )
                  : null
                return contents(h).children(
                  drawer
                    .trigger(h.button)
                    .class(classes.trigger)
                    .children(variant.trigger ?? "Open"),
                  keyframes && variant.outlet?.inside
                    ? drawer
                        .outlet(h.div.key("outlet"), keyframes)
                        .class(classes.outlet)
                        .children("Page behind")
                    : null,
                  drawer.present("backdrop")
                    ? drawer
                        .backdrop(h.div.key("backdrop"))
                        .class(classes.backdrop)
                    : null,
                  content && drawer.present("viewport")
                    ? drawer.viewport(h.div).key("content").children(content)
                    : content?.key("content")
                )
              },
            }),
            controlled?.open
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
              : null,
            controlled?.snapPoint
              ? h.span
                  .key("snap-point")
                  .class("text-xs text-neutral-600")
                  .children(`snapPoint=${JSON.stringify(model.snapPoint)}`)
              : null
          ),
        keyframes && !variant.outlet?.inside
          ? ConnectedDrawer(h, {
              key: "outlet",
              props: { controller: env.controller },
              view: (remote) =>
                remote
                  .outlet(h.div, keyframes)
                  .class(classes.outlet)
                  .children("Page behind"),
            })
          : null
      ),
  })
}

async function mount(root: HTMLElement) {
  kitchenSink(root, "effect" as never, (slot, variant, env) => {
    mountRoot(variantDrawer(variant, env), slot)
  })
  await settled()
}

export { mount }
