import { UiSchema, type View } from "effect/ui"
import { Html } from "effect/ui/html"
import { Popover } from "@danielterwiel/effect-ui-sdk/popover"
import { contents } from "@danielterwiel/effect-ui-sdk/primitive"
import {
  ConnectedTooltip,
  Tooltip,
} from "@danielterwiel/effect-ui-sdk/tooltip"
import { Schema } from "effect"
import { mountRoot, settled } from "../../effect/mount"
import * as classes from "./classes"
import { kitchenSink, type Env } from "./shell"
import { rows, toolbar, type Variant } from "./variants"

const Message = UiSchema.TaggedEnum({
  Opened: { open: Schema.Boolean },
  Copied: { copied: Schema.Boolean },
})
type Message = typeof Message.Type
type H = Html.H<Message>
type Parts = Parameters<NonNullable<Parameters<typeof Tooltip>[1]["view"]>>[0]
type PopoverParts = Parameters<
  NonNullable<Parameters<typeof Popover>[1]["view"]>
>[0]

const Model = Schema.Struct({ open: Schema.Boolean, copied: Schema.Boolean })
type Model = typeof Model.Type

function content(
  h: H,
  t: Parts,
  variant: Variant,
  env: Env,
  children: string | ((payload: unknown) => string),
  shortcut = !!(variant.options?.shortcut || variant.partShortcut)
): View.Content<Message, any> | null {
  const props = {
    sideOffset: 6,
    ...variant.content,
    ...(env.anchor && { anchor: env.anchor }),
  }
  if (!t.present("content", props)) {
    return null
  }
  const keys = { shortcut: variant.partShortcut }
  return t
    .content(h.div, props)
    .class(classes.content(variant.animation))
    .children(
      variant.arrow !== false ? t.arrow(h.div).class(classes.arrow) : null,
      typeof children === "function"
        ? children(t.stateOf("content", props).payload)
        : children,
      shortcut
        ? t
            .shortcut(h.span, keys)
            .class(classes.shortcut)
            .children(t.stateOf("shortcut", keys).text)
        : null
    )
}

function trigger(
  h: H,
  t: Parts,
  variant: Variant,
  press: () => Message | undefined,
  popover?: PopoverParts
) {
  if (variant.compose === "link") {
    return t
      .trigger(h.a)
      .attr("href", "#docs")
      .class(classes.link)
      .on("click", press)
      .children(variant.trigger)
  }
  if (popover) {
    return t
      .trigger(popover.trigger(h.button))
      .class(classes.trigger)
      .children(variant.trigger)
  }
  return t
    .trigger(h.button)
    .class(variant.icon ? classes.iconTrigger : classes.trigger)
    .attrs({
      ...(variant.label !== undefined && { "aria-label": variant.label }),
      ...(variant.ariaDisabled && { "aria-disabled": "true" }),
    })
    .on("click", press)
    .children(
      variant.icon
        ? h.span.attr("aria-hidden", "true").children(variant.trigger)
        : (variant.trigger ?? "Hover me")
    )
}

function variantTooltip(variant: Variant, env: Env) {
  return Html.component({
    name: "VariantTooltip",
    model: Model,
    message: Message,
  }).make({
    init: () => ({ open: false, copied: false }),
    update: ($, message) =>
      Message.match(message, {
        Opened: ({ open }) => $.evolve({ open }),
        Copied: ({ copied }) =>
          $.model.copied === copied ? $.model : $.evolve({ copied }),
      }),
    view: (h, model) => {
      const root = {
        ...variant.options,
        ...(env.container && { container: env.container }),
        ...(variant.controlled && { open: model.open }),
        onOpenChange: (next: boolean, details: { reason: string }) =>
          env.log(`openChange ${next} (${details.reason})`),
        onOpenChangeComplete: (next: boolean) =>
          env.log(`openChangeComplete ${next}`),
      }
      const emitted = (event: {
        _tag: string
        args: ReadonlyArray<unknown>
      }) => {
        if (event._tag === "OpenChange" && variant.controlled) {
          return Message.Opened({ open: event.args[0] as boolean })
        }
        if (
          event._tag === "OpenChangeComplete" &&
          !event.args[0] &&
          model.copied
        ) {
          return Message.Copied({ copied: false })
        }
        return undefined
      }
      const text = model.copied ? "Copied" : (variant.text ?? variant.title)
      const press = () => {
        if (variant.ariaDisabled) {
          env.log("press ignored, aria-disabled")
          return undefined
        }
        env.log("press")
        return variant.copy ? Message.Copied({ copied: true }) : undefined
      }

      if (variant.compose === "toolbar") {
        return h.div
          .attrs({ role: "toolbar", "aria-label": "Formatting" })
          .class(classes.toolbar)
          .children(
            ...toolbar.map((item) =>
              Tooltip(h, {
                key: item.text,
                props: { ...root, shortcut: item.shortcut },
                onEmit: emitted,
                view: (t) =>
                  contents(h).children(
                    t
                      .trigger(h.button)
                      .class(classes.toolbarButton)
                      .children(
                        h.span.attr("aria-hidden", "true").children(item.icon)
                      ),
                    content(h, t, variant, env, item.text, !!item.shortcut)
                  ),
              })
            )
          )
      }

      if (variant.controller) {
        return h.div.class("flex gap-2").children(
          ...rows.map((row) =>
            ConnectedTooltip(h, {
              key: row,
              props: { controller: env.controller! },
              view: (remote) =>
                remote
                  .trigger(h.button, { payload: row })
                  .class(classes.trigger)
                  .children(row),
            })
          ),
          Tooltip(h, {
            key: "tooltip",
            props: { ...root, controller: env.controller },
            onEmit: emitted,
            view: (t) =>
              contents(h).children(
                content(
                  h,
                  t,
                  variant,
                  env,
                  (payload) => `Open ${payload ?? "nothing"}`
                )
              ),
          })
        )
      }

      if (variant.compose === "in-popover") {
        const more = { sideOffset: 8 }
        return Popover(h, {
          props: { ...(env.container && { container: env.container }) },
          view: (popover) =>
            contents(h).children(
              popover
                .trigger(h.button)
                .class(classes.trigger)
                .children(variant.trigger),
              popover.present("content", more)
                ? popover
                    .content(h.div, more)
                    .class(classes.popover)
                    .children(
                      popover
                        .title(h.h2)
                        .class(classes.popoverTitle)
                        .children("Formatting"),
                      Tooltip(h, {
                        props: root,
                        onEmit: emitted,
                        view: (t) =>
                          h.div
                            .class("flex gap-2")
                            .children(
                              t
                                .trigger(h.button)
                                .class(classes.button)
                                .children("Help"),
                              content(
                                h,
                                t,
                                variant,
                                env,
                                "Opens the help center"
                              ),
                              popover
                                .close(h.button)
                                .class(classes.button)
                                .children("Close")
                            ),
                      })
                    )
                : null
            ),
        })
      }

      const controlled = variant.controlled
        ? h.label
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

      const tooltip = (popover?: PopoverParts) =>
        Tooltip(h, {
          props: root,
          onEmit: emitted,
          view: (t) => {
            const more = { sideOffset: 8 }
            return h.div
              .class("flex items-center gap-3")
              .children(
                trigger(h, t, variant, press, popover),
                content(h, t, variant, env, text),
                popover?.present("content", more)
                  ? popover
                      .content(h.div, more)
                      .class(classes.popover)
                      .children(
                        popover
                          .title(h.h2)
                          .class(classes.popoverTitle)
                          .children("Profile settings"),
                        popover
                          .close(h.button)
                          .class(classes.button)
                          .children("Close")
                      )
                  : null,
                controlled
              )
          },
        })

      return variant.compose === "popover-trigger"
        ? Popover(h, {
            props: {
              ...(env.container && { container: env.container }),
              onOpenChange: (next: boolean, details: { reason: string }) =>
                env.log(`popover openChange ${next} (${details.reason})`),
            },
            view: (popover) => tooltip(popover),
          })
        : tooltip()
    },
  })
}

async function mount(root: HTMLElement) {
  kitchenSink(root, "effect" as never, (slot, variant, env) => {
    mountRoot(variantTooltip(variant, env), slot)
  })
  await settled()
}

export { mount }
