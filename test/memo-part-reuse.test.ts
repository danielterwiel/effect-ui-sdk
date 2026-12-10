import { definePrimitive } from "@ui-sdk/core"
import { Schema } from "effect"
import type { View } from "effect/ui"
import { Html } from "effect/ui/html"
import { mountProduction } from "effect-ui-harness/production.ts"
import { expect, test } from "vitest"
import { createParts } from "../src/primitive.ts"

type Options = { selected?: string }

const list = definePrimitive({
  name: "memo-reuse-list",
  options: { selected: "string" },
  state: (options: Options) => ({
    selected: options.selected ?? "",
    tone: "light",
  }),
  sync: (options: Options) => ({ selected: options.selected ?? "" }),
  api: ({ store }) => ({
    setTone: (tone: string) => store.set({ tone }),
  }),
  slots: (slot) => ({
    root: slot({}),
    item: slot<{ value: string }, { tone: string }>({
      props: { value: "string" },
      state: (state) => ({ tone: state.tone }),
      attrs: (state, { props }) => ({
        "data-selected": state.selected === props.value ? "" : undefined,
      }),
    }),
  }),
})

const List = createParts(list, { root: "ul", item: "li" })
type ListParts = Parameters<Parameters<typeof List>[1]["view"]>[0]

const values = Array.from({ length: 20 }, (_, index) => `item-${index}`)
let handle: ReturnType<typeof list> | undefined

const drawItem = (h: Html.H<never>, parts: ListParts, value: string) => {
  return parts.item(h.li.key(value), { value }).class(parts.stateOf("item", { value }).tone)
}

const Page = Html.component({ name: "Page", model: Schema.String, message: Schema.String }).make({
  init: () => "item-1",
  update: (_$, message) => message,
  view: (h, selected) =>
    h.div.children(
      h.button.on("click", () => "item-2"),
      List(h, {
        props: { selected },
        view: (parts) => {
          handle = parts.instance
          return parts.root(h.ul).children(...values.map((value) => parts.lazy(h as never, drawItem, value) as View.Child<never, never>))
        },
      })
    ),
})

const settled = () => new Promise<void>((resolve) => setTimeout(resolve, 20))

const item = (value: string) =>
  [...document.querySelectorAll("li")][values.indexOf(value)]!

test("a memoized part whose className reads state renders again when only that state changes", async () => {
  const { container, unmount } = await mountProduction(Page, {})
  handle!.api.setTone("dark")
  await settled()
  expect(item("item-3").className).toBe("dark")
  container.querySelector("button")!.click()
  await settled()
  expect(item("item-3").className).toBe("dark")
  handle!.api.setTone("light")
  await settled()
  expect(item("item-3").className).toBe("light")
  await unmount()
})

test("a part given another tag renders that tag", async () => {
  const Tagged = Html.component({ name: "Tagged", model: Schema.Boolean, message: Schema.Boolean }).make({
    init: () => false,
    update: (_$, message) => message,
    view: (h, div) =>
      h.section.children(
        h.button.on("click", () => true),
        List(h, {
          view: (parts) => parts.root(h.ul).children(parts.item(div ? h.div : h.li, { value: "item-0" })),
        })
      ),
  })
  const { container, unmount } = await mountProduction(Tagged, {})
  container.querySelector("button")!.click()
  await settled()
  expect(container.querySelector("ul")!.firstElementChild!.tagName).toBe("DIV")
  await unmount()
})
