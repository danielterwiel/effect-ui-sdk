import {
  createChange,
  createRovingFocus,
  definePrimitive,
  type ChangeDetails,
} from "@ui-sdk/core"
import { Schema } from "effect"
import { Html } from "effect/ui/html"
import { mountProduction } from "effect-ui-harness/production.ts"
import { expect, test } from "vitest"
import { createParts } from "../src/primitive.ts"
import { renderToString } from "./base/helpers.ts"

type RatingOptions = {
  value?: number
  defaultValue?: number
  onValueChange?: (
    value: number,
    details: ChangeDetails<"item-press" | "list-navigation">
  ) => void
}

const rating = definePrimitive({
  name: "rating",
  options: {
    value: "number",
    defaultValue: "number",
    onValueChange: "callback",
  },
  controlled: ["value"],
  state: (options: RatingOptions) => ({
    value: options.value ?? options.defaultValue ?? 0,
    focused: null as string | null,
  }),
  sync: (options) =>
    options.value === undefined ? {} : { value: options.value },
  api: (context) => {
    const change = createChange(context)
    const roving = createRovingFocus(context, {
      slot: "star",
      key: "focused",
      remember: false,
      preferred: (star) => Number(star.key) === context.store.get().value,
      claims: (state, star) =>
        state.value ? Number(star.key) === state.value : star.key === "1",
      orientation: () => "both",
      loop: () => true,
    })

    return {
      roving,
      rate: (value: number, event?: Event) =>
        change("value", value, { reason: "item-press", ...(event && { event }) }),
      keydown(event: KeyboardEvent, el: HTMLElement) {
        const moved = roving.keydown(event, el)
        if (moved) {
          change("value", Number(moved.key), {
            reason: "list-navigation",
            event,
          })
        }
      },
    }
  },
  slots: (slot) => ({
    root: slot({
      attrs: () => ({ role: "radiogroup" }),
    }),
    star: slot<{ value: string }>({
      props: { value: "string" },
      attrs: (state, part) => ({
        type: "button",
        role: "radio",
        "aria-checked": String(Number(part.key) === state.value),
        tabindex: part.api.roving.tabIndex(state, part),
        "data-filled": Number(part.key) <= state.value ? "" : undefined,
      }),
      press: ({ api, key }, event) => api.rate(Number(key), event),
      on: {
        keydown: (event, { el, api }) => {
          if (el) {
            api.keydown(event, el)
          }
        },
      },
      bind: (el, part) => part.api.roving.bind(el, part),
    }),
  }),
})

const Rating = createParts(rating, { root: "div", star: "button" })

const pageOf = (props: RatingOptions, max = 5) =>
  Html.component({ name: "Page", model: Schema.Null, message: Schema.Never }).make({
    init: () => null,
    update: ($) => $.model,
    view: (h) =>
      Rating(h, {
        props,
        view: (parts) =>
          parts
            .root(h.div)
            .attr("aria-label", "Rating")
            .children(
              ...Array.from({ length: max }, (_, index) => index + 1).map((star) =>
                parts
                  .star(h.button.key(String(star)), { value: String(star) })
                  .attr("aria-label", `${star} ${star === 1 ? "star" : "stars"}`)
                  .children("★")
              )
            ),
      }) as never,
  })

const settled = () => new Promise<void>((resolve) => setTimeout(resolve, 20))

test("choosing a star changes the rating", () => {
  const instance = rating({ id: "rating" } as never)
  instance.api.rate(3)
  expect(instance.get().value).toBe(3)
})

test("the React rating renders a radio group with one tab stop on the server", async () => {
  const html = await renderToString(pageOf({ defaultValue: 2 }, 3))
  expect(html).toContain('role="radiogroup"')
  expect(html.match(/tabindex="0"/g)).toHaveLength(1)
  expect(html).toContain('aria-label="2 stars"')
})

test("all four arrows check, focus and wrap, and a click checks one", async () => {
  const changes: [number, string][] = []
  const { container, unmount } = await mountProduction(
    pageOf({
      defaultValue: 3,
      onValueChange: (value, { reason }) => changes.push([value, reason]),
    }),
    {}
  )
  const stars = [...container.querySelectorAll("button")]
  stars[2]!.focus()
  for (const [key, value] of [
    ["ArrowRight", 4],
    ["ArrowDown", 5],
    ["ArrowDown", 1],
    ["ArrowUp", 5],
    ["ArrowLeft", 4],
  ] as const) {
    document.activeElement!.dispatchEvent(
      new KeyboardEvent("keydown", { key, bubbles: true })
    )
    await settled()
    expect(document.activeElement).toBe(stars[value - 1])
    expect(stars[value - 1]!.getAttribute("aria-checked")).toBe("true")
    expect(stars.map((star) => star.tabIndex)).toEqual(
      stars.map((_, index) => (index === value - 1 ? 0 : -1))
    )
  }
  stars[0]!.focus()
  stars[0]!.click()
  await settled()
  expect(changes).toEqual([
    [4, "list-navigation"],
    [5, "list-navigation"],
    [1, "list-navigation"],
    [5, "list-navigation"],
    [4, "list-navigation"],
    [1, "item-press"],
  ])
  expect(stars.map((star) => star.tabIndex)).toEqual([0, -1, -1, -1, -1])
  expect(stars.map((star) => star.hasAttribute("data-filled"))).toEqual([
    true,
    false,
    false,
    false,
    false,
  ])
  await unmount()
})
