import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { mountProduction } from "effect-ui-harness/production.ts"
import { afterEach, describe, expect, it } from "vitest"
import { Select } from "../src/select.ts"

const withoutAnimations = (): Array<Animation> => []
Element.prototype.getAnimations ??= withoutAnimations

class NoResizes {
  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
}
globalThis.ResizeObserver ??= NoResizes

const settled = () => new Promise<void>((resolve) => setTimeout(resolve, 40))

const fruits = [
  { value: "apple", label: "Apple" },
  { value: "banana", label: "Banana" },
  { value: "cherry", label: "Cherry" }
]

const Message = UiSchema.TaggedEnum({ Counted: {}, Picked: { value: Schema.String } })

const makeApp = (read: { items: number }) =>
  Html.component({
    name: "LabelsApp",
    model: Schema.Struct({ count: Schema.Number, value: Schema.String }),
    message: Message
  }).make({
    init: () => ({ count: 0, value: "banana" }),
    update: ($, message) =>
      Message.match(message, {
        Counted: () => ({ ...$.model, count: $.model.count + 1 }),
        Picked: ({ value }) => ({ ...$.model, value })
      }),
    view: (h, model) =>
      h.section.children(
        h.button
          .class("count")
          .on("click", () => Message.Counted())
          .children(String(model.count)),
        h.button
          .class("pick-cherry")
          .on("click", () => Message.Picked({ value: "cherry" }))
          .children("Cherry"),
        Select(h, {
          props: { value: model.value },
          view: (select) =>
            h.div.children(
              select.trigger(h.button).children(select.value(h.span).class("value").children(select.stateOf("value").label)),
              select.present("content")
                ? select.content(h.div).children(
                    fruits.map((fruit) => {
                      read.items++
                      return select.item(h.div.key(fruit.value), fruit).children(fruit.label)
                    })
                  )
                : null
            )
        })
      )
  })

let mounted: Awaited<ReturnType<typeof mountProduction>> | undefined

afterEach(async () => {
  await mounted?.unmount()
  mounted = undefined
  document.body.replaceChildren()
})

describe("the label of a closed select with composed items, in the page", () => {
  it("shows the selected item's label, and reads the items ahead once for each redraw the author makes", async () => {
    const read = { items: 0 }
    mounted = await mountProduction(makeApp(read), {})
    await settled()
    const app = mounted.container
    expect(app.querySelector(".value")?.textContent).toBe("Banana")
    const afterMount = read.items
    expect(afterMount).toBe(fruits.length)
    app.querySelector<HTMLElement>(".count")!.click()
    await settled()
    app.querySelector<HTMLElement>(".count")!.click()
    await settled()
    expect(app.querySelector(".count")?.textContent).toBe("2")
    expect(app.querySelector(".value")?.textContent).toBe("Banana")
    expect(read.items).toBe(afterMount * 3)
  })

  it("shows the new label of the selected item when it changes while the list is closed", async () => {
    const App = Html.component({ name: "RelabelledApp", model: Schema.Number, message: Message }).make({
      init: () => 0,
      update: ($) => $.model + 1,
      view: (h, count) =>
        h.div.children(
          h.button.class("count").on("click", () => Message.Counted()).children("more"),
          Select(h, {
            props: { defaultValue: "a" },
            view: (select) =>
              h.div.children(
                select.trigger(h.button).children(select.value(h.span).class("value").children(select.stateOf("value").label)),
                select.present("content")
                  ? select.content(h.div).children(select.item(h.div, { value: "a" }).children(`Unknown ${count}`))
                  : null
              )
          })
        )
    })
    mounted = await mountProduction(App, {})
    await settled()
    const app = mounted.container
    expect(app.querySelector(".value")?.textContent).toBe("Unknown 0")
    app.querySelector<HTMLElement>(".count")!.click()
    await settled()
    expect(app.querySelector(".value")?.textContent).toBe("Unknown 1")
  })

  it("learns the label of a value that is set while the list is closed", async () => {
    const read = { items: 0 }
    mounted = await mountProduction(makeApp(read), {})
    await settled()
    const app = mounted.container
    app.querySelector<HTMLElement>(".pick-cherry")!.click()
    await settled()
    expect(app.querySelector(".value")?.textContent).toBe("Cherry")
  })
})
