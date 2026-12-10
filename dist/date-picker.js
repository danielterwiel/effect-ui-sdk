import { i as createParts } from "./chunks/create-parts-BmukR0r6.js";
import { createDatePickerController, datePicker } from "@ui-sdk/core/date-picker";
// src/date-picker.ts
var submitted = (_props, { options }) => {
	const { mode, name, startName, endName } = options;
	const range = mode === "range";
	return [...(range ? startName ?? name : name) ? [{ slot: "hidden-input" }] : [], ...range && (endName ?? name) ? [{
		slot: "hidden-input",
		props: { end: true }
	}] : []];
};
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
	ownKey: ["viewport"],
	startsWithValue: ["input"],
	joinsField: ["input"],
	ownParts: {
		root: {
			at: "inside",
			parts: submitted
		},
		trigger: {
			at: "after",
			parts: submitted
		},
		input: {
			at: "after",
			parts: submitted
		}
	}
});
export { DatePicker, createDatePickerController };
