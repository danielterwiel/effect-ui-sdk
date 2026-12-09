import { collapsible } from "@ui-sdk/core/collapsible"
import { createParts } from "./create-parts.ts"

const Collapsible = /* @__PURE__ */ createParts(collapsible, {
  root: "div",
  trigger: "button",
  panel: "div",
})

export { createCollapsibleController } from "@ui-sdk/core/collapsible"
export type {
  CollapsibleApi,
  CollapsibleChangeOptions,
  CollapsibleController,
  CollapsibleOpenChangeReason,
  CollapsibleOptions,
  CollapsiblePanelProps,
  CollapsiblePanelState,
  CollapsiblePrimitive,
  CollapsibleState,
  CollapsibleTriggerProps,
  CollapsibleTriggerState,
} from "@ui-sdk/core/collapsible"

export { Collapsible }
