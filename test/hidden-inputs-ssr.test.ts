// @vitest-environment node
import { Schema } from "effect"
import type { View } from "effect/ui"
import { Html } from "effect/ui/html"
import { expect, it } from "vitest"
import { Checkbox } from "../src/checkbox.ts"
import { Field } from "../src/field.ts"
import { NumberInput } from "../src/number-input.ts"
import { OTPInput } from "../src/otp-input.ts"
import { Select } from "../src/select.ts"
import { renderToString } from "./base/helpers.ts"

type H = Html.H<never>

const render = (view: (h: H) => View.Content<never, any>) =>
  renderToString(
    Html.component({ name: "Page", model: Schema.Null, message: Schema.Never }).make({
      init: () => null,
      update: ($) => $.model,
      view: (h) => h.form.children(view(h) as View.Content<never>)
    })
  )

const named = (html: string, name: string) => html.match(new RegExp(`<(input|textarea)[^>]*name="${name}"[^>]*>`, "g")) ?? []

it("the server markup holds the hidden inputs, so a form works before the page is hydrated", async () => {
  const html = await render((h) =>
    h.div.children(
      Checkbox(h, {
        key: "checkbox",
        props: { name: "agree", defaultChecked: true },
        view: (box) => box.root(h.button)
      }),
      NumberInput(h, {
        key: "number",
        props: { name: "amount", defaultValue: 12.5 },
        view: (number) => number.root(h.div).children(number.control(h.input))
      }),
      OTPInput(h, {
        key: "otp",
        props: { name: "code", maxLength: 2, defaultValue: "12" },
        view: (otp) => otp.root(h.div).attr("aria-label", "Code")
      }),
      Select(h, {
        key: "select",
        props: { name: "plan", defaultValue: "pro", items: ["basic", "pro"] },
        view: (select) => h.div.children(select.trigger(h.button))
      })
    )
  )
  expect(named(html, "agree")).toHaveLength(1)
  expect(named(html, "agree")[0]).toContain("checked")
  expect(named(html, "amount")).toEqual([expect.stringContaining('value="12.5"')])
  expect(named(html, "code")).toEqual([expect.stringContaining('value="12"')])
  expect(named(html, "code")[0]).toContain('aria-label="Code"')
  expect(html.match(/aria-label="Code"/g)).toHaveLength(1)
  expect(named(html, "plan")).toHaveLength(1)
  expect(html).toMatch(/<textarea[^>]*name="plan"[^>]*>pro<\/textarea>/)
})

it("the server markup of a control in a named field names its hidden input only", async () => {
  const html = await render((h) =>
    Field(h, {
      props: { name: "amount" },
      view: (field) =>
        field.root(h.div).children(
          NumberInput(h, {
            props: { defaultValue: 12.5 },
            view: (number) => number.root(h.div).children(number.control(field.control(h.input)))
          })
        )
    })
  )
  expect(named(html, "amount")).toHaveLength(1)
  expect(named(html, "amount")[0]).toContain('value="12.5"')
  expect(named(html, "amount")[0]).toContain('data-slot="number-input-hidden-input"')
})
