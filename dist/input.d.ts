declare const Input: import("./create-parts.js").PartsComponentWith<import("@ui-sdk/core/input").InputPrimitive, {
    readonly root: "input";
}, {}>;
declare const InputGroup: import("./create-parts.js").PartsComponentWith<import("@ui-sdk/core/input").InputGroupPrimitive, {
    readonly group: "div";
    readonly clear: "button";
}, {}>;
export { createInputController } from "@ui-sdk/core/input";
export type { InputController, InputGroupOptions, InputGroupPrimitive, InputGroupState, InputOptions, InputPrimitive, InputProps, InputState, InputValueChangeReason, TextareaOptions, TextareaPrimitive, TextareaProps, TextareaState, TextareaSubmitDetails, } from "@ui-sdk/core/input";
export { Input, InputGroup };
