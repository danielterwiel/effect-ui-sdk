import { definePrimitive } from "@ui-sdk/core"
import { Schema } from "effect"
import { Html } from "effect/ui/html"
import { mountProduction } from "effect-ui-harness/production.ts"
import { expect, test } from "vitest"
import { createParts } from "../src/primitive.ts"

const hover = definePrimitive({
  name: "live-presence",
  state: (_options: {}) => ({ hovered: null as string | null }),
  live: ["hovered"],
  api: ({ store }) => ({
    hover: (hovered: string | null) => store.set({ hovered }),
  }),
  slots: (slot) => ({
    card: slot({ present: (state) => state.hovered !== null }),
  }),
})

const Hover = createParts(hover, { card: "div" })

let handle: ReturnType<typeof hover> | undefined

const Page = Html.component({ name: "Page", model: Schema.Null, message: Schema.Never }).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    Hover(h, {
      view: (parts) => {
        handle = parts.instance
        return h.div.children(parts.present("card") ? parts.card(h.div).children("Card") : null)
      },
    }),
})

const settled = () => new Promise<void>((resolve) => setTimeout(resolve, 20))

test("a part shows and hides from live state", async () => {
  const { container, unmount } = await mountProduction(Page, {})
  expect(container.textContent).toBe("")
  handle!.api.hover("a")
  await settled()
  expect(container.textContent).toBe("Card")
  handle!.api.hover(null)
  await settled()
  expect(container.textContent).toBe("")
  await unmount()
})
