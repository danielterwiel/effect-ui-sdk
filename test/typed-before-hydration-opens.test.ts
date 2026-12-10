import { Effect, Exit, Schema, Scope } from "effect"
import { Html, HtmlHydrate, HtmlServer } from "effect/ui/html"
import { afterEach, describe, expect, it } from "vitest"
import { Autocomplete } from "../src/autocomplete.ts"
import { Combobox } from "../src/combobox.ts"

const withoutAnimations = (): Array<Animation> => []
Element.prototype.getAnimations ??= withoutAnimations

class NoResizes {
  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
}
globalThis.ResizeObserver ??= NoResizes

const settled = () => new Promise<void>((resolve) => setTimeout(resolve, 40))

const drawn = (name: string, view: (h: Html.H<never>) => unknown) =>
  Html.component({ name, model: Schema.Struct({}), message: Schema.Never }).make({
    init: () => ({}),
    update: ($) => $.model,
    view: view as never
  })

const fields = {
  combobox: drawn("ComboboxPage", (h) =>
    Combobox(h, {
      props: { allowCustomValue: true },
      view: (box) =>
        h.div.children(
          box.input(h.input.attr("aria-label", "Fruit")),
          box.present("content")
            ? box.content(h.div).children(box.list(h.div).children(box.item(h.div, { value: "Apple" }).children("Apple")))
            : null
        )
    })),
  autocomplete: drawn("AutocompletePage", (h) =>
    Autocomplete(h, {
      props: {},
      view: (box) =>
        h.div.children(
          box.input(h.input.attr("aria-label", "Fruit")),
          box.present("content")
            ? box.content(h.div).children(box.list(h.div).children(box.item(h.div, { value: "Apple" }).children("Apple")))
            : null
        )
    }))
}

const cleanups: Array<() => Promise<unknown>> = []
afterEach(async () => {
  for (const clean of cleanups.splice(0)) await clean()
  document.body.replaceChildren()
})

const typeThenHydrate = async (page: (typeof fields)[keyof typeof fields], text: string, focused: boolean) => {
  const rendered = await Effect.runPromise(HtmlServer.renderToHtml(page as never, {} as never, { budget: 0 }))
  const container = document.body.appendChild(document.createElement("div"))
  container.innerHTML = rendered.html
  const input = container.querySelector("input")!
  if (focused) input.focus()
  input.value = text
  const scope = Effect.runSync(Scope.make())
  cleanups.push(() => Effect.runPromise(Scope.close(scope, Exit.void)))
  await Effect.runPromise(
    HtmlHydrate.hydrateEffect(page as never, {} as never, container, rendered.state).pipe(
      Scope.provide(scope)
    ) as Effect.Effect<unknown>
  )
  await settled()
  return container.querySelector("input")!
}

describe("text typed into a list field before the page hydrated", () => {
  for (const name of ["combobox", "autocomplete"] as const) {
    it(`leaves a ${name} closed when the field has lost focus, and keeps the text`, async () => {
      const input = await typeThenHydrate(fields[name], "Ap", false)
      expect(input.value).toBe("Ap")
      expect(input.getAttribute("aria-expanded")).toBe("false")
    })

    it(`opens a ${name} that still has focus`, async () => {
      const input = await typeThenHydrate(fields[name], "Ap", true)
      expect(input.value).toBe("Ap")
      expect(input.getAttribute("aria-expanded")).toBe("true")
    })
  }
})
