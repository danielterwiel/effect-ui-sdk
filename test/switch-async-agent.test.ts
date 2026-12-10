import { Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { mountProduction } from "effect-ui-harness/production.ts"
import { afterEach, expect, test, vi } from "vitest"
import { createAgent } from "../src/agent.ts"
import { createSwitchController, Switch } from "../src/switch.ts"

afterEach(() => {
  vi.useRealTimers()
})

const save = (_checked: boolean) =>
  new Promise((resolve) => setTimeout(resolve, 800))

const Message = UiSchema.TaggedEnum({ Saving: { saving: Schema.Boolean } })

const example = (log: (message: string) => void) => {
  const backups = createSwitchController()
  let saving = (_saving: boolean) => {}
  let pending = false
  const Example = Html.component({ name: "Example", model: Schema.Boolean, message: Message }).make({
    init: () => false,
    update: (_$, message) => message.saving,
    view: (h, busy) =>
      h.label.attr("data-slot", "label").children(
        "Automatic backups",
        Switch(h, {
          props: {
            controller: backups,
            onCheckedChange: (next, details) => {
              if (details.reason === "imperative" && details.source !== "agent") {
                return
              }
              details.cancel()
              if (pending) {
                return
              }
              pending = true
              saving(true)
              log("Saving…")
              save(next).then(() => {
                pending = false
                backups.setChecked(next, { reason: "imperative" })
                saving(false)
                log(`Saved: ${next ? "on" : "off"}`)
              })
            },
          },
          view: (parts) =>
            parts
              .root(h.button)
              .attr("aria-busy", busy ? "true" : "false")
              .children(parts.thumb(h.span)),
        })
      ),
  })
  return { Example, follow: (set: (saving: boolean) => void) => (saving = set) }
}

test("the Saving on Toggle example saves an agent's change before it shows", async () => {
  const log = vi.fn()
  const { Example } = example(log)
  const agent = createAgent()
  const { unmount } = await mountProduction(Example, {})
  vi.useFakeTimers()
  const result = agent.act({
    steps: [{ ref: "Automatic backups", action: "setChecked", args: [true] }],
  })
  await vi.advanceTimersByTimeAsync(2000)
  expect((await result).ok).toBe(true)
  expect(log.mock.calls.map(([message]) => message)).toEqual([
    "Saving…",
    "Saved: on",
  ])
  expect(
    document.querySelector('[role="switch"]')!.getAttribute("aria-checked")
  ).toBe("true")
  vi.useRealTimers()
  await unmount()
})
