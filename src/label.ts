import { label } from "@ui-sdk/core/label"
import { createParts } from "./create-parts.ts"

const Label = /* @__PURE__ */ createParts(label, {
  root: "label",
})

export type { LabelOptions, LabelPrimitive } from "@ui-sdk/core/label"

export { Label }
