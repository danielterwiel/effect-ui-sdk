import { createColorPickerController } from "@ui-sdk/core/color-picker"
import { Schema } from "effect"
import { Html } from "effect/ui/html"
import { mountProduction } from "effect-ui-harness/production.ts"
import { expect, test, vi } from "vitest"
import { ColorPicker } from "../src/color-picker.ts"

const settled = () => new Promise<void>((resolve) => setTimeout(resolve, 40))

test("two inputs of a picker with no id of their own each show the value and take a typed color", async () => {
  const controller = createColorPickerController()
  const onValueChange = vi.fn()
  const Page = Html.component({ name: "Page", model: Schema.Struct({}), message: Schema.Never }).make({
    init: () => ({}),
    update: ($) => $.model,
    view: (h) =>
      ColorPicker(h, {
        props: { defaultValue: "#F97316", controller, onValueChange },
        view: (picker) =>
          picker
            .root(h.div)
            .children(
              picker.input(h.input.attr("aria-label", "First")),
              picker.input(h.input.attr("aria-label", "Second"))
            )
      })
  })
  const mounted = await mountProduction(Page, {})
  const [first, second] = [...mounted.container.querySelectorAll<HTMLInputElement>("input[aria-label]")]
  controller.setValue("#008200")
  await settled()
  expect([first!.value, second!.value]).toEqual(["#008200", "#008200"])
  first!.value = "#123456"
  first!.dispatchEvent(new Event("input", { bubbles: true }))
  first!.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }))
  await settled()
  expect(onValueChange).toHaveBeenLastCalledWith("#123456", expect.anything())
  expect([first!.value, second!.value]).toEqual(["#123456", "#123456"])
  await mounted.unmount()
})
