import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Field, fieldControlId } from "@danielterwiel/effect-ui-sdk/field"
import {
  createPasswordInputController,
  PasswordInput,
} from "@danielterwiel/effect-ui-sdk/password-input"
import { Schema } from "effect"
import { mountRoot, settled } from "../../effect/mount"
import * as classes from "./classes"
import { kitchenSink, type Env } from "./shell"
import type { Variant } from "./variants"

const Message = UiSchema.TaggedEnum({
  Shown: { visible: Schema.Boolean },
})
type Message = typeof Message.Type
type H = Html.H<Message>

function eye(h: H) {
  return h.svg
    .attrs({
      "aria-hidden": "true",
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      "stroke-width": "2",
    })
    .class("size-4")
    .children(
      h.path.attrs({
        d: "M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z",
      }),
      h.circle.attrs({ cx: "12", cy: "12", r: "3" })
    )
}

function variantPasswordInput(variant: Variant, env: Env) {
  const { fieldDisabled, ...options } = (variant.options ?? {}) as Record<
    string,
    unknown
  >
  const controller = variant.controller
    ? createPasswordInputController()
    : undefined
  if (controller) {
    env.controls([
      ["toggleVisible()", () => controller.toggleVisible()],
      ["setVisible(true)", () => controller.setVisible(true)],
      ["isVisible()", () => controller.isVisible()],
      ['setValue("hunter22")', () => controller.setValue("hunter22")],
      ["getValue()", () => controller.getValue()],
      ["clear()", () => controller.clear()],
      ["focus()", () => controller.focus()],
    ])
  }
  const onValueChange = (value: string, details: { reason: string }) =>
    env.log(`valueChange "${value}" (${details.reason})`)
  const onVisibleChange = (
    next: boolean,
    details: { reason: string; source: string; cancel: () => void }
  ) => {
    if (variant.cancel) {
      return details.cancel()
    }
    env.log(`visibleChange ${next} (${details.reason}, ${details.source})`)
  }
  return Html.component({
    name: "VariantPasswordInput",
    model: Schema.Boolean,
    message: Message,
  }).make({
    init: () => false,
    update: (_$, message) =>
      Message.match(message, { Shown: ({ visible }) => visible }),
    view: (h, visible) => {
      const input = (inField?: Record<string, unknown>) =>
        PasswordInput(h, {
          key: "input",
          props: {
            ...options,
            ...inField,
            ...(variant.controlled && { visible }),
            ...(controller && { controller }),
            onValueChange,
            onVisibleChange,
          } as never,
          onEmit: (event) =>
            event._tag === "VisibleChange" && variant.controlled
              ? Message.Shown({ visible: event.args[0] as boolean })
              : undefined,
          view: (password) =>
            password
              .root(h.div)
              .class(classes.root)
              .children(
                password
                  .control(h.input)
                  .class(classes.input)
                  .attr("aria-label", variant.field ? undefined : "Password"),
                password
                  .toggle(variant.render === "span" ? h.span : h.button)
                  .class(classes.toggle)
                  .attr("aria-label", "Show password")
                  .children(eye(h))
              ),
        })
      if (variant.field) {
        return Field(h, {
          props: { disabled: !!fieldDisabled },
          view: (field) =>
            field
              .root(h.div)
              .class("flex flex-col gap-1.5")
              .children(
                field
                  .label(h.label)
                  .class(classes.label)
                  .children("Password"),
                input({
                  controlId: fieldControlId(field),
                  ...(!!fieldDisabled && { disabled: true }),
                }),
                field
                  .description(h.p)
                  .class(classes.description)
                  .children("At least 8 characters.")
              ),
        })
      }
      if (!variant.form) {
        return variant.id === "caps-lock"
          ? h.div
              .class("group flex flex-col gap-1")
              .children(
                input(),
                h.p.class(classes.capsLock).children("Caps Lock is on")
              )
          : input()
      }
      return h.form
        .class("flex flex-col items-start gap-2")
        .on("submit", ({ fields }) => {
          env.log(`submit password=${JSON.stringify(fields.password ?? null)}`)
          return undefined
        })
        .on("reset", () => {
          env.log("reset")
          return undefined
        })
        .children(
          input(),
          h.div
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
    mountRoot(variantPasswordInput(variant, env), slot)
  })
  await settled()
}

export { mount }
