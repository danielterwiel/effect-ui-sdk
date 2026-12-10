import { Schema } from "effect"
import { Html } from "effect/ui/html"
import { mountProduction } from "effect-ui-harness/production.ts"
import { expect, it } from "vitest"
import { formInputs, Select } from "../src/select.ts"

const withoutAnimations = (): Array<Animation> => []
Element.prototype.getAnimations ??= withoutAnimations

it("a select's hidden form field has its value as its default, as a form reset reads it", async () => {
  const Page = Html.component({ name: "Page", model: Schema.Struct({}), message: Schema.Never }).make({
    init: () => ({}),
    update: ($) => $.model,
    view: (h) =>
      h.form.children(
        Select(h, {
          props: { name: "plan", defaultValue: "pro", items: ["basic", "pro"] },
          view: (select) => h.div.children(select.trigger(h.button).children("Plan"), ...formInputs(h, select))
        })
      )
  })
  const mounted = await mountProduction(Page, {})
  const field = mounted.container.querySelector("textarea")!
  expect(field.value).toBe("pro")
  expect(field.defaultValue).toBe("pro")
  await mounted.unmount()
})
