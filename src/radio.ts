import { radioGroup } from "@ui-sdk/core/radio"
import { createParts } from "./create-parts.ts"
import { after } from "./own-parts.ts"

const RadioGroup = /* @__PURE__ */ createParts(
  radioGroup,
  {
    group: "div",
    root: "div",
    input: "input",
    indicator: "span",
  },
  {
    name: "RadioGroup",
    joinsField: ["group"],
    ownParts: { root: after("input", ["value", "disabled"]) },
  }
)

export { createRadioGroupController } from "@ui-sdk/core/radio"
export type {
  RadioGroupApi,
  RadioGroupChangeOptions,
  RadioGroupController,
  RadioGroupOptions,
  RadioGroupPrimitive,
  RadioGroupState,
  RadioGroupValueChangeReason,
  RadioIndicatorProps,
  RadioIndicatorState,
  RadioProps,
  RadioState,
} from "@ui-sdk/core/radio"

export { RadioGroup }
