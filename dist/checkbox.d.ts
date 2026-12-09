declare const Checkbox: import("./create-parts.js").PartsComponentWith<import("@ui-sdk/core/checkbox").CheckboxPrimitive, {
    readonly root: "button";
    readonly input: "input";
    readonly indicator: "span";
}, {}>;
declare const CheckboxGroup: import("./create-parts.js").PartsComponentWith<import("@ui-sdk/core/checkbox").CheckboxGroupPrimitive, {
    readonly group: "div";
    readonly "group-input": "input";
}, {}>;
export { createCheckboxController, createCheckboxGroupController, } from "@ui-sdk/core/checkbox";
export type { CheckboxApi, CheckboxChangeOptions, CheckboxCheckedChangeReason, CheckboxController, CheckboxGroupApi, CheckboxGroupChangeOptions, CheckboxGroupController, CheckboxGroupOptions, CheckboxGroupPrimitive, CheckboxGroupState, CheckboxGroupValueChangeReason, CheckboxIndicatorProps, CheckboxIndicatorState, CheckboxOptions, CheckboxPrimitive, CheckboxState, CheckedState, } from "@ui-sdk/core/checkbox";
export { Checkbox, CheckboxGroup };
