import { mountView } from "../oracle/original.tsx"
import { shown } from "../oracle/samples.ts"
import type { BenchCases } from "../scripts/bench/types.ts"
import { openSelect, pressToggles, switchTabs, toggleCollapsible } from "./drive.ts"

const silent = () => () => undefined

const child = (root: HTMLElement): HTMLElement => root.appendChild(document.createElement("div"))

export const cases: BenchCases = {
  "first mount": (root) => {
    for (const name of shown) {
      mountView(name, child(root), silent)
    }
  },
  "collapsible: mount, then open and close 50 times": (root) => {
    mountView("collapsible", root, silent)
    return toggleCollapsible(root, 50)
  },
  "tabs: mount, then switch 50 times": (root) => {
    mountView("tabs", root, silent)
    return switchTabs(root, 50)
  },
  "toggle group: mount, then press 50 times": (root) => {
    mountView("toggles", root, silent)
    return pressToggles(root, 50)
  },
  "select: mount, then open and close 25 times": (root) => {
    mountView("select", root, silent)
    return openSelect(root, 25)
  }
}
