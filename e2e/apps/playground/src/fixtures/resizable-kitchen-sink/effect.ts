import { UiSchema, type View } from "effect/ui"
import { Html } from "effect/ui/html"
import {
  createResizableController,
  Resizable,
} from "@danielterwiel/effect-ui-sdk/resizable"
import { Schema } from "effect"
import { mountRoot, settled } from "../../effect/mount"
import { classes as c } from "./classes"
import { describe, isHandleDisabled, renderShell, type Log } from "./shell"
import { presets, type GroupSpec, type Variant } from "./variants"

const Message = UiSchema.TaggedEnum({
  Laid: { layout: Schema.Array(Schema.Number) },
  Toggled: {},
})
type Message = typeof Message.Type
type H = Html.H<Message>

const Model = Schema.Struct({
  layout: Schema.Array(Schema.Number),
  extra: Schema.Boolean,
})

function group(
  h: H,
  spec: GroupSpec,
  log: Log,
  options: {
    readonly key?: string
    readonly nested?: boolean
    readonly props?: Record<string, unknown>
    readonly controlled?: boolean
  } = {}
): View.Content<Message> {
  return Resizable(h, {
    ...(options.key !== undefined && { key: options.key }),
    props: {
      ...spec.options,
      onLayoutChange: (layout: number[], details: { reason: string }) =>
        log.change(`${describe(layout)} (${details.reason})`),
      onLayoutCommit: (layout: number[], details: { reason: string }) =>
        log.commit(`${describe(layout)} (${details.reason})`),
      ...options.props,
    } as never,
    onEmit: (event) =>
      event._tag === "LayoutChange" && options.controlled
        ? Message.Laid({ layout: event.args[0] as ReadonlyArray<number> })
        : undefined,
    view: (resizable) =>
      resizable
        .root(h.div)
        .class(options.nested ? c.nested : c.group)
        .children(
          ...spec.panels.flatMap(
            ({ label, nested: inner, id, ...sizes }, index) => [
              index > 0
                ? resizable
                    .handle(h.div.key(`handle-${label}`), {
                      id: h.id("handle", label),
                      disabled: isHandleDisabled(spec, index - 1),
                    })
                    .class(c.handle)
                    .attr(
                      "aria-label",
                      `Resize ${spec.panels[index - 1]!.label}`
                    )
                : null,
              resizable
                .panel(h.div.key(`panel-${label}`), {
                  id: id ?? h.id("panel", label),
                  ...sizes,
                })
                .class(c.panel)
                .children(
                  inner
                    ? group(h, inner, log, { key: label, nested: true })
                    : label
                ),
            ]
          )
        ),
  })
}

function card(variant: Variant, log: Log) {
  const controller = createResizableController()
  return Html.component({
    name: "Card",
    model: Model,
    message: Message,
  }).make({
    init: () => ({ layout: presets[0]!, extra: false }),
    update: ($, message) =>
      Message.match(message, {
        Laid: ({ layout }) => $.evolve({ layout }),
        Toggled: () => $.evolve({ extra: !$.model.extra }),
      }),
    view: (h, model) => {
      const spec = model.extra
        ? {
            ...variant.group,
            panels: [...variant.group.panels, { label: "Extra", id: "extra" }],
          }
        : variant.group
      let body: View.Content<Message> = group(h, spec, log, {
        key: "group",
        controlled: !!variant.controlled,
        props: {
          ...(variant.controller && { controller }),
          ...(variant.controlled && { layout: [...model.layout] }),
        },
      })
      if (variant.place === "rtl") {
        body = h.div.key("body").attr("dir", "rtl").children(body)
      }
      if (variant.place === "transformed") {
        body = h.div.key("body").class(c.transformed).children(body)
      }
      if (variant.place === "scroll") {
        body = h.div.key("body").class(c.scroll).children(body)
      }
      const act = (run: () => unknown) => () => {
        run()
        return undefined
      }
      return h.div.class("contents").children(
        body,
        h.div
          .key("row")
          .class(c.row)
          .children(
            ...(variant.controlled
              ? presets.map((preset) =>
                  h.button
                    .key(describe(preset))
                    .attr("type", "button")
                    .class(c.button)
                    .on("click", () => Message.Laid({ layout: preset }))
                    .children(`Set ${describe(preset)}`)
                )
              : []),
            ...(variant.controller
              ? [
                  h.button
                    .key("collapse")
                    .attr("type", "button")
                    .class(c.button)
                    .on(
                      "click",
                      act(() => controller.collapse("sidebar"))
                    )
                    .children("Collapse"),
                  h.button
                    .key("expand")
                    .attr("type", "button")
                    .class(c.button)
                    .on(
                      "click",
                      act(() => controller.expand("sidebar"))
                    )
                    .children("Expand"),
                  h.button
                    .key("resize")
                    .attr("type", "button")
                    .class(c.button)
                    .on(
                      "click",
                      act(() => controller.resize("sidebar", "160px"))
                    )
                    .children("160px"),
                ]
              : []),
            variant.conditional
              ? h.button
                  .key("conditional")
                  .attr("type", "button")
                  .class(c.button)
                  .on("click", () => Message.Toggled())
                  .children(model.extra ? "Remove panel" : "Add panel")
              : null
          )
      )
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
