import { Schema } from "effect"
import { Html } from "effect/ui/html"
import { mountProduction } from "effect-ui-harness/production.ts"
import { expect, test, vi } from "vitest"
import { Tabs } from "../src/tabs.ts"

Element.prototype.getAnimations ??= () => []

const settled = () => new Promise<void>((resolve) => setTimeout(resolve, 20))

async function mount(tabs: ReadonlyArray<string>, late: string, onValueChange?: () => void) {
  const Page = Html.component({ name: "Page", model: Schema.Boolean, message: Schema.Boolean }).make({
    init: () => false,
    update: (_$, message) => message,
    view: (h, loaded) =>
      h.div.children(
        h.button.id("load").on("click", () => true),
        Tabs(h, {
          props: { defaultValue: late, ...(onValueChange && { onValueChange }) },
          view: (parts) =>
            parts.root(h.div).children(
              parts
                .list(h.div)
                .attr("aria-label", "Settings")
                .children(
                  ...[...tabs, ...(loaded ? [late] : [])].map((value) =>
                    parts.tab(h.button.key(value), { value }).children(value)
                  )
                ),
              ...[...tabs, late].map((value) =>
                parts.present("panel", { value })
                  ? parts.panel(h.div.key(`${value}-panel`), { value }).children(`${value} panel`)
                  : null
              )
            ),
        })
      ),
  })
  const mounted = await mountProduction(Page, {})
  const host = mounted.container
  const act = async (el: HTMLElement) => {
    el.click()
    await settled()
  }
  await settled()
  return { ...mounted, host, act, loaded: () => act(host.querySelector<HTMLElement>("#load")!) }
}

const selected = (host: HTMLElement) =>
  [...host.querySelectorAll('[role="tab"][aria-selected="true"]')].map(
    (tab) => tab.textContent
  )

test("the default tab is selected once it binds after the others", async () => {
  const onValueChange = vi.fn()
  const { host, loaded, unmount } = await mount(["general"], "billing", onValueChange)
  expect(selected(host)).toEqual(["general"])
  await loaded()
  expect(selected(host)).toEqual(["billing"])
  expect(
    host.querySelector('[role="tabpanel"]:not([hidden])')?.textContent
  ).toBe("billing panel")
  expect(onValueChange).not.toHaveBeenCalled()
  await unmount()
})

test("a tab picked before the default's tab binds stays selected", async () => {
  const { host, act, loaded, unmount } = await mount(["general", "team"], "billing")
  await act(host.querySelectorAll<HTMLElement>('[role="tab"]')[1]!)
  await loaded()
  expect(selected(host)).toEqual(["team"])
  await unmount()
})

test("a tab picked and left before the default's tab binds keeps the pick", async () => {
  const { host, act, loaded, unmount } = await mount(["general", "team"], "billing")
  const tabs = host.querySelectorAll<HTMLElement>('[role="tab"]')
  await act(tabs[1]!)
  await act(tabs[0]!)
  await loaded()
  expect(selected(host)).toEqual(["general"])
  await unmount()
})
