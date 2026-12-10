import { createPreference } from "@ui-sdk/core"
import { Effect, Exit, Schema, Scheduler, Scope } from "effect"
import { type Component, UiSchema, type View } from "effect/ui"
import { BrowserHost, Html, HtmlHydrate, HtmlServer } from "effect/ui/html"
import { afterEach, describe, expect, it } from "vitest"
import { createConfirm } from "../src/alert-dialog.ts"
import { Collapsible } from "../src/collapsible.ts"
import { createDialogController, Dialog } from "../src/dialog.ts"
import { createOverlays, OverlayHost } from "../src/overlays.ts"
import { preferenceSubscription, Preferences } from "../src/preferences.ts"
import { contents } from "../src/primitive.ts"
import { Toggle, ToggleGroup } from "../src/toggle.ts"

const withoutAnimations = (): Array<Animation> => []
Element.prototype.getAnimations ??= withoutAnimations

class NoResizes {
  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
}
globalThis.ResizeObserver ??= NoResizes

const heldScheduler = () => {
  const queue: Array<() => void> = []
  const drain = () => {
    while (queue.length > 0) queue.shift()!()
  }
  const scheduler: Scheduler.Scheduler = {
    executionMode: "async",
    shouldYield: () => false,
    makeDispatcher: () => ({ scheduleTask: (task) => void queue.push(task), flush: drain })
  }
  return { scheduler, pending: () => queue.length, step: () => queue.shift()?.(), drain }
}

const cleanups: Array<() => void> = []
afterEach(() => {
  for (const clean of cleanups.splice(0)) clean()
})

const started = <A>(
  start: (container: HTMLElement) => Effect.Effect<A, never, any>,
  markup = ""
) => {
  const held = heldScheduler()
  const container = document.body.appendChild(document.createElement("div"))
  container.innerHTML = markup
  const scope = Effect.runSync(Scope.make())
  Effect.runFork(
    start(container).pipe(
      Scope.provide(scope),
      Effect.provideService(Scheduler.Scheduler, held.scheduler)
    ) as Effect.Effect<A>
  )
  cleanups.push(() => {
    Effect.runFork(Scope.close(scope, Exit.void))
    held.drain()
    container.remove()
  })
  const settle = async () => {
    for (let round = 0; round < 6; round++) {
      held.drain()
      await new Promise<void>((resolve) => setTimeout(resolve, 10))
    }
  }
  return { container, held, settle, find: (selector: string) => container.querySelector<HTMLElement>(selector)! }
}

const mountHeld = (component: Component.Any) =>
  started((container) => BrowserHost.mountEffect(component as never, {} as never, container) as never)

const withoutModel = (name: string, view: (h: Html.H<never>) => View.Content<never>) =>
  Html.component({ name, model: Schema.Struct({}), message: Schema.Never }).make({
    init: () => ({}),
    update: ($) => $.model,
    view
  })

const Openers = withoutModel("Openers", (h) =>
  h.section.children(
    Collapsible(h, {
      props: {},
      view: (parts) =>
        parts
          .root(h.div)
          .children(
            parts.trigger(h.button).class("toggle").children("More"),
            parts.present("panel") ? parts.panel(h.div).children("Details") : null
          )
    }),
    Dialog(h, {
      props: {},
      view: (dialog) =>
        contents(h).children(
          dialog.trigger(h.button).class("open").children("Open"),
          dialog.present("content")
            ? dialog.content(h.div).class("panel").children(dialog.title(h.h2).children("Title"))
            : null
        )
    })
  )
)

const Message = UiSchema.TaggedEnum({ Renamed: {}, Picked: { value: Schema.Unknown } })

const Renaming = Html.component({
  name: "Renaming",
  model: Schema.Struct({ value: Schema.String, picked: Schema.Unknown }),
  message: Message
}).make({
  init: () => ({ value: "before", picked: null }),
  update: ($, message) =>
    Message.match(message, {
      Renamed: () => ({ ...$.model, value: "after" }),
      Picked: ({ value }) => ({ ...$.model, picked: value })
    }),
  view: (h, model) =>
    h.section.children(
      h.button.class("rename").on("click", () => Message.Renamed()).children("Rename"),
      h.output.children(JSON.stringify(model.picked)),
      ToggleGroup(h, {
        props: {},
        onEmit: (event) => Message.Picked({ value: event.args[0] }),
        view: (group) =>
          group.group(h.div).children(
            Toggle(h, {
              props: { value: model.value, group: () => group.api },
              view: (toggle) => toggle.root(h.button).class("item").children(model.value)
            })
          )
      })
    )
})

describe("before the scheduler has run a task", () => {
  for (const name of ["toggle", "open"]) {
    it(`a click on .${name} opens what was just drawn`, () => {
      const { find, held } = mountHeld(Openers)
      expect(held.pending()).toBeGreaterThan(0)
      find(`.${name}`).click()
      expect(find(`.${name}`).hasAttribute("data-open")).toBe(true)
    })

    it(`a click on .${name} opens what was just hydrated`, async () => {
      const rendered = await Effect.runPromise(HtmlServer.renderToHtml(Openers as never, {} as never, { budget: 0 }))
      const { find, held } = started(
        (container) =>
          HtmlHydrate.hydrateEffect(Openers as never, {} as never, container, rendered.state) as never,
        rendered.html
      )
      expect(held.pending()).toBeGreaterThan(0)
      find(`.${name}`).click()
      expect(find(`.${name}`).hasAttribute("data-open")).toBe(true)
    })
  }

  it("a click after a render that gave the part another value picks the new value", async () => {
    const { find, held, settle } = mountHeld(Renaming as never)
    find(".rename").click()
    for (let round = 0; round < 50 && find(".item").textContent === "before"; round++) {
      await new Promise<void>((resolve) => setTimeout(resolve, 0))
      if (find(".item").textContent === "before") held.step()
    }
    expect(find(".item").textContent).toBe("after")
    find(".item").click()
    await settle()
    expect(find("output").textContent).toBe('["after"]')
  })

  it("a controller opens the dialog that was just drawn", async () => {
    const controller = createDialogController()
    const Controlled = withoutModel("Controlled", (h) =>
      Dialog(h, {
        props: { controller },
        view: (dialog) =>
          contents(h).children(
            dialog.present("content")
              ? dialog.content(h.div).class("panel").children(dialog.title(h.h2).children("Title"))
              : null
          )
      })
    )
    const { find, settle } = mountHeld(Controlled)
    controller.open()
    await settle()
    expect(find(".panel")).not.toBeNull()
  })

  it("an overlay host asks a question that came right after it was drawn", async () => {
    const overlays = createOverlays()
    const Hosting = withoutModel("Hosting", (h) => h.div.children(OverlayHost(h, { props: { overlays } })))
    const { find, settle } = mountHeld(Hosting)
    void createConfirm({ overlays })({ title: "Delete the file?" })
    await settle()
    expect(find('[role="alertdialog"]').textContent).toContain("Delete the file?")
  })

  it("a preference set right after the draw reaches the element and the message", async () => {
    const density = createPreference({ attribute: "data-density", values: ["roomy", "compact"], defaultValue: "roomy" })
    const Heard = UiSchema.TaggedEnum({ Heard: { value: Schema.String } })
    const Following = Html.component({ name: "Following", model: Schema.String, message: Heard }).make({
      init: () => "",
      update: (_$, message) => message.value,
      subscriptions: () => [preferenceSubscription(density, (state) => Heard.Heard({ value: state.value }))],
      view: (h, value) => Preferences(h, { preferences: [density] }).children(h.output.children(value))
    })
    const { find, settle } = mountHeld(Following as never)
    density.set("compact")
    await settle()
    expect(find("output").textContent).toBe("compact")
    expect(find('[data-slot="preferences"]').getAttribute(density.attribute)).toBe("compact")
  })
})
