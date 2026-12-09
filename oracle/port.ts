import { Effect, Exit, Schema, Scope } from "effect"
import { BrowserHost, Html } from "effect/ui/html"
import { Collapsible } from "../src/collapsible.ts"
import type { Subjects } from "./kit/types.ts"

type Report = (...args: ReadonlyArray<unknown>) => void

const collapsible = (onOpenChange: Report) =>
  Html.component({ name: "CollapsibleSubject", model: Schema.Null, message: Schema.Never }).make({
    init: () => null,
    update: ($) => $.model,
    view: (h) =>
      Collapsible(h, {
        props: { onOpenChange: (open, details) => onOpenChange(open, details.reason) },
        view: (parts) =>
          parts
            .root(h.div)
            .children(
              parts.trigger(h.button).attr("data-testid", "trigger").children("Details"),
              parts.present("panel") ? parts.panel(h.div).attr("data-testid", "panel").children("More text") : null
            )
      })
  })

export const subjects: Subjects = {
  collapsible: async ({ root, callback }) => {
    const scope = Effect.runSync(Scope.make())
    await Effect.runPromise(
      BrowserHost.mountEffect(collapsible(callback("onOpenChange")), {}, root, { head: false }).pipe(Scope.provide(scope))
    )
    return { unmount: () => Effect.runPromise(Scope.close(scope, Exit.void)) }
  }
}
