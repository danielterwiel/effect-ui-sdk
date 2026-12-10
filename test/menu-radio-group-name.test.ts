import { Schema } from "effect"
import { Html } from "effect/ui/html"
import { mountProduction } from "effect-ui-harness/production.ts"
import { expect, it } from "vitest"
import { Menu, menuCheckable } from "../src/menu.ts"

Element.prototype.getAnimations ??= () => []

const settled = () => new Promise<void>((resolve) => setTimeout(resolve, 20))

it("a menu's radio group with a name shows the value it is given, and the next one", async () => {
  const Page = Html.component({ name: "Page", model: Schema.String, message: Schema.String }).make({
    init: () => "left",
    update: (_$, message) => message,
    view: (h, align) =>
      h.div.children(
        h.button.id("right").on("click", () => "right"),
        Menu.with(menuCheckable)(h, {
          props: { defaultOpen: true },
          view: (menu) =>
            h.div.children(
              menu.trigger(h.button).children("Align"),
              menu.present("content")
                ? menu.content(h.div).children(
                    menu
                      .radioGroup(h.div, { name: "align", value: align })
                      .children(
                        ...["left", "right"].map((value) =>
                          menu.radioItem(h.div.key(value), { group: "align", value }).children(value)
                        )
                      )
                  )
                : null
            ),
        })
      ),
  })
  const { container, unmount } = await mountProduction(Page, {})
  const checked = () =>
    [...document.querySelectorAll('[role="menuitemradio"]')]
      .filter((item) => item.getAttribute("aria-checked") === "true")
      .map((item) => item.textContent)
  expect(checked()).toEqual(["left"])
  container.querySelector<HTMLElement>("#right")!.click()
  await settled()
  expect(checked()).toEqual(["right"])
  await unmount()
})
