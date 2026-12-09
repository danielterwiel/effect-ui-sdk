declare const Toggle: import("./create-parts.js").PartsComponentWith<import("@ui-sdk/core/toggle").TogglePrimitive, {
    readonly root: "button";
    readonly icon: "span";
}, {}>;
declare const ToggleGroup: import("./create-parts.js").PartsComponentWith<import("@ui-sdk/core/toggle").ToggleGroupPrimitive, {
    readonly group: "div";
}, {}>;
export { createToggleController, createToggleGroupController, } from "@ui-sdk/core/toggle";
export type { ToggleApi, ToggleChangeOptions, ToggleController, ToggleGroupApi, ToggleGroupChangeOptions, ToggleGroupController, ToggleGroupOptions, ToggleGroupOrientation, ToggleGroupPrimitive, ToggleGroupState, ToggleGroupValueChangeReason, ToggleIconProps, ToggleIconState, ToggleOptions, TogglePressedChangeReason, TogglePrimitive, ToggleState, } from "@ui-sdk/core/toggle";
export { Toggle, ToggleGroup };
