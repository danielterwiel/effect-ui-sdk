import { UiSchema, type View } from "effect/ui"
import { Html } from "effect/ui/html"
import { Field, FieldSet } from "@danielterwiel/effect-ui-sdk/field"
import {
  createInputController,
  Input,
  InputGroup,
} from "@danielterwiel/effect-ui-sdk/input"
import { Textarea } from "@danielterwiel/effect-ui-sdk/textarea"
import { Schema } from "effect"
import { mountRoot, settled } from "../../effect/mount"
import { classes as c, renderShell } from "./shell"
import type { Variant } from "./variants"

const Message = UiSchema.TaggedEnum({
  Valued: { value: Schema.String },
})
type Message = typeof Message.Type
type H = Html.H<Message>
type FieldParts = Parameters<
  NonNullable<Parameters<typeof Field>[1]["view"]>
>[0]

function card(variant: Variant, log: (text: string) => void) {
  const input = createInputController()
  const {
    disabled,
    readOnly,
    required,
    type,
    ...options
  } = (variant.options ?? {}) as Record<string, any>
  const native = { disabled, readOnly, required }
  const onValueChange = (
    next: string,
    details: { reason: string; cancel: () => void }
  ) => {
    if (variant.digitsCanceled && /\d/.test(next)) {
      return details.cancel()
    }
    log(`${JSON.stringify(next)} (${details.reason})`)
  }
  const emitted = (event: { _tag: string; args: ReadonlyArray<unknown> }) =>
    event._tag === "ValueChange"
      ? Message.Valued({ value: event.args[0] as string })
      : undefined
  const act = (run: () => unknown) => () => {
    run()
    return undefined
  }

  const fieldSet = (h: H) => {
    const set = FieldSet(h, {
      props: variant.options ?? {},
      view: (parts) =>
        parts
          .set(h.fieldset)
          .class(c.set)
          .children(
            parts
              .legend(variant.legendAsDiv ? h.div : h.legend)
              .class(c.legend)
              .children("Address"),
            parts
              .description(h.p)
              .class("text-xs")
              .children("Where we send it."),
            Field(h, {
              props: { name: "value" },
              view: (field) =>
                field
                  .root(h.div)
                  .class(c.field)
                  .children(
                    field.label(h.label).class(c.label).children("Street"),
                    Input(h, {
                      view: (control) =>
                        control
                          .root(field.control(h.input), { required: true })
                          .class(c.input),
                    })
                  ),
            })
          ),
    })
    return variant.place === "disabled-fieldset"
      ? h.fieldset.attr("disabled", "").children(set)
      : set
  }

  const control = (h: H, value: string, field?: FieldParts) => {
    const change = {
      ...options,
      ...(variant.controlled && { value }),
      controller: variant.controller === "input" ? input : undefined,
      onValueChange,
    }
    if (variant.kind === "textarea") {
      return Textarea(h, {
        key: "control",
        props: change as never,
        onEmit: emitted,
        view: (textarea) =>
          textarea
            .root(field ? field.control(h.textarea) : h.textarea, native)
            .class(c.textarea),
      })
    }
    if (variant.kind === "group") {
      return InputGroup(h, {
        key: "control",
        view: (group) =>
          group
            .group(h.div)
            .class(c.group)
            .children(
              variant.prefix
                ? h.span.key("prefix").children(variant.prefix)
                : null,
              Input(h, {
                key: "input",
                props: change as never,
                onEmit: emitted,
                view: (parts) =>
                  parts
                    .root(field ? field.control(h.input) : h.input, native)
                    .class(c.groupInput)
                    .attr("type", type),
              }),
              group.present("clear")
                ? group
                    .clear(h.button.key("clear"))
                    .class(c.clear)
                    .attr("aria-label", "Clear")
                    .children("×")
                : null
            ),
      })
    }
    return Input(h, {
      key: "control",
      props: change as never,
      onEmit: emitted,
      view: (parts) =>
        parts
          .root(field ? field.control(h.input) : h.input, native)
          .class(c.input)
          .attrs({
            type,
            "aria-label": variant.field ? undefined : "Value",
          }),
    })
  }

  return Html.component({
    name: "Card",
    model: Schema.String,
    message: Message,
  }).make({
    init: () => "",
    update: (_$, message) =>
      Message.match(message, { Valued: ({ value }) => value }),
    view: (h, value) => {
      const error = { value: "value-error" }
      const body: Array<View.Input<Message, any>> =
        variant.kind === "set"
          ? [fieldSet(h)]
          : [
              variant.field
                ? Field(h, {
                    key: "field",
                    props: {
                      name: "value",
                      invalid: variant.invalid ? true : undefined,
                    },
                    view: (field) =>
                      field
                        .root(h.div)
                        .class(c.field)
                        .children(
                          field
                            .label(h.label)
                            .class(c.label)
                            .children("Value"),
                          control(h, value, field),
                          field.present("error", error)
                            ? field
                                .error(h.div.key("error"), error)
                                .class(c.error)
                                .children(
                                  variant.invalid ??
                                    field.stateOf("error", error).message
                                )
                            : null
                        ),
                  })
                : control(h, value),
              variant.controller === "input"
                ? h.div
                    .key("controller")
                    .class(c.row)
                    .children(
                      h.button
                        .attr("type", "button")
                        .class(c.button)
                        .on(
                          "click",
                          act(() => input.setValue("Grace"))
                        )
                        .children("Set"),
                      h.button
                        .attr("type", "button")
                        .class(c.button)
                        .on(
                          "click",
                          act(() => input.clear())
                        )
                        .children("Clear value")
                    )
                : null,
            ]
      const form = h.form
        .class(c.form)
        .on("submit", ({ entries }) => {
          log(
            `submitted ${new URLSearchParams(
              entries.map(([name, entry]) => [name, entry])
            )}`
          )
          return undefined
        })
        .children(
          ...body,
          h.div
            .key("buttons")
            .class(c.row)
            .children(
              h.button
                .attr("type", "submit")
                .class(c.button)
                .children("Submit"),
              h.button.attr("type", "reset").class(c.button).children("Reset")
            )
        )
      return variant.place === "rtl" ? h.div.attr("dir", "rtl").children(form) : form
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
