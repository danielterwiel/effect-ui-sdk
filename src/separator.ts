import { separator } from "@ui-sdk/core/separator"
import { createParts } from "./create-parts.ts"

const Separator = /* @__PURE__ */ createParts(separator, {
  root: "div",
})

export type {
  SeparatorOptions,
  SeparatorOrientation,
  SeparatorPrimitive,
  SeparatorState,
} from "@ui-sdk/core/separator"

export { Separator }
