import type { DemoState } from "../scripts/screens/types.ts"

export const states: ReadonlyArray<DemoState> = [
  { name: "initial", steps: [] },
  { name: "collapsible open", steps: [["click", "[data-testid=collapsible-trigger]"]] }
]
