import { Effect, Schema, Scope } from "effect"
import { BrowserHost, Html } from "effect/ui/html"
import { expect, it } from "vitest"
import { Combobox } from "../src/combobox.ts"

const field = (h: Html.H<never>, key: string) =>
  Combobox(h, {
    key,
    props: {},
    view: (combobox) =>
      h.p.children(
        combobox.label(h.label).children(key),
        combobox.input(h.input)
      )
  })

const Page = Html.component({ name: "Page", model: Schema.Null, message: Schema.Never }).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) => h.div.children(field(h, "first"), field(h, "second"))
})

it("copies with a key of their own, in roots with a key of their own, have their own ids and labels", async () => {
  const scope = Effect.runSync(Scope.make())
  for (const key of ["left", "right"]) {
    const root = document.body.appendChild(document.createElement("div"))
    await Effect.runPromise(BrowserHost.mountEffect(Page, {}, root, { head: false, key }).pipe(Scope.provide(scope)))
  }
  const inputs = [...document.querySelectorAll("input")]
  expect(inputs).toHaveLength(4)
  expect(new Set(inputs.map((input) => input.id)).size).toBe(4)
  expect([...document.querySelectorAll("label")].map((label) => inputs.indexOf(label.control as HTMLInputElement))).toEqual([0, 1, 2, 3])
})
