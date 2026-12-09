import { slider } from "@ui-sdk/core/slider"
import { createParts, type WithOptions } from "./create-parts.ts"

const sliderInField = slider as WithOptions<
  typeof slider,
  { thumbInputId?: string }
>

const Slider = /* @__PURE__ */ createParts(
  sliderInField,
  {
    root: "div",
    control: "div",
    track: "div",
    indicator: "div",
    thumb: "span",
    "thumb-input": "input",
    value: "span",
    input: "input",
  },
  { keyBy: { thumb: "index", "thumb-input": "index" } }
)

export { createSliderController } from "@ui-sdk/core/slider"
export type {
  NumberFormat,
  SliderApi,
  SliderChangeOptions,
  SliderController,
  SliderOptions,
  SliderPrimitive,
  SliderState,
  SliderThumbProps,
  SliderThumbState,
  SliderValueChangeDetails,
  SliderValueChangeReason,
  SliderValueCommitDetails,
  SliderValueState,
} from "@ui-sdk/core/slider"

export { Slider }
