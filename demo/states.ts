import type { DemoState } from "../scripts/screens/types.ts"

const viewport = { width: 640, height: 520 }

export const states: ReadonlyArray<DemoState> = [
  { name: "initial", steps: [], viewport },
  { name: "collapsible open", steps: [["click", "[data-testid=trigger]"]], viewport },
  { name: "dialog open", steps: [["click", "[data-testid=dialog-trigger]"]], viewport },
  { name: "popover open", steps: [["click", "[data-testid=popover-trigger]"]], viewport },
  { name: "second tab", steps: [["click", "[data-testid=tab-two]"]], viewport },
  { name: "last tab by keyboard", steps: [["focus", "[data-testid=tab-one]"], ["press", "End"]], viewport },
  { name: "accordion item open", steps: [["click", "[data-testid=section-returns]"]], viewport },
  { name: "two toggles pressed", steps: [["click", "[data-testid=toggle-bold]"], ["click", "[data-testid=toggle-strike]"]], viewport }
]
