import { UiSchema, type View } from "effect/ui"
import { Html } from "effect/ui/html"
import { fileKey } from "@ui-sdk/core/renderer"
import { Field } from "@danielterwiel/effect-ui-sdk/field"
import {
  createFileInputController,
  FileInput,
} from "@danielterwiel/effect-ui-sdk/file-input"
import { Schema } from "effect"
import { mountRoot, settled } from "../../effect/mount"
import { classes as c, renderShell } from "./shell"
import {
  announcementFor,
  describe,
  sampleFile,
  validateName,
  type Variant,
} from "./variants"

const Message = UiSchema.TaggedEnum({
  Filed: { files: Schema.Any },
})
type Message = typeof Message.Type
type H = Html.H<Message>
type Parts = Parameters<NonNullable<Parameters<typeof FileInput>[1]["view"]>>[0]

function card(variant: Variant, log: (text: string) => void, slot: HTMLElement) {
  const controller = createFileInputController()
  const page = typeof variant.dropzone === "object"
  const act = (run: () => unknown) => () => {
    run()
    return undefined
  }
  const trigger = (h: H, input: Parts) =>
    input.trigger(h.button.key("trigger")).class(c.button).children(
      "Choose files"
    )
  const fileInput = (h: H, files: ReadonlyArray<File>) =>
    FileInput(h, {
      key: "file-input",
      props: {
        ...variant.props,
        ...(variant.controlled && { value: files }),
        validate: variant.validate ? validateName : undefined,
        announcement: announcementFor(variant),
        controller: variant.controller ? controller : undefined,
        onValueChange: (_value: unknown, details: never) =>
          log(describe(details)),
        onReject: (rejected: never, details: object) =>
          log(describe({ ...details, rejected } as never)),
      } as never,
      onEmit: (event) =>
        event._tag === "ValueChange"
          ? Message.Filed({ files: event.args[0] })
          : undefined,
      view: (input) =>
        input
          .root(h.div)
          .class(c.root)
          .children(
            variant.dropzone
              ? input
                  .dropzone(h.div.key("dropzone"), {
                    target: page ? "document" : undefined,
                    pasteTarget: variant.pasteTarget
                      ? () => slot.querySelector("textarea")
                      : undefined,
                  })
                  .class(page ? c.page : c.zone)
                  .children(
                    h.span.children(
                      page ? "Drop files anywhere" : "Drop files here"
                    ),
                    variant.trigger ? trigger(h, input) : null,
                    variant.nested
                      ? FileInput(h, {
                          key: "inner",
                          props: {
                            onValueChange: (_value: unknown, details: never) =>
                              log(`inner ${describe(details)}`),
                          } as never,
                          view: (inner) =>
                            inner
                              .root(h.div)
                              .children(
                                inner
                                  .dropzone(h.div)
                                  .class(c.zone)
                                  .children("Inner zone"),
                                inner.input(h.input)
                              ),
                        })
                      : null
                  )
              : variant.trigger
                ? trigger(h, input)
                : null,
            variant.list
              ? input
                  .list(h.div.key("list"))
                  .class(c.list)
                  .attr("aria-label", "Files")
                  .children(
                    ...(
                      input.stateOf("list").value as ReadonlyArray<File>
                    ).map((file) => {
                      const item = { file, value: fileKey(file) }
                      return input
                        .item(h.div.key(item.value), item)
                        .class(c.item)
                        .children(
                          file.name,
                          input
                            .itemRemove(h.button, item)
                            .class(c.remove)
                            .children("×")
                        )
                    })
                  )
              : null,
            input.input(h.input.key("input"))
          ),
    })
  return Html.component({
    name: "Card",
    model: Schema.Any,
    message: Message,
  }).make({
    init: (): ReadonlyArray<File> => [],
    update: (_$, message) =>
      Message.match(message, { Filed: ({ files }) => files }),
    view: (h, files: ReadonlyArray<File>): View.Content<Message> => {
      const error = { value: "error" }
      return h.form.class(c.form).children(
        page ? h.span.key("hint").children("Drag files over the window.") : null,
        variant.field
          ? Field(h, {
              key: "field",
              view: (field) =>
                field.root(h.div).children(
                  field.label(h.label).children("Files"),
                  fileInput(h, files),
                  field
                    .description(h.p.key("description"))
                    .class(c.description)
                    .children("Required."),
                  field.present("error", error)
                    ? field
                        .error(h.div.key("error"), error)
                        .class(c.error)
                        .children(field.stateOf("error", error).message)
                    : null
                ),
            })
          : fileInput(h, files),
        variant.pasteTarget
          ? h.textarea.key("note").class(c.note).attr("aria-label", "Paste here")
          : null,
        variant.controller
          ? h.div
              .key("controller")
              .class("flex gap-2")
              .children(
                h.button
                  .attr("type", "button")
                  .class(c.button)
                  .on(
                    "click",
                    act(() => controller.addFiles([sampleFile()]))
                  )
                  .children("Add a sample file"),
                h.button
                  .attr("type", "button")
                  .class(c.button)
                  .on(
                    "click",
                    act(() => controller.open())
                  )
                  .children("Open the picker"),
                h.button
                  .attr("type", "button")
                  .class(c.button)
                  .on(
                    "click",
                    act(() => controller.clear())
                  )
                  .children("Clear")
              )
          : null,
        h.div
          .key("buttons")
          .class("flex gap-2")
          .children(
            h.button.attr("type", "submit").class(c.button).children("Submit"),
            h.button.attr("type", "reset").class(c.button).children("Reset")
          )
      )
    },
  })
}

async function mount(root: HTMLElement) {
  renderShell(root, (slot, variant, log) => {
    mountRoot(card(variant, log, slot), slot)
  })
  await settled()
}

export { mount }
