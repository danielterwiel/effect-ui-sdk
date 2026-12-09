import { Effect, Layer, Schema } from "effect"
import { BrowserHost, Html } from "effect/ui/html"
import { Collapsible } from "@danielterwiel/effect-ui-sdk"

export const Details = Html.component({
  name: "Details",
  model: Schema.Null,
  message: Schema.Never
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    Collapsible(h, {
      props: {},
      view: (collapsible) =>
        collapsible
          .root(h.div)
          .children(
            collapsible.trigger(h.button).class("details-trigger").children("Details"),
            collapsible.present("panel") ? collapsible.panel(h.div).class("details-panel").children("More text") : null
          )
    })
})

const root = document.getElementById("root")
if (root !== null) {
  Effect.runFork(Layer.launch(BrowserHost.mount(Details, {}, root)))
}
