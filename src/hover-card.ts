import { hoverCard } from "@ui-sdk/core/hover-card"
import { createConnected, createParts } from "./create-parts.ts"

const HoverCard = /* @__PURE__ */ createParts(hoverCard, {
  trigger: "button",
  content: "div",
  arrow: "div",
})

const ConnectedHoverCard = /* @__PURE__ */ createConnected(hoverCard, {
  trigger: {},
})

export { createHoverCardController } from "@ui-sdk/core/hover-card"
export type {
  HoverCardApi,
  HoverCardArrowState,
  HoverCardContentProps,
  HoverCardContentState,
  HoverCardController,
  HoverCardOpenChangeReason,
  HoverCardOptions,
  HoverCardPayloadChangeReason,
  HoverCardPrimitive,
  HoverCardTriggerProps,
  HoverCardTriggerState,
} from "@ui-sdk/core/hover-card"

export { ConnectedHoverCard, HoverCard }
