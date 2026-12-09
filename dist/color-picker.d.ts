declare const ColorPicker: import("./create-parts.js").PartsComponentWith<import("@ui-sdk/core/color-picker").ColorPickerPrimitive, {
    readonly root: "div";
    readonly area: "div";
    readonly "area-thumb": "div";
    readonly "area-canvas": "canvas";
    readonly slider: "div";
    readonly "slider-thumb": "div";
    readonly input: "input";
    readonly "channel-input": "input";
    readonly swatch: "div";
    readonly "eye-dropper": "button";
    readonly swatches: "div";
    readonly "swatch-item": "button";
    readonly "hidden-input": "input";
}, {}>;
export { createColorPickerController } from "@ui-sdk/core/color-picker";
export type { Color, ColorChannel, ColorFormat, ColorGamut, ColorPickerApi, ColorPickerAreaProps, ColorPickerChangeOptions, ColorPickerChannelInputProps, ColorPickerController, ColorPickerOptions, ColorPickerPrimitive, ColorPickerSliderProps, ColorPickerSliderState, ColorPickerSpace, ColorPickerState, ColorPickerSwatchItemProps, ColorPickerSwatchItemState, ColorPickerValueChangeDetails, ColorPickerValueChangeReason, ColorPickerValueCommitDetails, } from "@ui-sdk/core/color-picker";
export { ColorPicker };
