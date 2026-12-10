import { Schema } from "effect"
import { UiSchema, type View } from "effect/ui"
import { Html } from "effect/ui/html"
import { mountProduction } from "effect-ui-harness/production.ts"
import { afterEach, beforeEach, describe, expect, it } from "vitest"
import { Dialog } from "../src/dialog.ts"
import { Drawer } from "../src/drawer.ts"
import { Menu } from "../src/menu.ts"
import { Popover } from "../src/popover.ts"
import { Select } from "../src/select.ts"
import { Tooltip } from "../src/tooltip.ts"

const withoutAnimations = (): Array<Animation> => []
Element.prototype.getAnimations ??= withoutAnimations

class NoResizes {
  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
}
globalThis.ResizeObserver ??= NoResizes

const settled = () => new Promise<void>((resolve) => setTimeout(resolve, 60))

type H = Html.H<never>
type Options = { readonly container: Element | null; readonly defaultOpen: true }

const families: Record<string, { readonly moved: string; readonly view: (h: H, props: Options) => View.Content<never, any> }> = {
  dialog: {
    moved: "dialog-content",
    view: (h, props) =>
      Dialog(h, {
        props,
        view: (dialog) =>
          h.div.children(
            dialog.trigger(h.button).children("Open"),
            dialog.present("content") ? dialog.content(h.div).children(dialog.title(h.h2).children("Title"), h.input.id("inside")) : null
          )
      })
  },
  popover: {
    moved: "popover-content",
    view: (h, props) =>
      Popover(h, {
        props,
        view: (popover) =>
          h.div.children(
            popover.trigger(h.button).children("Open"),
            popover.present("content") ? popover.content(h.div).children(h.input.id("inside")) : null
          )
      })
  },
  menu: {
    moved: "menu-content",
    view: (h, props) =>
      Menu(h, {
        props,
        view: (menu) =>
          h.div.children(
            menu.trigger(h.button).children("Open"),
            menu.present("content") ? menu.content(h.div).children(menu.item(h.div, { value: "new" }).children("New")) : null
          )
      })
  },
  select: {
    moved: "select-content",
    view: (h, props) =>
      Select(h, {
        props,
        view: (select) =>
          h.div.children(
            select.trigger(h.button).children(select.value(h.span).children(select.stateOf("value").label)),
            select.present("content") ? select.content(h.div).children(select.item(h.div, { value: "pro" }).children("Pro")) : null
          )
      })
  },
  tooltip: {
    moved: "tooltip-content",
    view: (h, props) =>
      Tooltip(h, {
        props,
        view: (tooltip) =>
          h.div.children(
            tooltip.trigger(h.button).children("Open"),
            tooltip.present("content") ? tooltip.content(h.div).children("Text") : null
          )
      })
  },
  drawer: {
    moved: "drawer-viewport",
    view: (h, props) =>
      Drawer(h, {
        props,
        view: (drawer) =>
          h.div.children(
            drawer.trigger(h.button).children("Open"),
            drawer.present("viewport")
              ? drawer.viewport(h.div).children(drawer.content(h.div).children(drawer.title(h.h2).children("Title"), h.input.id("inside")))
              : null
          )
      })
  }
}

const Message = UiSchema.TaggedEnum({ Moved: {} })

let first: HTMLElement
let second: HTMLElement
let shownIn: Array<string>
let topLayer: HTMLStyleElement

const makeApp = (view: (h: H, props: Options) => View.Content<never, any>) =>
  Html.component({ name: "ChangedContainer", model: Schema.Struct({ moved: Schema.Boolean }), message: Message }).make({
    init: () => ({ moved: false }),
    update: () => ({ moved: true }),
    view: (h, model) => view(h as never, { container: model.moved ? second : first, defaultOpen: true }) as never
  })

let mounted: Awaited<ReturnType<typeof mountProduction<ReturnType<typeof makeApp>>>> | undefined

const open = async (name: string) => {
  mounted = await mountProduction(makeApp(families[name]!.view), {})
  await settled()
}

beforeEach(() => {
  first = document.body.appendChild(document.createElement("div"))
  first.id = "first"
  second = document.body.appendChild(document.createElement("div"))
  second.id = "second"
  shownIn = []
  topLayer = document.head.appendChild(document.createElement("style"))
  topLayer.textContent = "[popover] { display: block !important }"
  HTMLElement.prototype.showPopover = function () {
    shownIn.push(`${this.parentElement?.id} ${this.getAttribute("data-slot")}`)
  }
})

afterEach(async () => {
  await mounted?.unmount()
  mounted = undefined
  document.body.replaceChildren()
  topLayer.remove()
  Reflect.deleteProperty(HTMLElement.prototype, "showPopover")
})

describe("another container while the popup is open", () => {
  it.each(Object.keys(families))("shows the %s again in the new container", async (name) => {
    const { moved } = families[name]!
    await open(name)
    expect(shownIn).toContain(`first ${moved}`)
    shownIn = []
    mounted!.root.send(Message.Moved())
    await settled()
    expect(first.childNodes.length).toBe(0)
    expect(second.querySelectorAll(`:scope > [data-slot=${moved}]`).length).toBe(1)
    expect(shownIn).toContain(`second ${moved}`)
  })

  it.each(Object.keys(families))("shows the %s in the new container when the old one has left the page", async (name) => {
    const { moved } = families[name]!
    await open(name)
    first.remove()
    shownIn = []
    mounted!.root.send(Message.Moved())
    await settled()
    expect(second.querySelectorAll(`:scope > [data-slot=${moved}]`).length).toBe(1)
    expect(shownIn).toContain(`second ${moved}`)
    await mounted!.unmount()
    mounted = undefined
    expect(second.childNodes.length).toBe(0)
  })

  it.each(["dialog", "drawer"])("keeps focus inside the %s", async (name) => {
    await open(name)
    first.querySelector<HTMLElement>("#inside")!.focus()
    expect(first.contains(document.activeElement)).toBe(true)
    mounted!.root.send(Message.Moved())
    await settled()
    expect(second.contains(document.activeElement)).toBe(true)
  })
})
