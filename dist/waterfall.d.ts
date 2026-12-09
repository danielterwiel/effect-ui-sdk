declare const Waterfall: import("./create-parts.js").PartsComponentWith<import("@ui-sdk/core/waterfall").WaterfallPrimitive, {
    readonly root: "div";
    readonly "header-row": "div";
    readonly "column-header": "div";
    readonly axis: "div";
    readonly tick: "span";
    readonly mark: "span";
    readonly row: "div";
    readonly "row-header": "div";
    readonly indicator: "span";
    readonly cell: "div";
    readonly bar: "div";
}, {}>;
export { createWaterfallController, visibleWaterfallRows, } from "@ui-sdk/core/waterfall";
export type { ListHighlightDetails, NumberFormat, WaterfallApi, WaterfallAxisProps, WaterfallAxisState, WaterfallBarLabelDetails, WaterfallChangeOptions, WaterfallController, WaterfallData, WaterfallDataItem, WaterfallDataRow, WaterfallExpandedChangeReason, WaterfallOptions, WaterfallPrimitive, WaterfallRowPartProps, WaterfallRowProps, WaterfallRowState, WaterfallState, WaterfallTickData, WaterfallTimeProps, WaterfallTimeState, WaterfallValueChangeReason, } from "@ui-sdk/core/waterfall";
export { Waterfall };
