import { Effect, Exit, Schema, Scope } from "effect"
import { BrowserHost, Html } from "effect/ui/html"
import { Select } from "../src/select.ts"
import type { Subject } from "./kit/types.ts"
import { commands, numbers, styled } from "./scroll-arrows.ts"

const App = Html.component({ name: "ScrollArrows", model: Schema.Null, message: Schema.Never }).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    Select(h, {
      props: { defaultValue: "Item 1" },
      view: (select) =>
        h.div.children(
          select
            .trigger(h.button)
            .attrs({ "aria-label": "Number", "data-testid": "trigger" })
            .children(select.value(h.span).children(select.stateOf("value").label)),
          select.present("content")
            ? select
                .content(h.div)
                .children(
                  select.scrollUpArrow(h.div).attr("data-testid", "up").children("Up"),
                  select.list(h.div).children(...numbers.map((value) => select.item(h.div.key(value), { value }).children(value))),
                  select.scrollDownArrow(h.div).attr("data-testid", "down").children("Down")
                )
            : null
        )
    })
})

export const scrollArrows: Subject = async ({ root }) => {
  const unstyled = styled()
  const scope = Effect.runSync(Scope.make())
  await Effect.runPromise(BrowserHost.mountEffect(App, {}, root, { head: false }).pipe(Scope.provide(scope)))
  return {
    commands,
    unmount: async () => {
      await Effect.runPromise(Scope.close(scope, Exit.void))
      unstyled()
    }
  }
}
