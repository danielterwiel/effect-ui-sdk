declare const Meter: import("./create-parts.js").PartsComponentWith<import("@ui-sdk/core/meter").MeterPrimitive, {
    readonly root: "div";
    readonly track: "div";
    readonly indicator: "div";
    readonly label: "span";
    readonly value: "span";
}, {}>;
export type { MeterLabelDetails, MeterOptions, MeterPrimitive, MeterState, MeterValueState, NumberFormat, } from "@ui-sdk/core/meter";
export { Meter };
