import { UiSchema, type View } from "effect/ui"
import { Html } from "effect/ui/html"
import { Field, fieldControlId } from "@danielterwiel/effect-ui-sdk/field"
import {
  createSliderController,
  Slider,
} from "@danielterwiel/effect-ui-sdk/slider"
import { Schema } from "effect"
import { mountRoot, settled } from "../../effect/mount"
import { classes as c } from "./classes"
import { renderShell, type Log } from "./shell"
import {
  describe,
  formats,
  thumbLabel,
  thumbsOf,
  type Variant,
} from "./variants"

const SliderValue = Schema.Union([Schema.Number, Schema.Array(Schema.Number)])

const Message = UiSchema.TaggedEnum({
  Valued: { value: SliderValue },
})
type Message = typeof Message.Type
type H = Html.H<Message>

function card(variant: Variant, log: Log) {
  const options = (variant.options ?? {}) as Record<string, any>
  const controller = createSliderController()
  const { defaultValue, ...rest } = options
  const onValueChange = (
    next: number | number[],
    details: { reason: string; thumb: number }
  ) =>
    log.change(`${describe(next)} (${details.reason}, thumb ${details.thumb})`)
  const onValueCommit = (next: number | number[], details: { reason: string }) =>
    log.commit(`${describe(next)} (${details.reason})`)

  const control = (
    h: H,
    value: number | number[],
    inField?: Record<string, unknown>
  ): Array<View.Input<Message, any>> => [
    Slider(h, {
      key: "slider",
      props: {
        ...rest,
        ...inField,
        ...(variant.controlled ? { value } : { defaultValue }),
        format: variant.format && formats[variant.format],
        form: variant.place === "outside" ? variant.id : undefined,
        controller: variant.controller ? controller : undefined,
        onValueChange,
        onValueCommit,
      } as never,
      onEmit: (event) =>
        event._tag === "ValueChange"
          ? Message.Valued({ value: event.args[0] as number | number[] })
          : undefined,
      view: (slider) =>
        slider
          .root(h.div)
          .class(c.root)
          .children(
            slider
              .value(h.output)
              .class(c.value)
              .children(
                variant.custom
                  ? `Between ${slider.stateOf("value").text}`
                  : slider.stateOf("value").text
              ),
            slider
              .control(h.div)
              .class(c.control)
              .children(
                slider
                  .track(h.div)
                  .class(c.track)
                  .children(
                    slider.indicator(h.div).class(c.indicator),
                    ...Array.from({ length: thumbsOf(variant) }, (_, index) => {
                      const thumb = { index, id: String(index) }
                      return slider
                        .thumb(h.div.key(String(index)), thumb)
                        .class(c.thumb)
                        .children(
                          variant.custom
                            ? h.span
                                .class(c.bubble)
                                .children(
                                  String(
                                    slider.stateOf("thumb", thumb).thumbValue
                                  )
                                )
                            : null,
                          slider
                            .thumbInput(h.input, thumb)
                            .attr("aria-label", thumbLabel(variant, index))
                        )
                    })
                  )
              ),
            slider.input(h.input)
          ),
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
            variant.controller
              ? h.button
                  .key("focus")
                  .attr("type", "button")
                  .class(c.button)
                  .on("click", () => {
                    controller.focus(thumbsOf(variant) - 1)
                    return undefined
                  })
                  .children("Focus last thumb")
              : null
          )
      : null,
  ]

  return Html.component({
    name: "Card",
    model: SliderValue,
    message: Message,
  }).make({
    init: () => (options.defaultValue ?? 0) as number | number[],
    update: (_$, message) =>
      Message.match(message, { Valued: ({ value }) => value }),
    view: (h, model) => {
      const value = model as number | number[]
      let body: Array<View.Input<Message, any>> =
        variant.place === "field"
          ? [
              Field(h, {
                key: "field",
                props: { name: "level" },
                view: (field) =>
                  field
                    .root(h.div)
                    .class(c.form)
                    .children(
                      field.label(h.label).class(c.label).children("Level"),
                      ...control(h, value, {
                        name: "level",
                        thumbInputId: fieldControlId(field),
                      }),
                      field
                        .description(h.p)
                        .class(c.description)
                        .children("Where the level sits.")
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
            h.form.key("form").attr("id", variant.id).class(c.form).children(
              buttons
            ),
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
