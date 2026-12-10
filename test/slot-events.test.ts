import { definePrimitive } from "@ui-sdk/core"
import { Schema } from "effect"
import { Html } from "effect/ui/html"
import { mountProduction } from "effect-ui-harness/production.ts"
import { expect, test } from "vitest"
import { createParts } from "../src/primitive.ts"

const heard: string[] = []
const probe = definePrimitive({
  name: "probe",
  state: (_options: {}) => ({}),
  api: () => ({}),
  slots: (slot) => ({
    root: slot({
      on: {
        focus: () => heard.push("focus"),
        blur: () => heard.push("blur"),
        wheel: () => heard.push("wheel"),
        keydown: () => heard.push("keydown"),
      },
    }),
  }),
})

const Probe = createParts(probe, { root: "button" })

const Page = Html.component({ name: "Page", model: Schema.Null, message: Schema.Never }).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) => Probe(h, { view: (parts) => parts.root(h.button).children("Probe") }),
})

test("a slot's handlers run for event types React has no prop mapping for", async () => {
  const { container, unmount } = await mountProduction(Page, {})
  const button = container.querySelector("button")!
  button.focus()
  button.dispatchEvent(new WheelEvent("wheel", { bubbles: true }))
  button.dispatchEvent(
    new KeyboardEvent("keydown", { key: "a", bubbles: true })
  )
  button.blur()
  expect(heard).toEqual(["focus", "wheel", "keydown", "blur"])
  await unmount()
})
