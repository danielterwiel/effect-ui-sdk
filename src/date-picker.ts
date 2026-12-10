import { datePicker } from "@ui-sdk/core/date-picker"
import { createParts } from "./create-parts.ts"
import { type OwnPartsRule } from "./own-parts.ts"

const submitted: OwnPartsRule["parts"] = (_props, { options }) => {
  const { mode, name, startName, endName } = options
  const range = mode === "range"
  return [
    ...((range ? (startName ?? name) : name) ? [{ slot: "hidden-input" }] : []),
    ...(range && (endName ?? name)
      ? [{ slot: "hidden-input", props: { end: true } }]
      : []),
  ]
}

const DatePicker = /* @__PURE__ */ createParts(
  datePicker,
  {
    root: "div",
    input: "input",
    "hidden-input": "input",
    trigger: "button",
    content: "div",
    viewport: "div",
    hint: "span",
    clear: "button",
    preset: "button",
    heading: "h2",
    previous: "button",
    next: "button",
    "month-select": "select",
    "year-select": "select",
    grid: "table",
    weekdays: "thead",
    weekday: "th",
    week: "tbody",
    day: "td",
  },
  {
    keyBy: {
      grid: "offset",
      preset: (props) => JSON.stringify(props.value),
      input: (props) => (props.end ? "end" : "start"),
      "hidden-input": (props) => (props.end ? "end" : "start"),
    },
    ownKey: ["viewport"],
    startsWithValue: ["input"],
    joinsField: ["input"],
    ownParts: {
      root: { at: "inside", parts: submitted },
      trigger: { at: "after", parts: submitted },
      input: { at: "after", parts: submitted },
    },
  }
)

export { createDatePickerController } from "@ui-sdk/core/date-picker"
export type {
  CalendarDayState,
  CalendarGridCell,
  CalendarGridState,
  CalendarHeadingState,
  CalendarSelectOption,
  CalendarSelectState,
  CalendarStepState,
  CalendarWeekdayState,
  DateMatcher,
  DateMatchers,
  DatePickerApi,
  DatePickerChangeOptions,
  DatePickerClearState,
  DatePickerContentProps,
  DatePickerContentState,
  DatePickerController,
  DatePickerDismissReason,
  DatePickerHintState,
  DatePickerInputProps,
  DatePickerInputState,
  DatePickerMode,
  DatePickerMonthChangeReason,
  DatePickerOpenChangeReason,
  DatePickerOptions,
  DatePickerPresetProps,
  DatePickerPresetState,
  DatePickerPrimitive,
  DatePickerState,
  DatePickerTriggerState,
  DatePickerValue,
  DatePickerValueChangeReason,
  ISOMonth,
} from "@ui-sdk/core/date-picker"

export { DatePicker }
