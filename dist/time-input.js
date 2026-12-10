import { i as createParts, s as inside } from "./chunks/create-parts-BmukR0r6.js";
import { createTimeInputController, timeInput } from "@ui-sdk/core/time-input";
// src/time-input.ts
var TimeInput = /* @__PURE__ */ createParts(timeInput, {
	root: "div",
	segment: "span",
	"hidden-input": "input"
}, {
	joinsField: ["root"],
	ownParts: { root: inside("hidden-input") }
});
export { TimeInput, createTimeInputController };
