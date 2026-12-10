import { switchPrimitive } from "@ui-sdk/core/switch"
import { createParts } from "./create-parts.ts"
import { after } from "./own-parts.ts"

const Switch = /* @__PURE__ */ createParts(switchPrimitive, {
  root: "button",
  input: "input",
  thumb: "span",
}, { joinsField: ["root"], ownParts: { root: after("input") } })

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
