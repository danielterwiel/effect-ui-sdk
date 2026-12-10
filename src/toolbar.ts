import { toolbar } from "@ui-sdk/core/toolbar"
import { createParts } from "./create-parts.ts"

const Toolbar = /* @__PURE__ */ createParts(
  toolbar,
  {
    root: "div",
    button: "button",
    link: "a",
    input: "input",
    group: "div",
    separator: "div",
  },
  {
    yieldTo: { button: ["data-slot"], input: ["data-slot"] },
    claimsInPageOrder: true,
  }
)

export { createToolbarController } from "@ui-sdk/core/toolbar"
export type {
  ToolbarApi,
  ToolbarButtonProps,
  ToolbarButtonState,
  ToolbarController,
  ToolbarGroupProps,
  ToolbarGroupState,
  ToolbarInputProps,
  ToolbarInputState,
  ToolbarLinkState,
  ToolbarOptions,
  ToolbarOrientation,
  ToolbarPrimitive,
  ToolbarState,
  ToolbarSeparatorState,
} from "@ui-sdk/core/toolbar"

export { Toolbar }
