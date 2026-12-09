import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@ui-sdk/react/collapsible"
import { flushSync } from "react-dom"
import { createRoot } from "react-dom/client"
import type { BenchCases } from "../scripts/bench/types.ts"

const mount = (root: HTMLElement): void => {
  flushSync(() => {
    createRoot(root).render(
      <Collapsible>
        <CollapsibleTrigger data-testid="trigger">Details</CollapsibleTrigger>
        <CollapsiblePanel data-testid="panel">More text</CollapsiblePanel>
      </Collapsible>
    )
  })
}

export const cases: BenchCases = {
  "first mount": mount
}
