import { Schema } from "effect"
import { Html } from "effect/ui/html"
import { mountProduction } from "effect-ui-harness/production.ts"
import { afterEach, describe, expect, it } from "vitest"
import { Collapsible } from "../src/collapsible.ts"
import { Dialog } from "../src/dialog.ts"

const withoutAnimations = (): Array<Animation> => []
Element.prototype.getAnimations ??= withoutAnimations

class NoResizes {
  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
}
globalThis.ResizeObserver ??= NoResizes

const settled = () => new Promise<void>((resolve) => setTimeout(resolve, 40))

let mounted: Awaited<ReturnType<typeof mountProduction>> | undefined

afterEach(async () => {
  await mounted?.unmount()
  mounted = undefined
  document.body.replaceChildren()
})

const Nested = Html.component({ name: "NestedParts", model: Schema.Null, message: Schema.Never }).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    Dialog(h, {
      props: { defaultOpen: true, modal: false },
      view: (outer) =>
        Collapsible(h, {
          props: {},
          view: (inner) =>
            h.section.children(
              outer.trigger(h.button).class("outer-trigger").children("Outer"),
              outer.present("content")
                ? outer.content(h.div).class("outer-panel").children(outer.title(h.h2).children("Outer title"))
                : null,
              outer.close(h.button).class("outer-close").children("Close"),
              inner.trigger(h.button).class("inner-trigger").children("Inner"),
              inner.present("panel") ? inner.panel(h.div).class("inner-panel").children("More") : null
            )
        })
    })
})

const stateOf = (app: HTMLElement, selector: string) => {
  const element = app.querySelector<HTMLElement>(selector)!
  return {
    id: element.id,
    open: element.hasAttribute("data-open"),
    closed: element.hasAttribute("data-closed"),
    controls: element.getAttribute("aria-controls")
  }
}

describe("a part placed in the view of a component inside its own", () => {
  it("stays the same part when only the inner component renders again", async () => {
    mounted = await mountProduction(Nested, {})
    await settled()
    const app = mounted.container
    const before = stateOf(app, ".outer-trigger")
    expect(before.open).toBe(true)
    app.querySelector<HTMLElement>(".inner-trigger")!.click()
    await settled()
    expect(app.querySelector(".inner-panel")).not.toBeNull()
    expect(stateOf(app, ".outer-trigger")).toEqual(before)
    app.querySelector<HTMLElement>(".inner-trigger")!.click()
    await settled()
    expect(stateOf(app, ".outer-trigger")).toEqual(before)
  })

  it("still follows its own component after the inner component rendered again", async () => {
    mounted = await mountProduction(Nested, {})
    await settled()
    const app = mounted.container
    app.querySelector<HTMLElement>(".inner-trigger")!.click()
    await settled()
    app.querySelector<HTMLElement>(".outer-close")!.click()
    await settled()
    expect(app.querySelector(".outer-panel")).toBeNull()
    expect(stateOf(app, ".outer-trigger").closed).toBe(true)
    app.querySelector<HTMLElement>(".outer-trigger")!.click()
    await settled()
    expect(app.querySelector(".outer-panel")).not.toBeNull()
    expect(stateOf(app, ".outer-trigger").open).toBe(true)
  })
})
