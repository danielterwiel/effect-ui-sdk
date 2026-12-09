import { menubar } from "@ui-sdk/core/menubar"
import { createParts } from "./create-parts.ts"

const Menubar = /* @__PURE__ */ createParts(menubar, {
  root: "div",
})

export { createMenubarController } from "@ui-sdk/core/menubar"
export type {
  MenubarApi,
  MenubarController,
  MenubarMember,
  MenubarOptions,
  MenubarOrientation,
  MenubarPrimitive,
  MenubarState,
} from "@ui-sdk/core/menubar"

export { Menubar }
