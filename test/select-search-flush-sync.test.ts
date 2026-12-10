import { Schema } from "effect"
import { Html } from "effect/ui/html"
import { mountProduction } from "effect-ui-harness/production.ts"
import { expect, test } from "vitest"
import { Select } from "../src/select.ts"

Element.prototype.getAnimations ??= () => []

const fruits = ["Apple", "Banana", "Cherry", "Mango", "Orange", "Grape"]

const Fruits = Html.component({ name: "Fruits", model: Schema.String, message: Schema.String }).make({
  init: () => "",
  update: (_$, message) => message,
  view: (h, query) => {
    const shown = fruits.filter((fruit) =>
      fruit.toLowerCase().includes(query.toLowerCase())
    )
    return Select(h, {
      props: { defaultOpen: true, filter: false },
      view: (select) =>
        h.div.children(
          select
            .trigger(h.button)
            .attr("aria-label", "Fruit")
            .children(select.value(h.span).children(select.stateOf("value").label)),
          select.present("content")
            ? select.content(h.div).children(
                select.input(
                  h.input
                    .attr("aria-label", "Search fruits")
                    .value(query)
                    .on("input", (event) => event.value)
                ),
                select
                  .list(h.div)
                  .children(
                    ...shown.map((fruit) =>
                      select.item(h.div.key(fruit), { value: fruit }).children(fruit)
                    )
                  )
              )
            : null
        ),
    })
  },
})

const settle = () => new Promise((resolve) => setTimeout(resolve, 20))

test("a search field that flushes its filter in onChange still moves the highlight to the first match", async () => {
  const { unmount } = await mountProduction(Fruits, {})
  await settle()
  const input = document.querySelector<HTMLInputElement>(
    'input[aria-label="Search fruits"]'
  )!
  input.focus()
  const highlighted = () =>
    document.querySelector("[data-highlighted]")?.textContent
  for (let presses = 0; highlighted() !== "Orange" && presses < 10; presses++) {
    input.dispatchEvent(
      new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true })
    )
    await settle()
  }
  expect(highlighted()).toBe("Orange")

  const setValue = Object.getOwnPropertyDescriptor(
    HTMLInputElement.prototype,
    "value"
  )!.set!
  setValue.call(input, "an")
  input.dispatchEvent(new Event("input", { bubbles: true }))
  await settle()

  expect(input.value).toBe("an")
  expect(highlighted()).toBe("Banana")
  expect(input.getAttribute("aria-activedescendant")).toBe(
    document.querySelector("[data-highlighted]")?.id
  )
  await unmount()
})
