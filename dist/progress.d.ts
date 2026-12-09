declare const Progress: import("./create-parts.js").PartsComponentWith<import("@ui-sdk/core/progress").ProgressPrimitive, {
    readonly root: "div";
    readonly track: "div";
    readonly indicator: "div";
    readonly label: "span";
    readonly value: "span";
}, {}>;
export type { GaugeLabelDetails, NumberFormat, ProgressOptions, ProgressPrimitive, ProgressState, ProgressStatus, ProgressValueState, } from "@ui-sdk/core/progress";
export { Progress };
