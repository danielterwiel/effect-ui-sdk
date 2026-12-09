import { UiSchema, type View } from "effect/ui"
import { Html } from "effect/ui/html"
import { Field, fieldControlId } from "@danielterwiel/effect-ui-sdk/field"
import {
  ConnectedNumberInput,
  createNumberInputController,
  NumberInput,
} from "@danielterwiel/effect-ui-sdk/number-input"
import { Schema } from "effect"
import { mountRoot, settled } from "../../effect/mount"
import { classes as c } from "./classes"
import { renderShell, type Log } from "./shell"
import { describe, formats, type Variant } from "./variants"

const NumberValue = Schema.NullOr(Schema.Number)

const Message = UiSchema.TaggedEnum({
  Valued: { value: NumberValue },
})
type Message = typeof Message.Type
type H = Html.H<Message>

function card(variant: Variant, log: Log) {
  const options = (variant.options ?? {}) as Record<string, any>
  const controller = createNumberInputController()
  const { defaultValue, ...rest } = options
  const inField = variant.place === "field"
  const scrub = variant.scrub
  const vertical = scrub?.orientation === "vertical"
  const scrubProps = {
    orientation: scrub?.orientation,
    pixelsPerStep: scrub?.pixelsPerStep,
  }
  const onValueChange = (next: number | null, details: { reason: string }) =>
    log.change(`${describe(next)} (${details.reason})`)
  const onValueCommit = (next: number | null, details: { reason: string }) =>
    log.commit(`${describe(next)} (${details.reason})`)
  const act = (run: () => unknown) => () => {
    run()
    return undefined
  }

  const control = (
    h: H,
    value: number | null,
    field?: Record<string, unknown>
  ): Array<View.Input<Message, any>> => [
    scrub?.outside
      ? ConnectedNumberInput(h, {
          key: "scrub",
          props: { controller },
          view: (remote) =>
            remote
              .scrubArea(h.span, scrubProps)
              .class(c.scrub)
              .children(vertical ? "↕ Drag" : "↔ Drag"),
        })
      : null,
    NumberInput(h, {
      key: "number-input",
      props: {
        ...rest,
        ...field,
        ...(variant.controlled ? { value } : { defaultValue }),
        format: variant.format && formats[variant.format],
        form: variant.place === "outside" ? variant.id : undefined,
        controller:
          variant.controller || scrub?.outside ? controller : undefined,
        onValueChange,
        onValueCommit,
      } as never,
      onEmit: (event) =>
        event._tag === "ValueChange"
          ? Message.Valued({ value: event.args[0] as number | null })
          : undefined,
      view: (input) => {
        const cursor = input.present("scrub-area-cursor")
          ? input
              .scrubAreaCursor(h.span.key("cursor"))
              .class(c.cursor)
              .children(vertical ? "↕" : "↔")
          : null
        return input
          .root(h.div)
          .class(c.root)
          .children(
            scrub && !scrub.outside
              ? input
                  .scrubArea(h.span.key("scrub"), scrubProps)
                  .class(c.scrub)
                  .children(vertical ? "↕ Drag" : "↔ Drag", cursor)
              : null,
            input
              .group(h.div.key("group"))
              .class(c.group)
              .children(
                input
                  .decrement(h.button)
                  .class(c.step)
                  .attr("aria-label", "Decrease")
                  .children("−"),
                input
                  .control(h.input)
                  .class(c.input)
                  .attr("aria-label", inField ? undefined : "Amount"),
                input
                  .increment(h.button)
                  .class(c.step)
                  .attr("aria-label", "Increase")
                  .children("+")
              ),
            scrub?.outside ? cursor : null,
            input.hiddenInput(h.input.key("hidden"))
          )
      },
    }),
    variant.controlled
      ? h.span
          .key("value")
          .class(c.description)
          .children(`value: ${describe(value)}`)
      : null,
    variant.presets
      ? h.div
          .key("presets")
          .class(c.row)
          .children(
            ...variant.presets.map((preset) =>
              h.button
                .key(describe(preset))
                .attr("type", "button")
                .class(c.button)
                .on("click", () => {
                  if (variant.controller) {
                    controller.setValue(preset)
                    return undefined
                  }
                  return Message.Valued({ value: preset })
                })
                .children(`Set ${describe(preset)}`)
            ),
            ...(variant.controller
              ? [
                  h.button
                    .key("decrement")
                    .attr("type", "button")
                    .class(c.button)
                    .on(
                      "click",
                      act(() => controller.decrement())
                    )
                    .children("Decrement"),
                  h.button
                    .key("increment")
                    .attr("type", "button")
                    .class(c.button)
                    .on(
                      "click",
                      act(() => controller.increment({ large: true }))
                    )
                    .children("Increment large"),
                  h.button
                    .key("focus")
                    .attr("type", "button")
                    .class(c.button)
                    .on(
                      "click",
                      act(() => controller.focus())
                    )
                    .children("Focus"),
                ]
              : [])
          )
      : null,
  ]

  return Html.component({
    name: "Card",
    model: NumberValue,
    message: Message,
  }).make({
    init: () => (options.defaultValue ?? null) as number | null,
    update: (_$, message) =>
      Message.match(message, { Valued: ({ value }) => value }),
    view: (h, value) => {
      const error = { value: "quantity-error" }
      let body: Array<View.Input<Message, any>> = inField
        ? [
            Field(h, {
              key: "field",
              props: { name: "quantity" },
              view: (field) =>
                field
                  .root(h.div)
                  .class(c.form)
                  .children(
                    field.label(h.label).class(c.label).children("Quantity"),
                    ...control(h, value, {
                      name: "quantity",
                      controlId: fieldControlId(field),
                    }),
                    field
                      .description(h.p.key("description"))
                      .class(c.description)
                      .children("How many to order."),
                    field.present("error", error)
                      ? field
                          .error(h.div.key("error"), error)
                          .class(c.error)
                          .children(field.stateOf("error", error).message)
                      : null
                  ),
            }),
          ]
        : control(h, value)
      if (variant.place === "fieldset") {
        body = [h.fieldset.key("place").attr("disabled", "").children(...body)]
      }
      if (variant.place === "rtl") {
        body = [h.div.key("place").attr("dir", "rtl").children(...body)]
      }
      if (variant.place === "transformed") {
        body = [h.div.key("place").class(c.transformed).children(...body)]
      }
      const buttons = h.div
        .key("buttons")
        .class(c.row)
        .children(
          h.button.class(c.button).children("Save"),
          h.button.attr("type", "reset").class(c.button).children("Reset")
        )
      if (variant.place === "outside") {
        return h.div
          .class("contents")
          .children(
            h.form
              .key("form")
              .attr("id", variant.id)
              .class(c.form)
              .children(buttons),
            ...body
          )
      }
      return h.form
        .attr("id", variant.id)
        .class(c.form)
        .children(...body, buttons)
    },
  })
}

async function mount(root: HTMLElement) {
  renderShell(root, "effect" as never, (slot, variant, log) => {
    mountRoot(card(variant, log), slot)
  })
  await settled()
}

export { mount }
