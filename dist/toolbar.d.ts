declare const Toolbar: import("./create-parts.js").PartsComponentWith<import("@ui-sdk/core/toolbar").ToolbarPrimitive, {
    readonly root: "div";
    readonly button: "button";
    readonly link: "a";
    readonly input: "input";
    readonly group: "div";
    readonly separator: "div";
}, {}>;
export { createToolbarController } from "@ui-sdk/core/toolbar";
export type { ToolbarApi, ToolbarButtonProps, ToolbarButtonState, ToolbarController, ToolbarGroupProps, ToolbarGroupState, ToolbarInputProps, ToolbarInputState, ToolbarLinkState, ToolbarOptions, ToolbarOrientation, ToolbarPrimitive, ToolbarState, ToolbarSeparatorState, } from "@ui-sdk/core/toolbar";
export { Toolbar };
