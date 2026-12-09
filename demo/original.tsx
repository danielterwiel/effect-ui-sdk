import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@ui-sdk/react/collapsible"
import { flushSync } from "react-dom"
import { createRoot } from "react-dom/client"

export const mount = (root: HTMLElement): void => {
  flushSync(() => {
    createRoot(root).render(
      <Collapsible>
        <CollapsibleTrigger data-testid="collapsible-trigger">Details</CollapsibleTrigger>
        <CollapsiblePanel data-testid="collapsible-panel">More text</CollapsiblePanel>
      </Collapsible>
    )
  })
}
