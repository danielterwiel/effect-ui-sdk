// @vitest-environment node
import { Effect, Schema } from "effect"
import { Html, HtmlServer } from "effect/ui/html"
import { expect, it } from "vitest"
import { CheckboxGroup } from "../src/checkbox.ts"

it("a checkbox group's server markup has its value in the order of `allValues`", async () => {
  const Page = Html.component({ name: "Page", model: Schema.Struct({}), message: Schema.Never }).make({
    init: () => ({}),
    update: ($) => $.model,
    view: (h) =>
      CheckboxGroup(h, {
        props: { value: ["b", "a"], allValues: ["a", "b"] },
        view: (group) => group.group(h.div).attr("data-value", group.stateOf("group").value.join(" "))
      })
  })
  const { html } = await Effect.runPromise(HtmlServer.renderToHtml(Page as never, {} as never, { budget: 0 }))
  expect(html).toContain('data-value="a b"')
})
