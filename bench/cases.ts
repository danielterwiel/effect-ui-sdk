import type { BenchPlan } from "../scripts/bench/types.ts"

export const plan: BenchPlan = {
  runs: 15,
  cases: [
    { name: "first mount", note: "seven components: collapsible, dialog, popover, tabs, accordion, progress, toggle group" },
    { name: "collapsible: mount, then open and close 50 times" },
    { name: "tabs: mount, then switch 50 times" },
    { name: "toggle group: mount, then press 50 times" }
  ]
}
