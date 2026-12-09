declare const Collapsible: import("./create-parts.js").PartsComponentWith<import("@ui-sdk/core/collapsible").CollapsiblePrimitive, {
    readonly root: "div";
    readonly trigger: "button";
    readonly panel: "div";
}, {}>;
export { createCollapsibleController } from "@ui-sdk/core/collapsible";
export type { CollapsibleApi, CollapsibleChangeOptions, CollapsibleController, CollapsibleOpenChangeReason, CollapsibleOptions, CollapsiblePanelProps, CollapsiblePanelState, CollapsiblePrimitive, CollapsibleState, CollapsibleTriggerProps, CollapsibleTriggerState, } from "@ui-sdk/core/collapsible";
export { Collapsible };
