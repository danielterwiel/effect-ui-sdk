import type { BenchPlan } from "../scripts/bench/types.ts"

export const plan: BenchPlan = {
  runs: 15,
  cases: [
    { name: "first mount", note: "one page for each of 20 component families" },
    { name: "collapsible: mount, then open and close 50 times" },
    { name: "tabs: mount, then switch 50 times" },
    { name: "toggle group: mount, then press 50 times" },
    { name: "select: mount, then open and close 25 times" }
  ]
}
