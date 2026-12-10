import { Schema } from "effect"
import { Html } from "effect/ui/html"
import { mountProduction } from "effect-ui-harness/production.ts"
import { expect, test } from "vitest"
import { Menu } from "../src/menu.ts"

test("a closed menu stays asleep when its trigger and content render", async () => {
  let instance: { part: (slot: string) => unknown } | undefined
  const Page = Html.component({ name: "Page", model: Schema.Null, message: Schema.Never }).make({
    init: () => null,
    update: ($) => $.model,
    view: (h) =>
      Menu(h, {
        props: {},
        view: (menu) => {
          instance = menu.instance as never
          return h.div.children(
            menu.trigger(h.button).children("File"),
            menu.present("content") ? menu.content(h.div) : null
          )
        },
      }),
  })
  const { unmount } = await mountProduction(Page, {})
  const asleep =
    (instance!.part("trigger") as { api?: unknown }).api === undefined
  expect(asleep).toBe(true)
  await unmount()
})
