import { dateInput } from "@ui-sdk/core/date-input"
import { createParts } from "./create-parts.ts"
import { inside } from "./own-parts.ts"

const DateInput = /* @__PURE__ */ createParts(dateInput, {
  root: "div",
  segment: "span",
  "hidden-input": "input",
}, { joinsField: ["root"], ownParts: { root: inside("hidden-input") } })

export { createDateInputController } from "@ui-sdk/core/date-input"
export type {
  DateInputApi,
  DateInputChangeOptions,
  DateInputController,
  DateInputGranularity,
  DateInputOptions,
  DateInputPrimitive,
  DateInputSegmentData,
  DateInputSegmentProps,
  DateInputSegmentState,
  DateInputSegmentType,
  DateInputState,
  DateInputValueChangeReason,
  DateMatcher,
  DateMatchers,
  HourCycle,
} from "@ui-sdk/core/date-input"

export { DateInput }
