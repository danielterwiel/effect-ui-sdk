// @vitest-environment node
import { Schema } from "effect"
import type { View } from "effect/ui"
import { Html } from "effect/ui/html"
import { describe, expect, it } from "vitest"
import { Select } from "../src/select.ts"
import { Toggle } from "../src/toggle.ts"
import { Toolbar } from "../src/toolbar.ts"
import { renderToString } from "./base/helpers.ts"

const example = (view: (h: Html.H<never>) => View.Content<never, any>) =>
  Html.component({ name: "Example", model: Schema.Null, message: Schema.Never }).make({
    init: () => null,
    update: ($) => $.model,
    view
  })

const buttons = (html: string) => [...html.matchAll(/<button([^>]*)>([^<]*)/g)]
const stops = (html: string) =>
  buttons(html)
    .filter(([, attrs]) => attrs?.includes('tabindex="0"'))
    .map(([, , text]) => text)

describe("the server markup of a toolbar has one tab stop, on the first item in the page", () => {
  it("when the first item is a component of its own", async () => {
    const html = await renderToString(
      example((h) =>
        Toolbar(h, {
          props: {},
          view: (toolbar) =>
            toolbar.root(h.div).children(
              Toggle(h, {
                props: { toolbar: () => toolbar.api.internal.scopeIn(false) },
                view: (toggle) => toggle.root(h.button).children("Bold")
              }),
              toolbar.button(h.button.key("undo"), { id: "undo" }).children("Undo"),
              toolbar.button(h.button.key("redo"), { id: "redo" }).children("Redo")
            )
        })
      )
    )
    expect(buttons(html).map(([, , text]) => text)).toEqual(["Bold", "Undo", "Redo"])
    expect(stops(html)).toEqual(["Bold"])
  })

  it("when the first item is a trigger of another component, which keeps the attributes of both parts", async () => {
    const html = await renderToString(
      example((h) =>
        Toolbar(h, {
          props: {},
          view: (toolbar) =>
            toolbar.root(h.div).children(
              Select(h, {
                props: {},
                view: (select) =>
                  h.span.children(
                    select.trigger(toolbar.button(h.button, { id: "font" })).class("mine").children("Font")
                  )
              }),
              toolbar.button(h.button.key("undo"), { id: "undo" }).class("own").children("Undo")
            )
        })
      )
    )
    expect(stops(html)).toEqual(["Font"])
    const [font, undo] = buttons(html).map(([, attrs]) => attrs)
    expect(font).toContain('class="mine"')
    expect(font).toContain('aria-haspopup="listbox"')
    expect(undo).toContain('class="own"')
    expect(undo).toContain('type="button"')
    expect(undo).toContain('tabindex="-1"')
  })
})
