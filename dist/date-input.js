import { i as createParts, s as inside } from "./chunks/create-parts-BLTH3-Le.js";
import { createDateInputController, dateInput } from "@ui-sdk/core/date-input";
// src/date-input.ts
var DateInput = /* @__PURE__ */ createParts(dateInput, {
	root: "div",
	segment: "span",
	"hidden-input": "input"
}, { ownParts: { root: inside("hidden-input") } });
export { DateInput, createDateInputController };
