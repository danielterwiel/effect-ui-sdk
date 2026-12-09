import { checkbox, checkboxGroup } from "@ui-sdk/core/checkbox"
import { createParts } from "./create-parts.ts"

const Checkbox = /* @__PURE__ */ createParts(checkbox, {
  root: "button",
  input: "input",
  indicator: "span",
})

const CheckboxGroup = /* @__PURE__ */ createParts(
  checkboxGroup,
  {
    group: "div",
    "group-input": "input",
  },
  { name: "CheckboxGroup" }
)

export {
  createCheckboxController,
  createCheckboxGroupController,
} from "@ui-sdk/core/checkbox"
export type {
  CheckboxApi,
  CheckboxChangeOptions,
  CheckboxCheckedChangeReason,
  CheckboxController,
  CheckboxGroupApi,
  CheckboxGroupChangeOptions,
  CheckboxGroupController,
  CheckboxGroupOptions,
  CheckboxGroupPrimitive,
  CheckboxGroupState,
  CheckboxGroupValueChangeReason,
  CheckboxIndicatorProps,
  CheckboxIndicatorState,
  CheckboxOptions,
  CheckboxPrimitive,
  CheckboxState,
  CheckedState,
} from "@ui-sdk/core/checkbox"

export { Checkbox, CheckboxGroup }
