declare const Tooltip: import("./create-parts.js").PartsComponentWith<import("@ui-sdk/core/tooltip").TooltipPrimitive, {
    readonly trigger: "button";
    readonly content: "div";
    readonly arrow: "div";
    readonly shortcut: "kbd";
}, {}>;
declare const ConnectedTooltip: import("./create-parts.js").ConnectedComponent<import("@ui-sdk/core/tooltip").TooltipPrimitive, {
    readonly trigger: {
        readonly type: "button";
    };
    readonly shortcut: {};
}>;
export { createTooltipController } from "@ui-sdk/core/tooltip";
export type { TooltipApi, TooltipArrowState, TooltipContentProps, TooltipContentState, TooltipController, TooltipOpenChangeReason, TooltipOptions, TooltipPayloadChangeReason, TooltipPrimitive, TooltipShortcutProps, TooltipShortcutState, TooltipTriggerProps, TooltipTriggerState, } from "@ui-sdk/core/tooltip";
export { ConnectedTooltip, Tooltip };
