// @vitest-environment jsdom
import { createController, definePrimitive, selects } from "@ui-sdk/core"
import { observe, type ObservedChange } from "@ui-sdk/core/observe"
import * as React from "react"
import { flushSync } from "react-dom"
import { createRoot, type Root } from "react-dom/client"
import { renderToString } from "react-dom/server"
import { afterEach, expect, test, vi } from "vitest"
import { useAsyncOptions } from "../src/async-options"
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "../src/dialog"
import { Field } from "../src/field"
import { Input } from "../src/input"
import { Popover, PopoverContent, PopoverTrigger } from "../src/popover"
import { usePart, usePrimitive, type PrimitiveHandle } from "../src/primitive"
import { Toggle } from "../src/toggle"
import { TriggerMenu } from "../src/trigger-menu"
import { fakeEditor } from "../../core/test/fake-editor"

Element.prototype.getAnimations ??= () => []

// An instance's life as React sees it: StrictMode's thrown-away renders,
// <Activity> hiding a tree with its state, effects that start work, and
// event handlers that run before the built-in ones.

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })
// jsdom has no top layer. With one, popups render in place, as in a browser.
HTMLElement.prototype.showPopover ??= function (this: HTMLElement) {
  this.toggleAttribute("data-top-layer", true)
}
HTMLElement.prototype.hidePopover ??= function (this: HTMLElement) {
  this.removeAttribute("data-top-layer")
}

let root: Root | undefined
let cleanups: (() => void)[] = []

async function render(element: React.ReactNode) {
  const container = document.body.appendChild(document.createElement("div"))
  root = createRoot(container)
  await React.act(async () => root!.render(element))
  return container
}

afterEach(async () => {
  await React.act(async () => root?.unmount())
  root = undefined
  cleanups.forEach((cleanup) => cleanup())
  cleanups = []
  document.body.replaceChildren()
})

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms))
// A modal locks the page a frame after it shows, so a check waits for that frame.
const settle = () =>
  new Promise((done) => requestAnimationFrame(() => setTimeout(done, 5)))

const counter = definePrimitive({
  name: "counter",
  state: (_options: {}) => ({ count: 0 }),
  api: ({ store }) => ({
    increment: () => store.set({ count: store.get().count + 1 }),
  }),
  slots: (slot) => ({
    root: slot<{}, { count: number }>({
      state: ({ count }) => ({ count }),
      on: { click: (_event, { api }) => api.increment() },
    }),
  }),
})

function Counter() {
  const handle = usePrimitive(counter, {})
  return usePart(
    handle,
    "root",
    {},
    { children: (state: { count: number }) => state.count },
    "button"
  )
}

function Hideable({
  mode,
  children,
}: {
  mode: "visible" | "hidden"
  children: React.ReactNode
}) {
  return <React.Activity mode={mode}>{children}</React.Activity>
}

let textCounter: PrimitiveHandle<typeof counter> | undefined

// Renders its count as text, so no element binds: nothing in the page tells
// whether React hid it or removed it.
function TextCounter() {
  textCounter = usePrimitive(counter, {})
  return usePart(
    textCounter,
    "root",
    {},
    { render: (_props, state) => <>{state.count}</> }
  )
}

type LampController = { switchOn: () => void }

const lamp = definePrimitive({
  name: "lamp",
  options: { controller: "value" },
  state: (_options: { controller?: LampController }) => ({ on: false }),
  api: (context) => ({ switchOn: () => context.store.set({ on: true }) }),
  slots: (slot) => ({
    root: slot<{}, { on: boolean }>({ state: ({ on }) => ({ on }) }),
  }),
})

function Lamp({ controller }: { controller: LampController }) {
  const handle = usePrimitive(lamp, { controller })
  return usePart(
    handle,
    "root",
    {},
    { render: (_props, state) => <>{state.on ? "on" : "off"}</> }
  )
}

// React hides the elements at the top of a hidden tree, and never reaches a
// portal under one of them, so a popup rendered into a container hides itself.
const placements = [
  { placement: "in place", container: () => undefined },
  { placement: "in the body", container: () => document.body },
]

const dialog = () => document.querySelector<HTMLElement>('[role="dialog"]')
// Shown unless it or an element around it has `display: none`, as React and a hidden popup write it.
const rendered = (el: HTMLElement | null) => {
  for (let node = el; node; node = node.parentElement) {
    if (node.style.display === "none") {
      return false
    }
  }
  return !!el
}
// Whether the dialog shows, is in the top layer, and locks the page's scroll.
const effects = () => ({
  rendered: rendered(dialog()),
  topLayer: !!dialog()?.hasAttribute("data-top-layer"),
  locked: document.documentElement.style.overflow === "hidden",
})
const shown = { rendered: true, topLayer: true, locked: true }
const gone = { rendered: false, topLayer: false, locked: false }

// A page with a dialog and its trigger, inside an element, as pages are.
function SettingsPage({
  mode,
  ...options
}: { mode: "visible" | "hidden" } & React.ComponentProps<typeof Dialog>) {
  return (
    <Hideable mode={mode}>
      <main>
        <Dialog {...options}>
          <DialogTrigger>Settings</DialogTrigger>
          <DialogContent>
            <DialogTitle>Settings</DialogTitle>
          </DialogContent>
        </Dialog>
      </main>
    </Hideable>
  )
}

// Renders the page in a mode and lets its effects settle.
async function showPage(
  mode: "visible" | "hidden",
  options: React.ComponentProps<typeof Dialog>
) {
  const page = <SettingsPage mode={mode} {...options} />
  if (root) {
    await React.act(async () => root!.render(page))
  } else {
    await render(page)
  }
  await settle()
}

// Renders nothing until it has mounted, and its effects never run while its <Activity> hides.
function AfterMount(props: React.ComponentProps<"div">) {
  const [isMounted, setMounted] = React.useState(false)
  React.useEffect(() => setMounted(true), [])
  return isMounted ? <div {...props} /> : null
}

// Renders the content with an element of its own after it.
function WithNote(props: React.ComponentProps<"section">) {
  return (
    <>
      <section {...props} />
      <p data-note="">Saved a minute ago</p>
    </>
  )
}

test("a field inside a form leaves submitting to the form's own onSubmit", async () => {
  const submit = vi.fn((event: React.FormEvent) => event.preventDefault())
  const view = await render(
    <form onSubmit={submit}>
      <Field name="title">
        <input defaultValue="Draft" />
      </Field>
      <button type="submit">Submit</button>
    </form>
  )
  await React.act(async () => view.querySelector("button")!.click())
  expect(submit).toHaveBeenCalledTimes(1)
})

const signals: AbortSignal[] = []
const load = (_query: string, { signal }: { signal: AbortSignal }) => {
  signals.push(signal)
  return new Promise<string[]>(() => {})
}

function Options() {
  const { status } = useAsyncOptions(load, { immediate: true })
  return <p>{status}</p>
}

const choice = definePrimitive({
  name: "choice",
  state: (_options: {}) => ({ selected: "" }),
  api: ({ store }) => ({
    select: (selected: string) => store.set({ selected }),
  }),
  slots: (slot) => ({
    option: slot<{ target: string }, { selected: boolean }>({
      props: { target: "string" },
      state: (state, { props }) => ({
        selected: state.selected === props.target,
      }),
      selects: selects({ selected: ({ props }) => [props.target] }),
    }),
  }),
})

function Choice({ target }: { target: string }) {
  const handle = usePrimitive(choice, {})
  return (
    <>
      <button onClick={() => handle.api.select("after")}>Pick</button>
      {usePart(
        handle,
        "option",
        { target },
        { children: (state: { selected: boolean }) => String(state.selected) },
        "span"
      )}
    </>
  )
}

test("a part subscribes again when the prop it selects on changes", async () => {
  const { Effect, Schema } = await import("effect")
  const { Html } = await import("effect/ui/html")
  const { mounted, tick } = await import("./base/helpers")
  const { createParts } = await import("../src/create-parts")
  const Options = createParts(choice, { option: "span" })
  let select = (_selected: string) => {}
  const Page = Html.component({
    name: "Page",
    model: Schema.String,
    message: Schema.Struct({ target: Schema.String }),
  }).make({
    init: () => "before",
    update: (_$, message) => message.target,
    view: (h, target) =>
      h.div.children(
        h.button.on("click", () => ({ target: "after" })),
        Options(h, {
          view: (parts) => {
            select = parts.api.select
            return parts
              .option(h.span, { target })
              .children(String(parts.stateOf("option", { target }).selected))
          },
        })
      ),
  })
  await mounted(Page, (app) =>
    Effect.gen(function* () {
      app.querySelector("button")!.click()
      yield* tick
      select("after")
      yield* tick
      expect(app.querySelector("span")!.textContent).toBe("true")
    })
  )
})

test("a dialog whose content takes an inline ref leaves Escape to the popover opened inside it", async () => {
  function Settings() {
    const [open, setOpen] = React.useState(false)
    return (
      <Dialog defaultOpen>
        <DialogContent ref={(el) => void el}>
          <DialogTitle>Settings</DialogTitle>
          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger>Filters</PopoverTrigger>
            <PopoverContent>Filter list</PopoverContent>
          </Popover>
        </DialogContent>
      </Dialog>
    )
  }
  const view = await render(<Settings />)
  await React.act(async () =>
    view.querySelector<HTMLElement>('[aria-haspopup="dialog"]')!.click()
  )
  await React.act(() => settle())
  await React.act(async () => {
    document.activeElement!.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Escape", bubbles: true })
    )
  })
  await React.act(() => settle())
  expect(view.textContent).not.toContain("Filter list")
  expect(view.querySelector('[role="dialog"]')?.hasAttribute("data-open")).toBe(
    true
  )
})
