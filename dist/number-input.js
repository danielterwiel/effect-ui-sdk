import { a as after, i as createParts, r as createConnected, s as inside } from "./chunks/create-parts-BLTH3-Le.js";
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
}, {
	startsWithValue: ["control"],
	ownParts: {
		root: inside("hidden-input"),
		control: after("hidden-input")
	}
});
var ConnectedNumberInput = /* @__PURE__ */ createConnected(numberInput, {
	"scrub-area": {},
	"scrub-area-cursor": {}
});
export { ConnectedNumberInput, NumberInput, createNumberInputController };
