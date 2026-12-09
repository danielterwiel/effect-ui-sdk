declare const Tabs: import("./create-parts.js").PartsComponentWith<import("@ui-sdk/core/tabs").TabsPrimitive, {
    readonly root: "div";
    readonly list: "div";
    readonly tab: "button";
    readonly "tab-icon": "span";
    readonly indicator: "span";
    readonly panel: "div";
}, {}>;
export { createTabsController } from "@ui-sdk/core/tabs";
export type { TabsApi, TabsChangeOptions, TabsController, TabsDirection, TabsIndicatorProps, TabsIndicatorState, TabsListState, TabsOptions, TabsOrientation, TabsPanelProps, TabsPanelState, TabsPrimitive, TabsState, TabsTabIconProps, TabsTabIconState, TabsTabProps, TabsTabState, TabsValueChangeReason, } from "@ui-sdk/core/tabs";
export { Tabs };
