import { type WithOptions } from "./create-parts.js";
declare const NumberInput: import("./create-parts.js").PartsComponentWith<WithOptions<import("@ui-sdk/core/number-input").NumberInputPrimitive, {
    controlId?: string;
}>, {
    readonly root: "div";
    readonly group: "div";
    readonly control: "input";
    readonly increment: "button";
    readonly decrement: "button";
    readonly "scrub-area": "div";
    readonly "scrub-area-cursor": "div";
    readonly "hidden-input": "input";
}, {}>;
declare const ConnectedNumberInput: import("./create-parts.js").ConnectedComponent<import("@ui-sdk/core/number-input").NumberInputPrimitive, {
    readonly "scrub-area": {};
    readonly "scrub-area-cursor": {};
}>;
export { createNumberInputController } from "@ui-sdk/core/number-input";
export type { NumberInputApi, NumberInputButtonProps, NumberInputButtonState, NumberInputChangeOptions, NumberInputController, NumberInputOptions, NumberInputPrimitive, NumberInputScrubAreaProps, NumberInputState, NumberInputValueChangeReason, } from "@ui-sdk/core/number-input";
export { ConnectedNumberInput, NumberInput };
