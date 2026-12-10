import { i as createParts } from "./chunks/create-parts-CMfHEl1g.js";
import { createDatePickerController, datePicker } from "@ui-sdk/core/date-picker";
// src/date-picker.ts
var DatePicker = /* @__PURE__ */ createParts(datePicker, {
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
	day: "td"
}, {
	keyBy: {
		grid: "offset",
		preset: (props) => JSON.stringify(props.value),
		input: (props) => props.end ? "end" : "start",
		"hidden-input": (props) => props.end ? "end" : "start"
	},
	ownKey: ["viewport"]
});
export { DatePicker, createDatePickerController };
