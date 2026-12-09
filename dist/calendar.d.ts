declare const Calendar: import("./create-parts.js").PartsComponentWith<import("@ui-sdk/core/calendar").CalendarPrimitive, {
    readonly root: "div";
    readonly heading: "h2";
    readonly previous: "button";
    readonly next: "button";
    readonly "month-select": "select";
    readonly "year-select": "select";
    readonly grid: "table";
    readonly weekdays: "thead";
    readonly weekday: "th";
    readonly week: "tbody";
    readonly day: "td";
}, {}>;
export { createCalendarController } from "@ui-sdk/core/calendar";
export type { CalendarAnchorChangeReason, CalendarApi, CalendarChangeOptions, CalendarController, CalendarDayProps, CalendarDayState, CalendarFocusedChangeReason, CalendarGridCell, CalendarGridProps, CalendarGridState, CalendarHeadingState, CalendarMode, CalendarMonthChangeReason, CalendarOptions, CalendarPrimitive, CalendarSelectOption, CalendarSelectState, CalendarState, CalendarStepState, CalendarValue, CalendarValueChangeReason, CalendarWeekdayProps, CalendarWeekdayState, DateMatcher, DateMatchers, ISOMonth, } from "@ui-sdk/core/calendar";
export { Calendar };
