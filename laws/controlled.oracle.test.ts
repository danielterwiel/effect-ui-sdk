import { differs, oracleProperty, pass } from "@tanstack/oracles"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { mountProduction } from "effect-ui-harness/production.ts"
import fc from "fast-check"
import { Accordion } from "../src/accordion.ts"
import { Checkbox, CheckboxGroup } from "../src/checkbox.ts"
import { contents } from "../src/primitive.ts"
import { RadioGroup } from "../src/radio.ts"
import { Tabs } from "../src/tabs.ts"
import { find } from "./support.ts"

const withoutAnimations = (): Array<Animation> => []
Element.prototype.getAnimations ??= withoutAnimations

const settled = () => new Promise<void>((resolve) => setTimeout(resolve, 20))

const values = ["a", "b", "c", "d"] as const
type Value = (typeof values)[number]

const families = ["tabs", "radio group", "accordion", "checkbox group"] as const
type Family = (typeof families)[number]
const holdsSeveral = (family: Family): boolean => family === "accordion" || family === "checkbox group"

interface Plan {
  readonly family: Family
  readonly disabled: Value | "none"
  readonly clicks: ReadonlyArray<{ readonly value: Value; readonly accepted: boolean }>
}

interface Seen {
  readonly chosen: ReadonlyArray<string>
  readonly asked: number
}

const Message = UiSchema.TaggedEnum({
  Asked: { value: Schema.Array(Schema.String) },
  Answering: { accepts: Schema.Boolean }
})
const Model = Schema.Struct({ value: Schema.Array(Schema.String), accepts: Schema.Boolean, asked: Schema.Number })

const appFor = ({ family, disabled }: Plan) =>
  Html.component({ name: "ControlledLaw", model: Model, message: Message }).make({
    init: () => ({ value: ["a"], accepts: true, asked: 0 }),
    update: ($, message) =>
      Message.match(message, {
        Asked: ({ value }) => ({ ...$.model, asked: $.model.asked + 1, value: $.model.accepts ? value : $.model.value }),
        Answering: ({ accepts }) => ({ ...$.model, accepts })
      }),
    view: (h, model) => {
      const one = model.value[0] ?? null
      const several = [...model.value]
      const off = (value: Value) => value === disabled
      const control =
        family === "tabs"
          ? Tabs(h, {
              props: { value: one, activation: "manual" },
              onEmit: (event) => Message.Asked({ value: [String(event.args[0])] }),
              view: (parts) =>
                parts
                  .root(h.div)
                  .children(
                    parts
                      .list(h.div)
                      .children(
                        ...values.map((value) =>
                          parts.tab(h.button.key(value), { value, disabled: off(value) }).attr("data-testid", value).children(value)
                        )
                      )
                  )
            })
          : family === "radio group"
            ? RadioGroup(h, {
                props: { value: one },
                onEmit: (event) => Message.Asked({ value: [String(event.args[0])] }),
                view: (parts) =>
                  parts
                    .group(h.div)
                    .children(
                      ...values.map((value) => parts.root(h.button.key(value), { value, disabled: off(value) }).attr("data-testid", value))
                    )
              })
            : family === "accordion"
              ? Accordion(h, {
                  props: { value: several, multiple: true },
                  onEmit: (event) => (event._tag === "ValueChange" ? Message.Asked({ value: event.args[0] }) : undefined),
                  view: (parts) =>
                    parts
                      .root(h.div)
                      .children(
                        ...values.map((value) =>
                          parts
                            .item(h.div.key(value), { value, disabled: off(value) })
                            .children(parts.header(h.h3, { value }).children(parts.trigger(h.button, { value }).attr("data-testid", value)))
                        )
                      )
                })
              : CheckboxGroup(h, {
                  props: { value: several },
                  onEmit: (event) => Message.Asked({ value: event.args[0] }),
                  view: (group) =>
                    group.group(h.div).children(
                      ...values.map((value) =>
                        Checkbox(h, {
                          key: value,
                          props: { group: () => group.api, value, disabled: off(value) },
                          view: (box) => contents(h).children(box.root(h.button).attr("data-testid", value))
                        })
                      )
                    )
                })
      return h.section.children(
        h.output.children(String(model.asked)),
        h.button.attr("data-testid", "accept").on("click", () => Message.Answering({ accepts: true })),
        h.button.attr("data-testid", "refuse").on("click", () => Message.Answering({ accepts: false })),
        control
      )
    }
  })

const chosenAttribute: Record<Family, string> = {
  tabs: "aria-selected",
  "radio group": "aria-checked",
  accordion: "aria-expanded",
  "checkbox group": "aria-checked"
}

oracleProperty<Plan, ReadonlyArray<Seen>>({
  id: "controlled.choice",
  law: {
    statement:
      "For tabs, a radio group, an accordion and a checkbox group whose value the application holds, with or without a disabled item, and every sequence of clicks of which the application accepts some and refuses the others: after each click the page shows exactly the application's value; a click asks the application once, and not at all on a disabled item or on the item a one-value component already shows.",
    authority:
      "React's controlled components, as @ui-sdk/react documents `value`: the owner's value is what is shown, and a change it does not take is not shown.",
    limits: "Clicks only, four items, one component, jsdom. The value is read from the ARIA state of the items."
  },
  owns: ["src/create-parts.ts"],
  histories: {
    arbitrary: fc.record({
      family: fc.constantFrom(...families),
      disabled: fc.constantFrom<Plan["disabled"]>("none", "b", "c"),
      clicks: fc.array(fc.record({ value: fc.constantFrom(...values), accepted: fc.boolean() }), { minLength: 1, maxLength: 6 })
    }),
    runs: 24,
    fixedSeeds: [1],
    fixed: families.map((family) => ({
      name: `${family}: refused, accepted, disabled, again`,
      history: {
        family,
        disabled: "c" as const,
        clicks: [
          { value: "b" as const, accepted: false },
          { value: "b" as const, accepted: true },
          { value: "c" as const, accepted: true },
          { value: "b" as const, accepted: true }
        ]
      }
    }))
  },
  model: ({ family, disabled, clicks }) => {
    let shown = new Set<string>(["a"])
    let asked = 0
    return clicks.map(({ value, accepted }) => {
      const ignored = value === disabled || (!holdsSeveral(family) && shown.has(value))
      if (!ignored) {
        asked++
        if (accepted) {
          const kept = holdsSeveral(family) ? [...shown].filter((each) => each !== value) : []
          shown = new Set(shown.has(value) ? kept : [...kept, value])
        }
      }
      return { chosen: values.filter((each) => shown.has(each)), asked }
    })
  },
  driver: async (plan, observe) => {
    const app = await mountProduction(appFor(plan), {})
    await settled()
    const seen: Array<Seen> = []
    for (const { value, accepted } of plan.clicks) {
      find(app.container, accepted ? "accept" : "refuse").click()
      await settled()
      find(app.container, value).click()
      await settled()
      seen.push({
        chosen: values.filter((each) => find(app.container, each).getAttribute(chosenAttribute[plan.family]) === "true"),
        asked: Number(app.container.querySelector("output")?.textContent)
      })
    }
    await app.unmount()
    document.body.replaceChildren()
    observe("after every click", seen)
  },
  check: (_plan, observations, expected) => differs("after every click", "what is shown", observations[0]?.value, expected) ?? pass,
  calibrations: [
    {
      name: "a refused change is shown",
      law: "what is shown",
      history: { fixed: "tabs: refused, accepted, disabled, again" },
      corrupt: (trace) => trace.map((each) => ({ ...each, value: [{ chosen: ["b"], asked: 1 }] }))
    }
  ]
})
