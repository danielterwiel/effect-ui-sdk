import { type WithOptions } from "./create-parts.js";
declare const PasswordInput: import("./create-parts.js").PartsComponentWith<WithOptions<import("@ui-sdk/core/password-input").PasswordInputPrimitive, {
    controlId?: string;
}>, {
    readonly root: "div";
    readonly control: "input";
    readonly toggle: "button";
}, {}>;
export { createPasswordInputController } from "@ui-sdk/core/password-input";
export type { InputValueChangeReason, PasswordInputController, PasswordInputOptions, PasswordInputPrimitive, PasswordInputState, PasswordInputVisibleChangeReason, } from "@ui-sdk/core/password-input";
export { PasswordInput };
