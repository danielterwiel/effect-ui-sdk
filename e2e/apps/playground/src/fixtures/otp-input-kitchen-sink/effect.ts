import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import {
  createOTPInputController,
  OTPInput,
} from "@danielterwiel/effect-ui-sdk/otp-input"
import { Schema } from "effect"
import { listening } from "../../effect/listen"
import { mountRoot, settled } from "../../effect/mount"
import * as classes from "./classes"
import { kitchenSink, type Env } from "./shell"
import {
  groupStarts,
  maxLengthOf,
  patterns,
  presets,
  type Variant,
} from "./variants"

const Message = UiSchema.TaggedEnum({
  Valued: { value: Schema.String },
  Changed: { value: Schema.String },
  Committed: { value: Schema.String },
})
type Message = typeof Message.Type

const Model = Schema.Struct({ value: Schema.String, invalid: Schema.Boolean })

function variantOTPInput(variant: Variant, env: Env) {
  const { defaultValue, ...options } = variant.options ?? {}
  const controller = variant.controller ? createOTPInputController() : undefined
  if (controller) {
    env.controls([
      ["setValue(123456)", () => controller.setValue("123456")],
      ["clear()", () => controller.clear()],
      ["focus()", () => controller.focus()],
      ["getValue()", () => controller.getValue()],
    ])
  }
  const starts = groupStarts(variant)
  const onValueChange = (
    next: string,
    details: { reason: string; cancel: () => void }
  ) => {
    if (variant.cancel && next.includes(variant.cancel)) {
      return details.cancel()
    }
    env.log(`valueChange "${next}" (${details.reason})`)
  }
  const onValueCommit = (next: string) => env.log(`complete "${next}"`)
  return Html.component({
    name: "VariantOTPInput",
    model: Model,
    message: Message,
  }).make({
    init: () => ({ value: defaultValue ?? "", invalid: !!variant.invalid }),
    update: ($, message) =>
      Message.match(message, {
        Valued: ({ value }) => $.evolve({ value }),
        Changed: ({ value }) =>
          $.evolve({
            ...(variant.controlled && {
              value:
                variant.controlled === "uppercase"
                  ? value.toUpperCase()
                  : value,
            }),
            ...(variant.verify && { invalid: false }),
          }),
        Committed: ({ value }) =>
          variant.verify
            ? $.evolve({ invalid: value !== variant.verify })
            : $.model,
      }),
    view: (h, model) => {
      const otp = OTPInput(h, {
        props: {
          ...options,
          ...(variant.controlled ? { value: model.value } : { defaultValue }),
          maxLength: maxLengthOf(variant),
          pattern: variant.pattern && patterns[variant.pattern],
          ...(controller && { controller }),
          debug: variant.debug,
          onValueChange,
          onValueCommit,
        } as never,
        onEmit: (event) =>
          event._tag === "ValueChange"
            ? Message.Changed({ value: event.args[0] as string })
            : event._tag === "ValueCommit"
              ? Message.Committed({ value: event.args[0] as string })
              : undefined,
        view: (input) =>
          input
            .root(h.div)
            .class(classes.root)
            .children(
              ...variant.groups.flatMap((size, group) => [
                group > 0
                  ? input
                      .separator(h.div.key(`separator-${group}`))
                      .class(classes.separator)
                      .children("-")
                  : null,
                input
                  .group(h.div.key(`group-${group}`))
                  .class(classes.group)
                  .children(
                    ...Array.from({ length: size }, (_, offset) => {
                      const index = starts[group]! + offset
                      const slot = { index, id: String(index) }
                      const char = input.stateOf("slot", slot).char
                      return input
                        .slot(h.div.key(slot.id), slot)
                        .class(classes.slot)
                        .children(variant.masked ? (char ? "•" : "") : char)
                    })
                  ),
              ]),
              input.control(h.input).attrs({
                "aria-label": "Verification code",
                "aria-invalid": model.invalid ? "true" : undefined,
              })
            ),
      })
      if (variant.place === "fieldset") {
        return h.fieldset.attr("disabled", "").children(otp)
      }
      if (!variant.form) {
        return otp
      }
      return h.form
        .class(classes.form)
        .on("submit", ({ entries }) => {
          env.log(
            `submit ${
              new URLSearchParams(
                entries.map(([name, value]) => [name, value])
              ).toString() || "(nothing)"
            }`
          )
          return undefined
        })
        .on("reset", () => {
          env.log("reset")
          return undefined
        })
        .onMount(
          listening(
            "invalid",
            (event) =>
              env.log(
                `invalid: ${(event.target as HTMLInputElement).validationMessage}`
              ),
            { capture: true }
          )
        )
        .children(
          otp,
          h.div
            .class(classes.row)
            .children(
              h.button.class(classes.button).children("Submit"),
              h.button
                .attr("type", "reset")
                .class(classes.button)
                .children("Reset")
            )
        )
    },
  })
}

async function mount(root: HTMLElement) {
  kitchenSink(root, "effect" as never, (slot, variant, env) => {
    const mounted = mountRoot<typeof Model.Type, Message>(
      variantOTPInput(variant, env),
      slot
    )
    if (!variant.controller && variant.controlled) {
      env.controls(
        presets[variant.controlled].map(([label, next]) => [
          label,
          () => mounted.send(Message.Valued({ value: next })),
        ])
      )
    }
  })
  await settled()
}

export { mount }
