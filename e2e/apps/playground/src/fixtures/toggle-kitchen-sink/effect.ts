import { UiSchema, type View } from "effect/ui"
import { Html } from "effect/ui/html"
import { Button } from "@danielterwiel/effect-ui-sdk/button"
import { Separator } from "@danielterwiel/effect-ui-sdk/separator"
import {
  createToggleController,
  createToggleGroupController,
  Toggle,
  ToggleGroup,
} from "@danielterwiel/effect-ui-sdk/toggle"
import { Schema } from "effect"
import { mountRoot, settled } from "../../effect/mount"
import * as classes from "./classes"
import { kitchenSink, type Env } from "./shell"
import { items, pendingAction, type Variant } from "./variants"

const Message = UiSchema.TaggedEnum({
  Pressed: { pressed: Schema.Boolean },
  Valued: { value: Schema.Array(Schema.String) },
})
type Message = typeof Message.Type
type H = Html.H<Message>

const Model = Schema.Struct({
  pressed: Schema.Boolean,
  value: Schema.Array(Schema.String),
})
type Model = typeof Model.Type

type Changed = { reason: string; source: string; cancel: () => void }

function toggleController(variant: Variant, env: Env) {
  if (variant.section !== "Toggle" || !variant.controller) {
    return undefined
  }
  const controller = createToggleController()
  env.controls([
    ["toggle()", () => controller.toggle()],
    ["setPressed(true)", () => controller.setPressed(true)],
    ["isPressed()", () => controller.isPressed()],
    ["focus()", () => controller.focus()],
  ])
  return controller
}

function groupController(variant: Variant, env: Env) {
  if (variant.section !== "Toggle Group" || !variant.controller) {
    return undefined
  }
  const controller = createToggleGroupController()
  env.controls([
    ["setValue([bold, italic])", () => controller.setValue(["bold", "italic"])],
    ["toggle(underline)", () => controller.toggle("underline")],
    ["getValue()", () => controller.getValue()],
    ["focus()", () => controller.focus()],
  ])
  return controller
}

function variantToggle(
  h: H,
  variant: Variant,
  env: Env,
  model: Model,
  controller: ReturnType<typeof toggleController>
): View.Content<Message, any> {
  return Toggle(h, {
      props: {
        ...variant.options,
        ...(variant.controlled && { pressed: model.pressed }),
        controller,
        onPressedChange: (next: boolean, details: Changed) => {
          if (variant.cancel) {
            return details.cancel()
          }
          env.log(
            `pressedChange ${next} (${details.reason}, ${details.source})`
          )
        },
      },
      onEmit: (event) =>
        variant.controlled && event._tag === "PressedChange"
          ? Message.Pressed({ pressed: event.args[0] })
          : undefined,
      view: (toggle) =>
        (variant.render === "span"
          ? toggle.root(h.span)
          : toggle.root(h.button)
        )
          .class(classes.toggle)
          .children("Bookmark"),
    })
}

function variantGroup(
  h: H,
  variant: Variant,
  env: Env,
  model: Model,
  controller: ReturnType<typeof groupController>
): View.Content<Message, any> {
  return ToggleGroup(h, {
      props: {
        ...variant.options,
        ...(variant.controlled && { value: [...model.value] }),
        controller,
        onValueChange: (next: string[], details: Changed) => {
          if (variant.cancel) {
            return details.cancel()
          }
          env.log(
            `valueChange [${next}] (${details.reason}, ${details.source})`
          )
        },
      },
      onEmit: (event) =>
        variant.controlled && event._tag === "ValueChange"
          ? Message.Valued({ value: [...event.args[0]] })
          : undefined,
      view: (toggles) =>
        toggles
          .group(h.div)
          .class(classes.group)
          .attr("aria-label", variant.title)
          .children(
            ...items[variant.items ?? "alignment"].map((item) =>
              Toggle(h, {
                key: item.value,
                props: {
                  group: () => toggles.api,
                  value: item.value,
                  disabled: "disabled" in item && item.disabled,
                },
                view: (toggle) =>
                  (variant.render === "span"
                    ? toggle.root(h.span)
                    : toggle.root(h.button)
                  )
                    .class(classes.toggle)
                    .children(item.label),
              })
            )
          ),
    })
}

function variantButton(h: H, variant: Variant, env: Env) {
  const action = () => {
    env.log("click")
    if (variant.action !== "resolve" && variant.action !== "reject") {
      return
    }
    return pendingAction(variant).then(
      () => env.log("done"),
      (error: Error) => {
        env.log(`failed: ${error.message}`)
        throw error
      }
    )
  }
  const label =
    variant.form === "reset"
      ? "Reset"
      : variant.render === "link"
        ? "Docs"
        : "Save"
  const button = Button(h, {
    props: {
      ...variant.options,
      type: variant.form,
      ...(variant.action && { action }),
    },
    view: (parts) =>
      (variant.render === "link"
        ? parts.root(h.a).attr("href", "#kitchen-sink-link")
        : variant.render === "span"
          ? parts.root(h.span)
          : parts.root(h.button)
      )
        .class(classes.button)
        .children(label),
  })
  if (!variant.form) {
    return button
  }
  return h.form
    .class("flex items-center gap-2")
    .on("submit", () => {
      env.log("submit")
      return undefined
    })
    .on("reset", () => {
      env.log("reset")
      return undefined
    })
    .children(
      h.input
        .class(
          "h-8 w-28 rounded-md border border-neutral-200 px-2 text-[13px]"
        )
        .attrs({ "aria-label": "Name", value: "Ada" }),
      button
    )
}

function variantSeparator(h: H, variant: Variant) {
  return h.div
    .class(
      variant.options?.orientation === "vertical"
        ? classes.row
        : classes.column
    )
    .children(
      h.span("Blog"),
      Separator(h, {
        props: { ...variant.options },
        view: (separator) =>
          (variant.render === "hr"
            ? separator.root(h.hr)
            : separator.root(h.div)
          ).class(classes.separator),
      }),
      h.span("Docs")
    )
}

function variantPart(variant: Variant, env: Env) {
  const toggle = toggleController(variant, env)
  const group = groupController(variant, env)
  return Html.component({
    name: "VariantPart",
    model: Model,
    message: Message,
  }).make({
    init: () => ({ pressed: false, value: [] }),
    update: ($, message) =>
      Message.match(message, {
        Pressed: ({ pressed }) => $.evolve({ pressed }),
        Valued: ({ value }) => $.evolve({ value }),
      }),
    view: (h, model) => {
      if (variant.section === "Toggle") {
        return h.div
          .class("contents")
          .children(variantToggle(h, variant, env, model, toggle))
      }
      if (variant.section === "Toggle Group") {
        return h.div
          .class("contents")
          .children(variantGroup(h, variant, env, model, group))
      }
      if (variant.section === "Button") {
        return h.div.class("contents").children(variantButton(h, variant, env))
      }
      return variantSeparator(h, variant)
    },
  })
}

async function mount(root: HTMLElement) {
  kitchenSink(root, "effect" as never, (slot, variant, env) => {
    mountRoot(variantPart(variant, env), slot)
  })
  await settled()
}

export { mount }
