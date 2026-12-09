declare const Popover: import("./create-parts.js").PartsComponentWith<import("@ui-sdk/core/popover").PopoverPrimitive, {
    readonly trigger: "button";
    readonly content: "div";
    readonly viewport: "div";
    readonly title: "h2";
    readonly description: "p";
    readonly close: "button";
    readonly arrow: "div";
    readonly shortcut: "span";
}, {}>;
declare const ConnectedPopover: import("./create-parts.js").ConnectedComponent<import("@ui-sdk/core/popover").PopoverPrimitive, {
    readonly trigger: {
        readonly type: "button";
    };
    readonly shortcut: {};
}>;
export { createPopoverController } from "@ui-sdk/core/popover";
export type { PopoverApi, PopoverArrowState, PopoverContentProps, PopoverContentState, PopoverController, PopoverDismissReason, PopoverFinalFocus, PopoverInitialFocus, PopoverOpenChangeReason, PopoverOptions, PopoverPayloadChangeReason, PopoverPrimitive, PopoverShortcutProps, PopoverShortcutState, PopoverTriggerProps, PopoverTriggerState, } from "@ui-sdk/core/popover";
export { ConnectedPopover, Popover };
