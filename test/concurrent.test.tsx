// @vitest-environment jsdom
import { definePrimitive } from "@ui-sdk/core"
import * as React from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, expect, test, vi } from "vitest"
import { fakeEditor } from "../../core/test/fake-editor"
import { createAgent } from "../src/agent"
import {
  Menu,
  MenuContent,
  MenuRadioGroup,
  MenuRadioItem,
  MenuTrigger,
} from "../src/menu"
import {
  NumberInput,
  NumberInputControl,
  NumberInputGroup,
  NumberInputScrubArea,
} from "../src/number-input"
import { usePart, usePrimitive, type PrimitiveHandle } from "../src/primitive"
import {
  createTabsController,
  Tabs,
  TabsList,
  TabsPanel,
  TabsTab,
} from "../src/tabs"
import { Tree, TreeGroup, TreeItem, TreeItemLabel } from "../src/tree"
import { TriggerMenu } from "../src/trigger-menu"

// Parts under React's concurrent features: transitions that suspend, renders
// React throws away, Suspense hiding a tree and <Activity> hiding it longer.
// They should behave like plain React state.

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })
// jsdom has no Web Animations API, which presence asks when a panel leaves.
Element.prototype.getAnimations ??= () => []

// Before anything renders, so it hears every instance.
const agent = createAgent()

let root: Root | undefined

async function render(element: React.ReactNode) {
  const container = document.body.appendChild(document.createElement("div"))
  root = createRoot(container)
  await React.act(async () => root!.render(element))
  return container
}

afterEach(async () => {
  await React.act(async () => root?.unmount())
  root = undefined
  document.body.replaceChildren()
})

const tab = (container: HTMLElement, name: string) =>
  [...container.querySelectorAll<HTMLElement>('[role="tab"]')].find(
    (el) => el.textContent === name
  )!

function Suspends({ until }: { until?: Promise<void> }) {
  if (until) {
    React.use(until)
  }
  return null
}

let select = (_value: string) => {}

function SlowBilling({ until }: { until: Promise<void> }) {
  const [value, setValue] = React.useState("account")
  select = (next) => React.startTransition(() => setValue(next))
  return (
    <Tabs value={value} onValueChange={(next) => setValue(next as string)}>
      <TabsList>
        <TabsTab value="account">Account</TabsTab>
        <TabsTab value="billing">Billing</TabsTab>
      </TabsList>
      <React.Suspense fallback={<p>Loading</p>}>
        <TabsPanel value="account">Account settings</TabsPanel>
        <TabsPanel value="billing">
          <Suspends until={until} />
          Billing settings
        </TabsPanel>
      </React.Suspense>
    </Tabs>
  )
}

let disable = () => {}
const never = new Promise<void>(() => {})

function DisabledInTransition() {
  const [disabled, setDisabled] = React.useState(false)
  disable = () => React.startTransition(() => setDisabled(true))
  return (
    <React.Suspense fallback={null}>
      <Tabs defaultValue="account">
        <TabsList>
          <TabsTab value="account">Account</TabsTab>
          <TabsTab value="billing" disabled={disabled}>
            Billing
          </TabsTab>
        </TabsList>
        <Suspends until={disabled ? never : undefined} />
      </Tabs>
    </React.Suspense>
  )
}

function HiddenTabs({ until }: { until?: Promise<void> }) {
  return (
    <React.Suspense fallback={<p>Loading</p>}>
      <Tabs defaultValue="account" aria-label="Settings">
        <TabsList>
          <TabsTab value="account">Account</TabsTab>
          <TabsTab value="billing">Billing</TabsTab>
        </TabsList>
      </Tabs>
      <Suspends until={until} />
    </React.Suspense>
  )
}

function ActivityTabs({ mode }: { mode: "visible" | "hidden" }) {
  return (
    <React.Activity mode={mode}>
      <Tabs defaultValue="account">
        <TabsList>
          <TabsTab value="account">Account</TabsTab>
          <TabsTab value="billing">Billing</TabsTab>
        </TabsList>
      </Tabs>
    </React.Activity>
  )
}

const controller = createTabsController()
let replace = () => {}

function ControlledByKey() {
  const [version, setVersion] = React.useState(1)
  replace = () => React.startTransition(() => setVersion(2))
  return (
    <React.Suspense fallback={null}>
      <Tabs key={version} controller={controller} defaultValue="account">
        <TabsList>
          <TabsTab value="account">Account</TabsTab>
          <TabsTab value="billing">Billing</TabsTab>
        </TabsList>
        <Suspends until={version === 2 ? never : undefined} />
      </Tabs>
    </React.Suspense>
  )
}

let setQuantity = (_value: number) => {}

function Quantity() {
  const [value, setValue] = React.useState<number | null>(1)
  setQuantity = setValue
  return (
    <NumberInput value={value} onValueChange={setValue}>
      <NumberInputScrubArea>Quantity</NumberInputScrubArea>
      <NumberInputGroup>
        <NumberInputControl aria-label="Quantity" />
      </NumberInputGroup>
    </NumberInput>
  )
}

test("parts that read a root's handle through their own context render a controlled change", async () => {
  const view = await render(<Quantity />)
  await React.act(async () => setQuantity(2))
  expect(view.querySelector("input")!.value).toBe("2")
})

function Align() {
  const [align, setAlign] = React.useState("left")
  return (
    <Menu defaultOpen>
      <MenuTrigger>Edit</MenuTrigger>
      <MenuContent>
        <MenuRadioGroup value={align} onValueChange={setAlign}>
          <MenuRadioItem value="left" closeOnSelect={false}>
            Left
          </MenuRadioItem>
          <MenuRadioItem value="right" closeOnSelect={false}>
            Right
          </MenuRadioItem>
        </MenuRadioGroup>
      </MenuContent>
    </Menu>
  )
}

test("parts that read another part's props follow it when it commits, like radio items their group", async () => {
  await render(<Align />)
  const item = (name: string) =>
    [...document.querySelectorAll<HTMLElement>('[role="menuitemradio"]')].find(
      (el) => el.textContent === name
    )!
  await React.act(async () => item("Right").click())
  expect(item("Right").getAttribute("aria-checked")).toBe("true")
  expect(item("Left").getAttribute("aria-checked")).toBe("false")
})

const list = definePrimitive({
  name: "list",
  state: (_options: {}) => ({}),
  api: ({ parts }) => ({
    items: () =>
      [...parts()]
        .filter((part) => part.slot === "item")
        .map((part) => part.key),
  }),
  slots: (slot) => ({
    root: slot({}),
    item: slot<{ value: string }>({ props: { value: "string" } }),
  }),
})

let search = (_query: string) => {}

function Results() {
  const [query, setQuery] = React.useState("a")
  search = setQuery
  return (
    <>
      {[0, 1, 2].map((i) => (
        <Result key={`${query}${i}`} value={`${query}${i}`} />
      ))}
      {query === "slow" ? <Suspends until={never} /> : null}
    </>
  )
}

function Result({ value }: { value: string }) {
  return usePart(list, "item", { value }, {}, "li")
}

let results: PrimitiveHandle<typeof list>

function List() {
  results = usePrimitive(list, {})
  const children = (
    <React.Suspense fallback={null}>
      <Results />
    </React.Suspense>
  )
  return usePart(results, "root", {}, { children }, "ul")
}

let addFile = (_name: string) => {}

function NewFile() {
  const [name, setName] = React.useState<string>()
  addFile = setName
  if (!name) {
    return null
  }
  return (
    <TreeItem value={name}>
      <TreeItemLabel>{name}</TreeItemLabel>
      {name === "draft" ? <Suspends until={never} /> : null}
    </TreeItem>
  )
}

let renameTab = (_id: string) => {}
let rerenderPanel = () => {}

function PanelWithCount() {
  const [count, setCount] = React.useState(0)
  rerenderPanel = () => setCount((value) => value + 1)
  return <TabsPanel value="account">Account {count}</TabsPanel>
}

function RenamedInTransition() {
  const [id, setId] = React.useState("first")
  renameTab = (next) => React.startTransition(() => setId(next))
  return (
    <Tabs defaultValue="account">
      <TabsList aria-label="Settings">
        <TabsTab value="account" id={id}>
          Account
        </TabsTab>
      </TabsList>
      <PanelWithCount />
      <React.Suspense fallback={null}>
        <Suspends until={id === "first" ? undefined : never} />
      </React.Suspense>
    </Tabs>
  )
}
