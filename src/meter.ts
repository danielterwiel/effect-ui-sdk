import { meter } from "@ui-sdk/core/meter"
import { createParts } from "./create-parts.ts"

const Meter = /* @__PURE__ */ createParts(meter, {
  root: "div",
  track: "div",
  indicator: "div",
  label: "span",
  value: "span",
})

export type {
  MeterLabelDetails,
  MeterOptions,
  MeterPrimitive,
  MeterState,
  MeterValueState,
  NumberFormat,
} from "@ui-sdk/core/meter"

export { Meter }
