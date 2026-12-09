import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Progress } from "@danielterwiel/effect-ui-sdk/progress"
import { Schema } from "effect"
import { mountRoot, settled } from "../../effect/mount"
import * as classes from "./classes"
import { kitchenSink } from "./shell"
import { formats, progressSteps, valueLabels, type Variant } from "./variants"

const Value = Schema.NullOr(Schema.Number)

const Message = UiSchema.TaggedEnum({
  Stepped: { value: Value },
})
type Message = typeof Message.Type

const rich = (variant: Variant) => ({
  ...(variant.format && { format: formats[variant.format] }),
  ...(variant.valueLabel && {
    getValueLabel: valueLabels[variant.valueLabel],
  }),
})

function variantProgress(variant: Variant) {
  return Html.component({
    name: "VariantProgress",
    model: Value,
    message: Message,
  }).make({
    init: () => variant.options.value,
    update: (_, message) => message.value,
    view: (h, value) =>
      Progress(h, {
        props: { ...variant.options, ...rich(variant), value },
        view: (progress) => {
          const state = progress.stateOf("value")
          return progress
            .root(h.div)
            .class(classes.root)
            .children(
              progress
                .label(h.span)
                .class(classes.label)
                .children(variant.label),
              progress
                .value(h.span)
                .class(classes.value)
                .children(
                  variant.render
                    ? `${state.text || "…"} · ${state.status}`
                    : state.text
                ),
              progress
                .track(h.div)
                .class(classes.track)
                .children(
                  progress.indicator(h.div).class(classes.progressIndicator)
                )
            )
        },
      }),
  })
}

async function mount(root: HTMLElement) {
  kitchenSink(root, "effect" as never, (slot, variant, env) => {
    const mounted = mountRoot<number | null, Message>(
      variantProgress(variant),
      slot
    )
    if (!variant.steps) {
      return
    }
    let latest = variant.options.value
    env.controls(
      progressSteps.map(([label, step]) => [
        label,
        () => {
          latest = step(latest)
          mounted.send(Message.Stepped({ value: latest }))
          env.log(`value ${latest}`)
        },
      ])
    )
  })
  await settled()
}

export { mount }
