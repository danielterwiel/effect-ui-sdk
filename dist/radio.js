import { a as after, i as createParts } from "./chunks/create-parts-BLTH3-Le.js";
import { createRadioGroupController, radioGroup } from "@ui-sdk/core/radio";
// src/radio.ts
var RadioGroup = /* @__PURE__ */ createParts(radioGroup, {
	group: "div",
	root: "div",
	input: "input",
	indicator: "span"
}, {
	name: "RadioGroup",
	ownParts: { root: after("input", ["value", "disabled"]) }
});
export { RadioGroup, createRadioGroupController };
