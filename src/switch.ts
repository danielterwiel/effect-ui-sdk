import { switchPrimitive } from "@ui-sdk/core/switch"
import { createParts } from "./create-parts.ts"

const Switch = /* @__PURE__ */ createParts(switchPrimitive, {
  root: "button",
  input: "input",
  thumb: "span",
})

export { createSwitchController } from "@ui-sdk/core/switch"
export type {
  SwitchApi,
  SwitchCheckedChangeReason,
  SwitchController,
  SwitchOptions,
  SwitchPrimitive,
  SwitchState,
  SwitchThumbState,
} from "@ui-sdk/core/switch"

export { Switch }
