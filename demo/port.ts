import { Effect, Schema, Scope } from "effect"
import { BrowserHost, Html } from "effect/ui/html"
import { Collapsible } from "../src/collapsible.ts"

const Demo = Html.component({ name: "Demo", model: Schema.Null, message: Schema.Never }).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    Collapsible(h, {
      props: {},
      view: (parts) =>
        parts
          .root(h.div)
          .children(
            parts.trigger(h.button).attr("data-testid", "collapsible-trigger").children("Details"),
            parts.present("panel") ? parts.panel(h.div).attr("data-testid", "collapsible-panel").children("More text") : null
          )
    })
})

export const mount = async (root: HTMLElement): Promise<void> => {
  const scope = Effect.runSync(Scope.make())
  await Effect.runPromise(BrowserHost.mountEffect(Demo, {}, root, { head: false }).pipe(Scope.provide(scope)))
}
