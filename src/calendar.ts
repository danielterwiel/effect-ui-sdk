import { calendar } from "@ui-sdk/core/calendar"
import { createParts } from "./create-parts.ts"

const Calendar = /* @__PURE__ */ createParts(
  calendar,
  {
    root: "div",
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
  { keyBy: { grid: "offset" } }
)

export { createCalendarController } from "@ui-sdk/core/calendar"
export type {
  CalendarAnchorChangeReason,
  CalendarApi,
  CalendarChangeOptions,
  CalendarController,
  CalendarDayProps,
  CalendarDayState,
  CalendarFocusedChangeReason,
  CalendarGridCell,
  CalendarGridProps,
  CalendarGridState,
  CalendarHeadingState,
  CalendarMode,
  CalendarMonthChangeReason,
  CalendarOptions,
  CalendarPrimitive,
  CalendarSelectOption,
  CalendarSelectState,
  CalendarState,
  CalendarStepState,
  CalendarValue,
  CalendarValueChangeReason,
  CalendarWeekdayProps,
  CalendarWeekdayState,
  DateMatcher,
  DateMatchers,
  ISOMonth,
} from "@ui-sdk/core/calendar"

export { Calendar }
