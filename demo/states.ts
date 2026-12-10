import type { DemoState } from "../scripts/screens/types.ts"

const viewport = { width: 640, height: 1400 }

export const states: ReadonlyArray<DemoState> = [
  { name: "initial", steps: [], viewport },
  { name: "collapsible open", steps: [["click", "[data-testid=trigger]"]], viewport },
  { name: "dialog open", steps: [["click", "[data-testid=dialog-trigger]"]], viewport },
  { name: "popover open", steps: [["click", "[data-testid=popover-trigger]"]], viewport },
  { name: "second tab", steps: [["click", "[data-testid=tab-two]"]], viewport },
  { name: "last tab by keyboard", steps: [["focus", "[data-testid=tab-one]"], ["press", "End"]], viewport },
  { name: "accordion item open", steps: [["click", "[data-testid=section-returns]"]], viewport },
  { name: "two toggles pressed", steps: [["click", "[data-testid=toggle-bold]"], ["click", "[data-testid=toggle-strike]"]], viewport },
  { name: "alert dialog open", steps: [["click", "[data-testid=alert-trigger]"]], viewport },
  { name: "two checkboxes checked", steps: [["click", "[data-testid=check-scale]"]], viewport },
  { name: "combobox open", steps: [["focus", "[data-testid=combo-input]"], ["press", "ArrowDown"]], viewport },
  { name: "context menu open", steps: [["focus", "[data-testid=context-area]"], ["press", "Shift+F10"]], viewport },
  { name: "menu open", steps: [["click", "[data-testid=menu-trigger]"]], viewport },
  { name: "radio picked", steps: [["click", "[data-testid=radio-pro]"]], viewport },
  { name: "select open", steps: [["click", "[data-testid=select-trigger]"]], viewport },
  { name: "switch on", steps: [["click", "[data-testid=switch]"]], viewport },
  { name: "tooltip open", steps: [["focus", "[data-testid=switch]"], ["press", "Tab"]], viewport }
]
