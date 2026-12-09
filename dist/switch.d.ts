declare const Switch: import("./create-parts.js").PartsComponentWith<import("@ui-sdk/core/switch").SwitchPrimitive, {
    readonly root: "button";
    readonly input: "input";
    readonly thumb: "span";
}, {}>;
export { createSwitchController } from "@ui-sdk/core/switch";
export type { SwitchApi, SwitchCheckedChangeReason, SwitchController, SwitchOptions, SwitchPrimitive, SwitchState, SwitchThumbState, } from "@ui-sdk/core/switch";
export { Switch };
