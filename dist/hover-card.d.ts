declare const HoverCard: import("./create-parts.js").PartsComponentWith<import("@ui-sdk/core/hover-card").HoverCardPrimitive, {
    readonly trigger: "button";
    readonly content: "div";
    readonly arrow: "div";
}, {}>;
declare const ConnectedHoverCard: import("./create-parts.js").ConnectedComponent<import("@ui-sdk/core/hover-card").HoverCardPrimitive, {
    readonly trigger: {};
}>;
export { createHoverCardController } from "@ui-sdk/core/hover-card";
export type { HoverCardApi, HoverCardArrowState, HoverCardContentProps, HoverCardContentState, HoverCardController, HoverCardOpenChangeReason, HoverCardOptions, HoverCardPayloadChangeReason, HoverCardPrimitive, HoverCardTriggerProps, HoverCardTriggerState, } from "@ui-sdk/core/hover-card";
export { ConnectedHoverCard, HoverCard };
