import { UiSchema, type View } from "effect/ui"
import { Html } from "effect/ui/html"
import { AlertDialog } from "@danielterwiel/effect-ui-sdk/alert-dialog"
import {
  createDialogController,
  Dialog,
} from "@danielterwiel/effect-ui-sdk/dialog"
import { contents } from "@danielterwiel/effect-ui-sdk/primitive"
import { Schema } from "effect"
import { mountRoot, settled } from "../../effect/mount"
import * as classes from "./classes"
import { kitchenSink, type Env } from "./shell"
import { flakyAction, type Variant } from "./variants"

const Message = UiSchema.TaggedEnum({
  Changed: { open: Schema.Boolean },
  Opened: { open: Schema.Boolean },
  Dirtied: {},
})
type Message = typeof Message.Type
type H = Html.H<Message>

const Model = Schema.Struct({ open: Schema.Boolean, dirty: Schema.Boolean })

function body(h: H, variant: Variant): View.Children<Message> {
  if (variant.body === "text") {
    return []
  }
  if (variant.body === "long") {
    return Array.from({ length: 40 }, (_, index) =>
      h.p.key(String(index)).children(`Line ${index + 1}`)
    )
  }
  if (variant.body === "dialog-form") {
    return [
      h.form
        .key("form")
        .attr("method", "dialog")
        .class("mb-4 flex gap-2")
        .children(
          h.button
            .class(classes.button)
            .attr("value", "draft")
            .children("Save draft"),
          h.button
            .class(classes.button)
            .attr("value", "publish")
            .children("Publish")
        ),
    ]
  }
  if (variant.body === "nested") {
    return [
      Dialog(h, {
        key: "nested",
        view: (nested) =>
          contents(h).children(
            nested
              .trigger(h.button)
              .class(`${classes.trigger} mb-4`)
              .children("Advanced"),
            nested.present("backdrop")
              ? nested.backdrop(h.div).class(classes.backdrop())
              : null,
            nested.present("content")
              ? nested
                  .content(h.div)
                  .class(classes.content())
                  .children(
                    nested
                      .title(h.h2)
                      .class(classes.title)
                      .children("Advanced settings"),
                    nested
                      .close(h.button)
                      .class(classes.button)
                      .children("Done")
                  )
              : null
          ),
      }),
    ]
  }
  return [
    h.label
      .key("name")
      .class("mb-4 flex flex-col gap-1")
      .children(
        "Name",
        h.input
          .class(classes.input)
          .attr("value", "Ada")
          .on("input", () => Message.Dirtied())
      ),
  ]
}

function variantDialog(variant: Variant, env: Env) {
  const controller = env.controller ?? createDialogController()
  const Root = (variant.alert ? AlertDialog : Dialog) as typeof Dialog
  const backdrop = variant.backdrop ?? "part"
  const keys = { shortcut: variant.shortcut }
  const confirm = {
    value: "confirm",
    ...(variant.action && { action: flakyAction }),
  }
  return Html.component({
    name: "VariantDialog",
    model: Model,
    message: Message,
  }).make({
    init: () => ({ open: false, dirty: false }),
    update: ($, message) =>
      Message.match(message, {
        Changed: ({ open }) => ({
          open: variant.controlled ? open : $.model.open,
          dirty: open && $.model.dirty,
        }),
        Opened: ({ open }) => $.evolve({ open }),
        Dirtied: () => $.evolve({ dirty: true }),
      }),
    view: (h, model) =>
      h.div.class("flex items-center gap-3").children(
        Root(h, {
          props: {
            ...variant.options,
            controller: controller as never,
            ...(env.container && { container: env.container }),
            ...(variant.controlled && { open: model.open }),
            ...(variant.guard && { dismissible: !model.dirty }),
            onDismissAttempt: (details) => {
              env.log(`dismissAttempt (${details.reason})`)
              if (variant.guard && window.confirm("Discard changes?")) {
                controller.close()
              }
            },
            onOpenChange: (next, details) =>
              env.log(
                `openChange ${next} (${details.reason})${details.returnValue ? ` returnValue=${details.returnValue}` : ""}`
              ),
            onOpenChangeComplete: (next) =>
              env.log(`openChangeComplete ${next}`),
          },
          onEmit: (event) =>
            event._tag === "OpenChange"
              ? Message.Changed({ open: event.args[0] })
              : undefined,
          view: (dialog) => {
            const content = dialog.present("content", variant.content)
              ? dialog
                  .content(h.div, variant.content)
                  .class(
                    classes.content(variant.animation, backdrop === "pseudo")
                  )
                  .children(
                    variant.titled !== false
                      ? dialog
                          .title(h.h2)
                          .class(classes.title)
                          .children(variant.title)
                      : null,
                    dialog
                      .description(h.p)
                      .class(classes.description)
                      .children(variant.note ?? "A dialog."),
                    ...(variant.alert ? [] : body(h, variant)),
                    h.div
                      .key("actions")
                      .class("flex justify-end gap-2")
                      .children(
                        variant.alert
                          ? null
                          : h.button
                              .class(classes.button)
                              .attr("data-save", "")
                              .on("click", () => {
                                env.log("save")
                                return undefined
                              })
                              .children("Save"),
                        dialog
                          .close(h.button.key("close"))
                          .class(classes.button)
                          .children(variant.alert ? "Cancel" : "Close"),
                        variant.alert
                          ? dialog
                              .close(h.button.key("confirm"), confirm)
                              .class(classes.danger)
                              .children(
                                dialog.stateOf("close", confirm).pending
                                  ? "Deleting…"
                                  : dialog.stateOf("close", confirm).error
                                    ? "Retry"
                                    : "Delete"
                              )
                          : null
                      )
                  )
              : null
            return contents(h).children(
              dialog
                .trigger(h.button, variant.shortcut ? keys : undefined)
                .class(classes.trigger)
                .children(
                  variant.trigger ?? "Open",
                  variant.shortcut
                    ? dialog
                        .shortcut(h.kbd, keys)
                        .class("text-xs text-neutral-500")
                        .children(dialog.stateOf("shortcut", keys).text)
                    : null
                ),
              backdrop === "part" && dialog.present("backdrop")
                ? dialog
                    .backdrop(h.div)
                    .class(classes.backdrop(variant.animation))
                : null,
              content && !variant.alert && dialog.present("viewport")
                ? dialog.viewport(h.div).children(content)
                : content
            )
          },
        }),
        variant.controlled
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
      ),
  })
}

async function mount(root: HTMLElement) {
  kitchenSink(root, "effect" as never, (slot, variant, env) => {
    mountRoot(variantDialog(variant, env), slot)
  })
  await settled()
}

export { mount }
