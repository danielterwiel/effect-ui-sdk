import { tooltip } from "@ui-sdk/core/tooltip"
import { createConnected, createParts } from "./create-parts.ts"

const Tooltip = /* @__PURE__ */ createParts(
  tooltip,
  {
    trigger: "button",
    content: "div",
    arrow: "div",
    shortcut: "kbd",
  },
  { yieldTo: { trigger: ["data-slot"] } }
)

const ConnectedTooltip = /* @__PURE__ */ createConnected(tooltip, {
  trigger: { type: "button" },
  shortcut: {},
})

export { createTooltipController } from "@ui-sdk/core/tooltip"
export type {
  TooltipApi,
  TooltipArrowState,
  TooltipContentProps,
  TooltipContentState,
  TooltipController,
  TooltipOpenChangeReason,
  TooltipOptions,
  TooltipPayloadChangeReason,
  TooltipPrimitive,
  TooltipShortcutProps,
  TooltipShortcutState,
  TooltipTriggerProps,
  TooltipTriggerState,
} from "@ui-sdk/core/tooltip"

export { ConnectedTooltip, Tooltip }
