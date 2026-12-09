import type { BenchPlan } from "../scripts/bench/types.ts"

export const plan: BenchPlan = {
  runs: 10,
  cases: [{ name: "first mount" }]
}
