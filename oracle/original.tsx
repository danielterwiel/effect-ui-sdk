import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@ui-sdk/react/collapsible"
import { flushSync } from "react-dom"
import { createRoot } from "react-dom/client"
import type { Subjects } from "./kit/types.ts"

export const subjects: Subjects = {
  collapsible: ({ root, callback }) => {
    const reactRoot = createRoot(root)
    const onOpenChange = callback("onOpenChange")
    flushSync(() => {
      reactRoot.render(
        <Collapsible onOpenChange={(open, details) => onOpenChange(open, details.reason)}>
          <CollapsibleTrigger data-testid="trigger">Details</CollapsibleTrigger>
          <CollapsiblePanel data-testid="panel">More text</CollapsiblePanel>
        </Collapsible>
      )
    })
    return { unmount: () => reactRoot.unmount() }
  }
}
