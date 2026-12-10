import { slider } from "@ui-sdk/core/slider"
import { createParts, type WithOptions } from "./create-parts.ts"
import { after, inside } from "./own-parts.ts"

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
  {
    keyBy: { thumb: "index", "thumb-input": "index" },
    joinsField: ["root", "thumb-input"],
    ownParts: {
      root: inside("input"),
      control: after("input"),
      thumb: {
        at: "inside",
        parts: ({ index, id }) => [
          {
            slot: "thumb-input",
            props: { index, ...(id === undefined ? {} : { id }) },
            takes: ["aria-label", "aria-labelledby", "aria-describedby"],
          },
        ],
      },
    },
  }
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
