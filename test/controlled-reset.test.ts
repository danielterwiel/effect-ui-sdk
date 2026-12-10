import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { mountProduction } from "effect-ui-harness/production.ts"
import { afterEach, describe, expect, it } from "vitest"
import { Input } from "../src/input.ts"
import { Textarea } from "../src/textarea.ts"

const settled = () => new Promise<void>((resolve) => setTimeout(resolve, 40))

const Message = UiSchema.TaggedEnum({ Typed: { value: Schema.String } })

const appWith = (control: "input" | "textarea") =>
  Html.component({ name: "ResetApp", model: Schema.String, message: Message }).make({
    init: () => "start",
    update: (_$, { value }) => value,
    view: (h, value) =>
      h.form.children(
        control === "input"
          ? Input(h, {
              props: { value },
              onEmit: (event) => Message.Typed({ value: event.args[0] }),
              view: (input) => input.root(h.input)
            })
          : Textarea(h, {
              props: { value },
              onEmit: (event) => Message.Typed({ value: event.args[0] }),
              view: (textarea) => textarea.root(h.textarea)
            })
      )
  })

let mounted: Awaited<ReturnType<typeof mountProduction>> | undefined

afterEach(async () => {
  await mounted?.unmount()
  mounted = undefined
  document.body.replaceChildren()
})

describe("a controlled text field with no default value", () => {
  it.each([["input"], ["textarea"]] as const)("keeps its value when its form resets (%s)", async (control) => {
    mounted = await mountProduction(appWith(control), {})
    await settled()
    const field = mounted.container.querySelector<HTMLInputElement | HTMLTextAreaElement>(control)!
    expect(field.value).toBe("start")
    field.value = "typed"
    field.dispatchEvent(new Event("input", { bubbles: true }))
    await settled()
    field.form!.reset()
    await settled()
    expect(field.value).toBe("typed")
  })
})
