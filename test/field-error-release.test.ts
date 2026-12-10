import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { mountProduction } from "effect-ui-harness/production.ts"
import { afterEach, describe, expect, it } from "vitest"
import { Field } from "../src/field.ts"

const settled = () => new Promise<void>((resolve) => setTimeout(resolve, 40))

const Message = UiSchema.TaggedEnum({ Shown: { match: Schema.Boolean, shown: Schema.Boolean } })

const App = Html.component({
  name: "ErrorApp",
  model: Schema.Struct({ match: Schema.Boolean, shown: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ match: true, shown: true }),
  update: (_$, { match, shown }) => ({ match, shown }),
  view: (h, { match, shown }) =>
    h.form.children(
      h.button
        .class("other-match")
        .attr("type", "button")
        .on("click", () => Message.Shown({ match: false, shown: true })),
      h.button
        .class("gone")
        .attr("type", "button")
        .on("click", () => Message.Shown({ match: true, shown: false })),
      Field(h, {
        props: {},
        view: (field) =>
          field.root(h.div).children(
            field.control(h.input.attrs({ type: "email", required: "" })),
            shown && field.present("error", { match, value: "email" })
              ? field.error(h.div, { match, value: "email" }).children("Enter an email.")
              : null
          )
      })
    )
})

let mounted: Awaited<ReturnType<typeof mountProduction>> | undefined

afterEach(async () => {
  await mounted?.unmount()
  mounted = undefined
  document.body.replaceChildren()
})

const replacesTheBrowsersMessage = (container: HTMLElement) => {
  const event = new Event("invalid", { cancelable: true })
  container.querySelector("input")!.dispatchEvent(event)
  return event.defaultPrevented
}

describe("a field's error that goes away", () => {
  it.each([["other-match"], ["gone"]])("gives the browser its message back (%s)", async (change) => {
    mounted = await mountProduction(App, {})
    await settled()
    const { container } = mounted
    expect(replacesTheBrowsersMessage(container)).toBe(true)
    await settled()
    container.querySelector<HTMLElement>(`.${change}`)!.click()
    await settled()
    expect(replacesTheBrowsersMessage(container)).toBe(false)
  })
})
