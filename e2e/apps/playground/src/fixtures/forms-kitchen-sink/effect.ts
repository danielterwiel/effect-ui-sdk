import { createCheckboxController } from "@ui-sdk/core/checkbox"
import { createRadioGroupController } from "@ui-sdk/core/radio"
import { UiSchema, type View } from "effect/ui"
import { Html } from "effect/ui/html"
import { Checkbox, CheckboxGroup } from "@danielterwiel/effect-ui-sdk/checkbox"
import { Field } from "@danielterwiel/effect-ui-sdk/field"
import { RadioGroup } from "@danielterwiel/effect-ui-sdk/radio"
import { Switch } from "@danielterwiel/effect-ui-sdk/switch"
import { Schema } from "effect"
import { mountRoot, settled } from "../../effect/mount"
import { classes as c, renderShell } from "./shell"
import type { Variant } from "./variants"

const Checked = Schema.Union([Schema.Boolean, Schema.Literal("indeterminate")])

const Model = Schema.Struct({
  checked: Checked,
  value: Schema.NullOr(Schema.String),
  values: Schema.Array(Schema.String),
})
type Model = typeof Model.Type

const Message = UiSchema.TaggedEnum({
  Checked: { checked: Checked },
  Valued: { value: Schema.NullOr(Schema.String) },
  Listed: { values: Schema.Array(Schema.String) },
})
type Message = typeof Message.Type
type H = Html.H<Message>
type FieldParts = Parameters<
  NonNullable<Parameters<typeof Field>[1]["view"]>
>[0]
type CheckboxProps = Parameters<typeof Checkbox>[1]["props"]

function card(variant: Variant, log: (text: string) => void) {
  const checkbox = createCheckboxController()
  const radio = createRadioGroupController()
  const options = {
    ...variant.options,
    ...(variant.field?.disabled && { disabled: true }),
  } as Record<string, any>
  const report = (value: unknown, details: { reason: string }) =>
    log(`${JSON.stringify(value)} (${details.reason})`)
  const kept = variant.indicator === "kept"
  const indicatorClass = (dot: boolean) =>
    `${dot ? c.dot : c.indicator} ${variant.indicator === "animated" ? c.animated : ""} ${kept ? c.kept : ""}`

  const box = (h: H, key: string, text: string, props: CheckboxProps) =>
    Checkbox(h, {
      key,
      props,
      onEmit: (event) =>
        event._tag === "CheckedChange" && key === "checkbox"
          ? Message.Checked({
              checked: event.args[0] as boolean | "indeterminate",
            })
          : undefined,
      view: (parts) =>
        h.label
          .class(c.row)
          .children(
            parts
              .root(h.button)
              .class(c.box)
              .children(
                parts.present("indicator", { keepMounted: kept })
                  ? parts
                      .indicator(h.span, { keepMounted: kept })
                      .class(indicatorClass(false))
                  : null
              ),
            parts.input(h.input),
            text
          ),
    })

  const control = (
    h: H,
    model: Model,
    field?: FieldParts
  ): Array<View.Input<Message, any>> => {
    if (variant.kind === "checkbox") {
      return [
        box(h, "checkbox", "Accept", {
          ...options,
          ...(variant.controlled && { checked: model.checked }),
          controller: variant.controller ? checkbox : undefined,
          form: variant.place === "outside" ? variant.id : undefined,
          onCheckedChange: report,
        } as never),
        variant.controlled
          ? h.span.key("shown").children(`checked: ${String(model.checked)}`)
          : null,
        variant.controller
          ? h.button
              .key("toggle")
              .attr("type", "button")
              .class(c.button)
              .on("click", () => {
                checkbox.toggle()
                return undefined
              })
              .children("Toggle from outside")
          : null,
      ]
    }
    if (variant.kind === "switch") {
      return [
        Switch(h, {
          key: "switch",
          props: {
            ...options,
            ...(variant.controlled && { checked: model.checked === true }),
            onCheckedChange: report,
          } as never,
          onEmit: (event) =>
            event._tag === "CheckedChange"
              ? Message.Checked({ checked: event.args[0] as boolean })
              : undefined,
          view: (parts) =>
            h.label
              .class(c.row)
              .children(
                parts
                  .root(h.button)
                  .class(c.track)
                  .children(parts.thumb(h.span).class(c.thumb)),
                parts.input(h.input),
                "Wi-Fi"
              ),
        }),
      ]
    }
    if (variant.kind === "radio") {
      return [
        RadioGroup(h, {
          key: "radio",
          props: {
            ...options,
            ...(variant.controlled && { value: model.value }),
            controller: variant.controller ? radio : undefined,
            onValueChange: report,
          } as never,
          onEmit: (event) =>
            event._tag === "ValueChange"
              ? Message.Valued({ value: event.args[0] as string | null })
              : undefined,
          view: (radios) =>
            radios
              .group(h.div)
              .class(c.form)
              .attr("aria-label", "Plan")
              .children(
                ...variant.items!.map(([item, label, disabled]) => {
                  const props = { value: item, disabled }
                  const shown = { ...props, keepMounted: kept }
                  return h.label
                    .key(item)
                    .class(c.row)
                    .children(
                      radios
                        .root(h.button, props)
                        .class(c.radio)
                        .children(
                          radios.present("indicator", shown)
                            ? radios
                                .indicator(h.span, shown)
                                .class(indicatorClass(true))
                            : null
                        ),
                      radios.input(h.input, props),
                      label
                    )
                })
              ),
        }),
        variant.controlled
          ? h.span.key("shown").children(`value: ${String(model.value)}`)
          : null,
        variant.controller
          ? h.button
              .key("choose")
              .attr("type", "button")
              .class(c.button)
              .on("click", () => {
                radio.setValue("enterprise")
                return undefined
              })
              .children("Choose Enterprise")
          : null,
      ]
    }
    if (variant.kind === "checkbox-group") {
      return [
        CheckboxGroup(h, {
          key: "group",
          props: {
            ...options,
            ...(variant.controlled && { value: [...model.values] }),
            onValueChange: report,
          } as never,
          onEmit: (event) =>
            event._tag === "ValueChange"
              ? Message.Listed({
                  values: event.args[0] as ReadonlyArray<string>,
                })
              : undefined,
          view: (group) =>
            h.div.class("contents").children(
              group
                .group(h.div)
                .class(c.form)
                .attr("aria-label", "Toppings")
                .children(
                  variant.parent
                    ? box(h, "parent", "All", {
                        group: () => group.api,
                        parent: true,
                      } as never)
                    : null,
                  ...variant.items!.map(([item, label, disabled]) =>
                    box(h, item, label, {
                      group: () => group.api,
                      value: item,
                      disabled,
                    } as never)
                  )
                ),
              group.groupInput(h.input)
            ),
        }),
        variant.controlled
          ? h.span.key("shown").children(`value: ${model.values.join(", ")}`)
          : null,
      ]
    }
    return [
      field
        ? field
            .control(h.input.key("control"))
            .class(c.input)
            .attrs({ type: "email", name: "email", required: "" })
        : null,
    ]
  }

  return Html.component({
    name: "Card",
    model: Model,
    message: Message,
  }).make({
    init: (): Model => ({ checked: false, value: null, values: [] }),
    update: ($, message) =>
      Message.match(message, {
        Checked: ({ checked }) => $.evolve({ checked }),
        Valued: ({ value }) => $.evolve({ value }),
        Listed: ({ values }) => $.evolve({ values }),
      }),
    view: (h, model) => {
      const error = { value: "error" }
      const body: Array<View.Input<Message, any>> = variant.field
        ? [
            Field(h, {
              key: "field",
              props: {
                invalid: variant.field.invalid,
                disabled: variant.field.disabled,
              },
              view: (field) =>
                field
                  .root(h.div)
                  .class(c.form)
                  .children(
                    field.label(h.label.key("label")).children("Label"),
                    ...control(h, model, field),
                    field
                      .description(h.p.key("description"))
                      .class(c.description)
                      .children("Description"),
                    field.present("error", error)
                      ? field
                          .error(h.div.key("error"), error)
                          .class(c.error)
                          .children(field.stateOf("error", error).message)
                      : null
                  ),
            }),
          ]
        : control(h, model)
      const placed: Array<View.Input<Message, any>> =
        variant.place === "fieldset"
          ? [h.fieldset.key("place").attr("disabled", "").children(...body)]
          : variant.place === "rtl"
            ? [h.div.key("place").attr("dir", "rtl").children(...body)]
            : body
      const outside = variant.place === "outside"
      const form = h.form
        .key("form")
        .attr("id", variant.id)
        .class(c.form)
        .children(
          ...(outside ? [] : placed),
          h.div
            .key("buttons")
            .class(c.row)
            .children(
              h.button.class(c.button).children("Submit"),
              h.button.attr("type", "reset").class(c.button).children("Reset")
            )
        )
      return outside
        ? h.div.class("contents").children(form, ...placed)
        : form
    },
  })
}

async function mount(root: HTMLElement) {
  renderShell(root, (slot, variant, log) => {
    mountRoot(card(variant, log), slot)
  })
  await settled()
}

export { mount }
