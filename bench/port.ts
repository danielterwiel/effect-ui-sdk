import { mountView } from "../oracle/port.ts"
import { shown } from "../oracle/samples.ts"
import type { BenchCases } from "../scripts/bench/types.ts"
import { openSelect, pressToggles, switchTabs, toggleCollapsible } from "./drive.ts"

const silent = () => () => undefined

const child = (root: HTMLElement): HTMLElement => root.appendChild(document.createElement("div"))

export const cases: BenchCases = {
  "first mount": async (root) => {
    for (const name of shown) {
      await mountView(name, child(root), silent)
    }
  },
  "collapsible: mount, then open and close 50 times": async (root) => {
    await mountView("collapsible", root, silent)
    await toggleCollapsible(root, 50)
  },
  "tabs: mount, then switch 50 times": async (root) => {
    await mountView("tabs", root, silent)
    await switchTabs(root, 50)
  },
  "toggle group: mount, then press 50 times": async (root) => {
    await mountView("toggles", root, silent)
    await pressToggles(root, 50)
  },
  "select: mount, then open and close 25 times": async (root) => {
    await mountView("select", root, silent)
    await openSelect(root, 25)
  }
}
