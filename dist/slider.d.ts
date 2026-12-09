import { type WithOptions } from "./create-parts.js";
declare const Slider: import("./create-parts.js").PartsComponentWith<WithOptions<import("@ui-sdk/core/slider").SliderPrimitive, {
    thumbInputId?: string;
}>, {
    readonly root: "div";
    readonly control: "div";
    readonly track: "div";
    readonly indicator: "div";
    readonly thumb: "span";
    readonly "thumb-input": "input";
    readonly value: "span";
    readonly input: "input";
}, {}>;
export { createSliderController } from "@ui-sdk/core/slider";
export type { NumberFormat, SliderApi, SliderChangeOptions, SliderController, SliderOptions, SliderPrimitive, SliderState, SliderThumbProps, SliderThumbState, SliderValueChangeDetails, SliderValueChangeReason, SliderValueCommitDetails, SliderValueState, } from "@ui-sdk/core/slider";
export { Slider };
