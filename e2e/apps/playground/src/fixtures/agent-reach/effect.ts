import { UiSchema, type View } from "effect/ui"
import { Html } from "effect/ui/html"
import { Button } from "@danielterwiel/effect-ui-sdk/button"
import { Dialog } from "@danielterwiel/effect-ui-sdk/dialog"
import { Input } from "@danielterwiel/effect-ui-sdk/input"
import { Schema } from "effect"
import { agentReachFixture } from "tests/fixtures/agent-reach.ts"
import { mountEffect } from "../../effect/mount"

const { shown, hidden, inert, dialog } = agentReachFixture

const FixtureMessage = UiSchema.TaggedEnum({
  Acted: { action: Schema.String },
})
type Message = typeof FixtureMessage.Type
type H = Html.H<Message>

const controls = (h: H, name: string): View.Children<Message> => [
  Input(h, {
    key: `${name}-field`,
    onEmit: (event) =>
      event._tag === "ValueChange"
        ? FixtureMessage.Acted({ action: `${name} set` })
        : undefined,
    view: (input) => input.root(h.input).attr("aria-label", `${name} field`),
  }),
  Button(h, {
    key: `${name}-button`,
    onEmit: (event) =>
      event._tag === "Action"
        ? FixtureMessage.Acted({ action: `${name} pressed` })
        : undefined,
    view: (button) => button.root(h.button).children(`${name} button`),
  }),
]

const region = (h: H, { name, props }: (typeof hidden)[number]) => {
  if (name === "Details") {
    return h.details
      .key(name)
      .children(h.summary("More"), ...controls(h, name))
  }
  const section = h.section.key(name)
  if ("style" in props) {
    return section.style(props.style).children(...controls(h, name))
  }
  if ("hidden" in props) {
    return section.attr("hidden", "").children(...controls(h, name))
  }
  if ("aria-hidden" in props) {
    return section.attr("aria-hidden", "true").children(...controls(h, name))
  }
  return section.attr("data-agent-hidden", "").children(...controls(h, name))
}

function fixture() {
  return Html.component({
    name: "Fixture",
    model: Schema.String,
    message: FixtureMessage,
  }).make({
    init: () => "",
    update: (_$, message) =>
      FixtureMessage.match(message, { Acted: ({ action }) => action }),
    view: (h, action) =>
      Dialog(h, {
        view: (d) =>
          h.div.class("fixture").children(
            h.button("Before"),
            h.section.key("shown").children(...controls(h, shown)),
            ...hidden.map((entry) => region(h, entry)),
            h.section
              .key("inert")
              .attr("inert", "")
              .children(...controls(h, inert)),
            d.trigger(h.button).children(dialog.trigger),
            d.present("content")
              ? d
                  .content(h.div)
                  .class("dialog")
                  .children(
                    d.title(h.h2).class("title").children(dialog.title),
                    ...controls(h, dialog.name),
                    d.close(h.button).children("Close")
                  )
              : null,
            h.button("After"),
            h.output
              .attrs({ role: "status", "aria-label": "Last action" })
              .children(action)
          ),
      }),
  })
}

function mount(root: HTMLElement) {
  return mountEffect(fixture(), root)
}

export { fixture, mount }
