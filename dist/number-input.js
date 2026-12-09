import { i as createParts, r as createConnected } from "./chunks/create-parts-GC1rGMKq.js";
import { createNumberInputController, numberInput } from "@ui-sdk/core/number-input";
// src/number-input.ts
var NumberInput = /* @__PURE__ */ createParts(numberInput, {
	root: "div",
	group: "div",
	control: "input",
	increment: "button",
	decrement: "button",
	"scrub-area": "div",
	"scrub-area-cursor": "div",
	"hidden-input": "input"
});
var ConnectedNumberInput = /* @__PURE__ */ createConnected(numberInput, {
	"scrub-area": {},
	"scrub-area-cursor": {}
});
export { ConnectedNumberInput, NumberInput, createNumberInputController };
