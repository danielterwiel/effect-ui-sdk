import { popover } from "@ui-sdk/core/popover"
import { createConnected, createParts } from "./create-parts.ts"

const Popover = /* @__PURE__ */ createParts(
  popover,
  {
    trigger: "button",
    content: "div",
    viewport: "div",
    title: "h2",
    description: "p",
    close: "button",
    arrow: "div",
    shortcut: "span",
  },
  { ownKey: ["viewport"] }
)

const ConnectedPopover = /* @__PURE__ */ createConnected(popover, {
  trigger: { type: "button" },
  shortcut: {},
})

export { createPopoverController } from "@ui-sdk/core/popover"
export type {
  PopoverApi,
  PopoverArrowState,
  PopoverContentProps,
  PopoverContentState,
  PopoverController,
  PopoverDismissReason,
  PopoverFinalFocus,
  PopoverInitialFocus,
  PopoverOpenChangeReason,
  PopoverOptions,
  PopoverPayloadChangeReason,
  PopoverPrimitive,
  PopoverShortcutProps,
  PopoverShortcutState,
  PopoverTriggerProps,
  PopoverTriggerState,
} from "@ui-sdk/core/popover"

export { ConnectedPopover, Popover }
