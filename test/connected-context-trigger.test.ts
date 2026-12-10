import { Schema } from "effect"
import { Html } from "effect/ui/html"
import { mountProduction } from "effect-ui-harness/production.ts"
import { afterEach, expect, it } from "vitest"
import { ConnectedMenu, createMenuController, Menu } from "../src/menu.ts"

const withoutAnimations = (): Array<Animation> => []
Element.prototype.getAnimations ??= withoutAnimations

class NoResizes {
  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
}
globalThis.ResizeObserver ??= NoResizes
Element.prototype.scrollIntoView ??= () => {}

const settled = () => new Promise<void>((resolve) => setTimeout(resolve, 40))

let mounted: Awaited<ReturnType<typeof mountProduction>> | undefined

afterEach(async () => {
  await mounted?.unmount()
  mounted = undefined
  document.body.replaceChildren()
})

it("a context trigger outside a menu opens the menu its controller names", async () => {
  const controller = createMenuController()
  const App = Html.component({ name: "ContextApp", model: Schema.Struct({}), message: Schema.Never }).make({
    init: () => ({}),
    update: ($) => $.model,
    view: (h) =>
      h.section.children(
        ConnectedMenu(h, {
          props: { controller },
          view: (menu) => menu.contextTrigger(h.div).class("area").children("Right-click here")
        }),
        Menu(h, {
          props: { controller },
          view: (menu) =>
            h.div.children(
              menu.present("content")
                ? menu.content(h.div).class("menu").children(menu.item(h.div, { value: "copy" }).children("Copy"))
                : null
            )
        })
      )
  })
  mounted = await mountProduction(App, {})
  await settled()
  const { container } = mounted
  expect(container.querySelector(".menu")).toBe(null)
  const pressed = new MouseEvent("contextmenu", { bubbles: true, cancelable: true, clientX: 5, clientY: 5 })
  container.querySelector(".area")!.dispatchEvent(pressed)
  await settled()
  expect(pressed.defaultPrevented).toBe(true)
  expect(controller.isOpen()).toBe(true)
  expect(container.querySelector(".menu")?.textContent).toBe("Copy")
})
