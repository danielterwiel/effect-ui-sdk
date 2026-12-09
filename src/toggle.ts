import { toggle, toggleGroup } from "@ui-sdk/core/toggle"
import { createParts } from "./create-parts.ts"

const Toggle = /* @__PURE__ */ createParts(toggle, {
  root: "button",
  icon: "span",
})

const ToggleGroup = /* @__PURE__ */ createParts(
  toggleGroup,
  {
    group: "div",
  },
  { name: "ToggleGroup" }
)

export {
  createToggleController,
  createToggleGroupController,
} from "@ui-sdk/core/toggle"
export type {
  ToggleApi,
  ToggleChangeOptions,
  ToggleController,
  ToggleGroupApi,
  ToggleGroupChangeOptions,
  ToggleGroupController,
  ToggleGroupOptions,
  ToggleGroupOrientation,
  ToggleGroupPrimitive,
  ToggleGroupState,
  ToggleGroupValueChangeReason,
  ToggleIconProps,
  ToggleIconState,
  ToggleOptions,
  TogglePressedChangeReason,
  TogglePrimitive,
  ToggleState,
} from "@ui-sdk/core/toggle"

export { Toggle, ToggleGroup }
