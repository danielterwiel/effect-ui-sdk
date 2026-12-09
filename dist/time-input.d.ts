declare const TimeInput: import("./create-parts.js").PartsComponentWith<import("@ui-sdk/core/time-input").TimeInputPrimitive, {
    readonly root: "div";
    readonly segment: "span";
    readonly "hidden-input": "input";
}, {}>;
export { createTimeInputController } from "@ui-sdk/core/time-input";
export type { HourCycle, TimeInputApi, TimeInputChangeOptions, TimeInputController, TimeInputGranularity, TimeInputOptions, TimeInputPrimitive, TimeInputSegmentData, TimeInputSegmentProps, TimeInputSegmentState, TimeInputSegmentType, TimeInputState, TimeInputValueChangeReason, } from "@ui-sdk/core/time-input";
export { TimeInput };
