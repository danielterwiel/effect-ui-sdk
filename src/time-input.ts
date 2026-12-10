import { timeInput } from "@ui-sdk/core/time-input"
import { createParts } from "./create-parts.ts"
import { inside } from "./own-parts.ts"

const TimeInput = /* @__PURE__ */ createParts(timeInput, {
  root: "div",
  segment: "span",
  "hidden-input": "input",
}, { joinsField: ["root"], ownParts: { root: inside("hidden-input") } })

export { createTimeInputController } from "@ui-sdk/core/time-input"
export type {
  HourCycle,
  TimeInputApi,
  TimeInputChangeOptions,
  TimeInputController,
  TimeInputGranularity,
  TimeInputOptions,
  TimeInputPrimitive,
  TimeInputSegmentData,
  TimeInputSegmentProps,
  TimeInputSegmentState,
  TimeInputSegmentType,
  TimeInputState,
  TimeInputValueChangeReason,
} from "@ui-sdk/core/time-input"

export { TimeInput }
