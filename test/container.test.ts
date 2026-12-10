import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { mountProduction } from "effect-ui-harness/production.ts"
import { afterEach, describe, expect, it } from "vitest"
import { Dialog } from "../src/dialog.ts"
import { Drawer } from "../src/drawer.ts"
import { contents } from "../src/primitive.ts"

const withoutAnimations = (): Array<Animation> => []
Element.prototype.getAnimations ??= withoutAnimations

class NoResizes {
  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
}
globalThis.ResizeObserver ??= NoResizes

const settled = () => new Promise<void>((resolve) => setTimeout(resolve, 40))

const Message = UiSchema.TaggedEnum({
  Counted: {},
  Surrounded: {},
  Hidden: {}
})

const Model = Schema.Struct({ count: Schema.Number, around: Schema.Number, shown: Schema.Boolean })

const makeApp = (container: () => HTMLElement | undefined, inline = false) =>
  Html.component({ name: "ContainerApp", model: Model, message: Message }).make({
    init: () => ({ count: 0, around: 0, shown: true }),
    update: ($, message) =>
      Message.match(message, {
        Counted: () => ({ ...$.model, count: $.model.count + 1 }),
        Surrounded: () => ({ ...$.model, around: $.model.around + 1 }),
        Hidden: () => ({ ...$.model, shown: false })
      }),
    view: (h, model) =>
      h.section
        .class("around")
        .on("click", () => Message.Surrounded())
        .children(
          h.output.class("count").children(String(model.count)),
          h.output.class("around-count").children(String(model.around)),
          h.button
            .class("hide")
            .on("click", () => Message.Hidden())
            .children("Hide"),
          model.shown
            ? Dialog(h, {
                props: { container: container() ?? null },
                view: (dialog) =>
                  contents(h).children(
                    dialog.trigger(h.button).class("open").children("Open"),
                    dialog.present("backdrop") ? dialog.backdrop(h.div).class("backdrop") : null,
                    dialog.present("content")
                      ? dialog
                          .content(h.div, inline ? { inline: true } : {})
                          .class("panel")
                          .children(
                            dialog.title(h.h2).children("Title"),
                            h.button
                              .class("count-up")
                              .on("click", () => Message.Counted())
                              .children("Count"),
                            dialog.close(h.button).class("close").children("Close")
                          )
                      : null
                  )
              })
            : null
        )
  })

let target: HTMLElement
let mounted: Awaited<ReturnType<typeof mountProduction>> | undefined

const open = async (inline = false, container: () => HTMLElement | undefined = () => target) => {
  target = document.body.appendChild(document.createElement("div"))
  target.id = "portal-root"
  mounted = await mountProduction(makeApp(container, inline), {})
  await settled()
  mounted.container.querySelector<HTMLElement>(".open")!.click()
  await settled()
  return mounted.container
}

afterEach(async () => {
  await mounted?.unmount()
  mounted = undefined
  document.body.replaceChildren()
})

describe("the container option", () => {
  it("renders the content and the backdrop as children of the container, and leaves a hidden element where each was", async () => {
    const app = await open()
    const panel = target.querySelector(":scope > [data-slot=dialog-content]")
    expect(panel?.classList.contains("panel")).toBe(true)
    expect(target.querySelector(":scope > [data-slot=dialog-backdrop]")).not.toBeNull()
    expect(app.querySelector("[data-slot=dialog-content]")).toBeNull()
    expect(app.querySelector("[data-slot=dialog-backdrop]")).toBeNull()
    const homes = [...app.querySelectorAll<HTMLElement>("[data-ui-sdk-home]")]
    expect(homes.map((home) => home.getAttribute("data-ui-sdk-home"))).toEqual(["backdrop", "content"])
    expect(homes.every((home) => home.hidden && home.childNodes.length === 0)).toBe(true)
  })

  it("stays in place without a container, with no element around the content", async () => {
    const app = await open(false, () => undefined)
    expect(app.querySelector("[data-slot=dialog-content]")).not.toBeNull()
    expect(app.querySelector("[data-ui-sdk-home]")).toBeNull()
    expect(target.childNodes.length).toBe(0)
  })

  it("stays in place when the content is inline", async () => {
    const app = await open(true)
    expect(app.querySelector("[data-slot=dialog-content]")).not.toBeNull()
    expect(target.querySelector("[data-slot=dialog-content]")).toBeNull()
  })

  it("runs a handler of the view's on an element inside the moved content", async () => {
    const app = await open()
    target.querySelector<HTMLElement>(".count-up")!.click()
    await settled()
    expect(app.querySelector(".count")?.textContent).toBe("1")
    target.querySelector<HTMLElement>(".count-up")!.click()
    await settled()
    expect(app.querySelector(".count")?.textContent).toBe("2")
    expect(app.querySelector(".around-count")?.textContent).toBe("1")
    expect(target.querySelector("[data-slot=dialog-content]")).not.toBeNull()
  })

  it("gives an event inside the moved content that no element there handles to the nearest handler around the dialog, as in place", async () => {
    const app = await open()
    expect(app.querySelector(".around-count")?.textContent).toBe("1")
    target.querySelector<HTMLElement>("h2")!.click()
    await settled()
    expect(app.querySelector(".around-count")?.textContent).toBe("2")
    expect(app.querySelector(".count")?.textContent).toBe("0")
  })

  it("takes the content out of the container when the dialog closes, and renders into it again when it opens again", async () => {
    const app = await open()
    target.querySelector<HTMLElement>(".close")!.click()
    await settled()
    expect(target.childNodes.length).toBe(0)
    expect(app.querySelector("[data-ui-sdk-home]")).toBeNull()
    expect(app.querySelector("[data-slot=dialog-content]")).toBeNull()
    app.querySelector<HTMLElement>(".open")!.click()
    await settled()
    expect(target.querySelector(":scope > [data-slot=dialog-content]")).not.toBeNull()
  })

  it("takes an open dialog's content out of the container when the view stops rendering the dialog", async () => {
    const app = await open()
    app.querySelector<HTMLElement>(".hide")!.click()
    await settled()
    expect(target.childNodes.length).toBe(0)
    expect(app.querySelector("[data-ui-sdk-home]")).toBeNull()
  })

  it("takes an open dialog's content out of the container when the app unmounts", async () => {
    await open()
    await mounted!.unmount()
    mounted = undefined
    expect(target.childNodes.length).toBe(0)
  })

  it("renders the parts of two dialogs that are siblings in one element into the container, each in its own place", async () => {
    target = document.body.appendChild(document.createElement("div"))
    const Pair = Html.component({ name: "ContainerPair", model: Schema.Null, message: Schema.Never }).make({
      init: () => null,
      update: ($) => $.model,
      view: (h) =>
        Dialog(h, {
          key: "first",
          props: { container: target, defaultOpen: true },
          view: (first) =>
            Dialog(h, {
              key: "second",
              props: { container: target, defaultOpen: true },
              view: (second) =>
                h.section.children(
                  first.trigger(h.button).children("First"),
                  first.present("backdrop") ? first.backdrop(h.div).class("first-backdrop") : null,
                  first.present("content")
                    ? first.content(h.div).class("first-panel").children(first.title(h.h2).children("First title"))
                    : null,
                  second.trigger(h.button).children("Second"),
                  second.present("backdrop") ? second.backdrop(h.div).class("second-backdrop") : null,
                  second.present("content")
                    ? second.content(h.div).class("second-panel").children(second.title(h.h2).children("Second title"))
                    : null
                )
            })
        })
    })
    mounted = await mountProduction(Pair, {})
    await settled()
    expect([...target.children].map((child) => child.className).sort()).toEqual([
      "first-backdrop",
      "first-panel",
      "second-backdrop",
      "second-panel"
    ])
    const homes = [...mounted.container.querySelectorAll<HTMLElement>("section > [data-ui-sdk-home]")]
    expect(homes.map((home) => home.getAttribute("data-ui-sdk-home"))).toEqual(["backdrop", "content", "backdrop", "content"])
    expect(homes.every((home) => home.hidden && home.childNodes.length === 0)).toBe(true)
  })

  it("renders a drawer's backdrop and viewport into the container, in that order, with the content inside the viewport", async () => {
    target = document.body.appendChild(document.createElement("div"))
    const Sheet = Html.component({ name: "ContainerDrawer", model: Schema.Null, message: Schema.Never }).make({
      init: () => null,
      update: ($) => $.model,
      view: (h) =>
        Drawer(h, {
          props: { container: target, defaultOpen: true },
          view: (drawer) =>
            contents(h).children(
              drawer.trigger(h.button).children("Open"),
              drawer.present("backdrop") ? drawer.backdrop(h.div) : null,
              drawer.present("viewport")
                ? drawer
                    .viewport(h.div)
                    .children(drawer.present("content") ? drawer.content(h.div).children(drawer.title(h.h2).children("Title")) : null)
                : null
            )
        })
    })
    mounted = await mountProduction(Sheet, {})
    await settled()
    expect([...target.children].map((child) => child.getAttribute("data-slot"))).toEqual([
      "drawer-backdrop",
      "drawer-viewport"
    ])
    expect(target.querySelector("[data-slot=drawer-viewport] > [data-slot=drawer-content] h2")?.textContent).toBe("Title")
    expect(mounted.container.querySelectorAll("[data-ui-sdk-home]").length).toBe(2)
    await mounted.unmount()
    mounted = undefined
    expect(target.childNodes.length).toBe(0)
  })
})
