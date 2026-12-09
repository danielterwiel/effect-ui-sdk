import { Effect, Schema, Scope } from "effect"
import { BrowserHost, Html } from "effect/ui/html"
import type { BenchCases } from "../scripts/bench/types.ts"
import { Collapsible } from "../src/collapsible.ts"

const Subject = Html.component({ name: "Subject", model: Schema.Null, message: Schema.Never }).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    Collapsible(h, {
      props: {},
      view: (parts) =>
        parts
          .root(h.div)
          .children(
            parts.trigger(h.button).attr("data-testid", "trigger").children("Details"),
            parts.present("panel") ? parts.panel(h.div).attr("data-testid", "panel").children("More text") : null
          )
    })
})

const mount = async (root: HTMLElement): Promise<void> => {
  const scope = Effect.runSync(Scope.make())
  await Effect.runPromise(BrowserHost.mountEffect(Subject, {}, root, { head: false }).pipe(Scope.provide(scope)))
}

export const cases: BenchCases = {
  "first mount": mount
}
