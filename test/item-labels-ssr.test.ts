// @vitest-environment node
import type { View } from "effect/ui"
import { Html } from "effect/ui/html"
import { Schema } from "effect"
import { describe, expect, it } from "vitest"
import { Combobox } from "../src/combobox.ts"
import { Select } from "../src/select.ts"
import { renderToString } from "./base/helpers.ts"

const example = (view: (h: Html.H<never>) => View.Content<never, any>) =>
  Html.component({ name: "Example", model: Schema.Null, message: Schema.Never }).make({
    init: () => null,
    update: ($) => $.model,
    view
  })

const fruits = [
  { value: "apple", label: "Apple" },
  { value: "banana", label: "Banana" }
]

const valueText = (html: string) => html.match(/<span[^>]*data-slot="select-value"[^>]*>([^<]*)<\/span>/)?.[1]

describe("the server markup of a select with composed items", () => {
  it("shows the label an item gives for the selected value, though the closed list renders no item", async () => {
    const html = await renderToString(
      example((h) =>
        Select(h, {
          props: { defaultValue: "banana" },
          view: (select) =>
            h.div.children(
              select.trigger(h.button).children(select.value(h.span).children(select.stateOf("value").label)),
              select.present("content")
                ? select
                    .content(h.div)
                    .children(
                      fruits.map((fruit) =>
                        select.item(h.div.key(fruit.value), fruit).children(`${fruit.label} (fruit)`)
                      )
                    )
                : null
            )
        })
      )
    )
    expect(html).not.toContain('data-slot="select-item"')
    expect(valueText(html)).toBe("Banana")
  })

  it("reads the label from the item's text when the item gives none, leaving out its indicator and what is hidden from assistive technology", async () => {
    const html = await renderToString(
      example((h) =>
        Select(h, {
          props: { defaultValue: "banana" },
          view: (select) =>
            h.div.children(
              select.trigger(h.button).children(select.value(h.span).children(select.stateOf("value").label)),
              select.present("content")
                ? select.content(h.div).children(
                    fruits.map((fruit) => {
                      const text = { id: fruit.value, text: fruit.label }
                      const indicator = { item: fruit.value }
                      return select
                        .item(h.div.key(fruit.value), { value: fruit.value })
                        .children(
                          h.span.attr("aria-hidden", "true").children("*"),
                          select
                            .itemText(h.span, text)
                            .children(...select.stateOf("item-text", text).segments.map((segment) => segment.text)),
                          "  of the\n day ",
                          select.present("item-indicator", indicator)
                            ? select.itemIndicator(h.span, indicator).children("✓")
                            : null
                        )
                    })
                  )
                : null
            )
        })
      )
    )
    expect(valueText(html)).toBe("Banana of the day")
  })

  it("still renders when the view cannot be read ahead, with the labels the items gave before it failed", async () => {
    const html = await renderToString(
      example((h) =>
        Select(h, {
          props: { defaultValue: "banana" },
          view: (select) =>
            h.div.children(
              select.trigger(h.button).children(select.value(h.span).children(select.stateOf("value").label)),
              select.present("content")
                ? select
                    .content(h.div)
                    .children(
                      fruits.map((fruit) => select.item(h.div.key(fruit.value), fruit).children(fruit.label)),
                      (select.stateOf("content") as unknown as { missing: { deeper: string } }).missing.deeper
                    )
                : null
            )
        })
      )
    )
    expect(valueText(html)).toBe("Banana")
  })

  it("leaves the value as it is when an option says how to label an item", async () => {
    const html = await renderToString(
      example((h) =>
        Select(h, {
          props: { defaultValue: "banana", itemToLabel: (value: string) => value.toUpperCase() },
          view: (select) =>
            h.div.children(
              select.trigger(h.button).children(select.value(h.span).children(select.stateOf("value").label)),
              select.present("content")
                ? select
                    .content(h.div)
                    .children(fruits.map((fruit) => select.item(h.div.key(fruit.value), fruit).children(fruit.label)))
                : null
            )
        })
      )
    )
    expect(valueText(html)).toBe("BANANA")
  })
})

describe("reading a view with lazy pieces ahead", () => {
  type Parts = Parameters<NonNullable<Parameters<typeof Select>[1]["view"]>>[0]

  it("runs a lazy piece only until the selected item is found, in the order the view made them", async () => {
    const ran: Array<string> = []
    const option = (h: Html.H<never>, select: Parts, value: string, label: string) => {
      ran.push(value)
      return select.item(h.div.key(value), { value, label }).children(label)
    }
    const trigger = (h: Html.H<never>, select: Parts) => {
      ran.push("trigger")
      return select.trigger(h.button).children(select.value(h.span).children(select.stateOf("value").label))
    }
    const html = await renderToString(
      example((h) =>
        Select(h, {
          props: { defaultValue: "apple" },
          view: (select) => {
            const content = select.present("content")
              ? select.content(h.div).children(fruits.map((fruit) => select.lazy(h, option, fruit.value, fruit.label)))
              : null
            return h.div.children(select.lazy(h, trigger), content)
          }
        })
      )
    )
    expect(valueText(html)).toBe("Apple")
    expect(ran).toEqual(["apple", "trigger"])
  })

  it("reads the text of an item from a lazy piece inside it", async () => {
    const text = (h: Html.H<never>, _select: Parts, label: string) => h.span.children(label)
    const html = await renderToString(
      example((h) =>
        Select(h, {
          props: { defaultValue: "banana" },
          view: (select) =>
            h.div.children(
              select.trigger(h.button).children(select.value(h.span).children(select.stateOf("value").label)),
              select.present("content")
                ? select
                    .content(h.div)
                    .children(
                      fruits.map((fruit) =>
                        select.item(h.div.key(fruit.value), { value: fruit.value }).children(select.lazy(h, text, fruit.label))
                      )
                    )
                : null
            )
        })
      )
    )
    expect(valueText(html)).toBe("Banana")
  })
})

describe("the server markup of a combobox with composed items", () => {
  it("shows the selected item's label in the input", async () => {
    const html = await renderToString(
      example((h) =>
        Combobox(h, {
          props: { defaultValue: "banana" },
          view: (combobox) =>
            h.div.children(
              combobox.input(h.input),
              combobox.present("content")
                ? combobox
                    .content(h.div)
                    .children(
                      combobox
                        .list(h.div)
                        .children(
                          fruits.map((fruit) => combobox.item(h.div.key(fruit.value), fruit).children(fruit.label))
                        )
                    )
                : null
            )
        })
      )
    )
    const [input] = html.match(/<input[^>]*role="combobox"[^>]*>/) ?? []
    expect(input).toContain('value="Banana"')
  })
})
