import { i as createParts } from "./chunks/create-parts-C_GzMB8e.js";
import { calendar, createCalendarController } from "@ui-sdk/core/calendar";
// src/calendar.ts
var Calendar = /* @__PURE__ */ createParts(calendar, {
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
	day: "td"
}, { keyBy: { grid: "offset" } });
export { Calendar, createCalendarController };
