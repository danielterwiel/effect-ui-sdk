import { a as after, i as createParts } from "./chunks/create-parts-BLTH3-Le.js";
import { checkbox, checkboxGroup, createCheckboxController, createCheckboxGroupController } from "@ui-sdk/core/checkbox";
// src/checkbox.ts
var Checkbox = /* @__PURE__ */ createParts(checkbox, {
	root: "button",
	input: "input",
	indicator: "span"
}, { ownParts: { root: after("input") } });
var CheckboxGroup = /* @__PURE__ */ createParts(checkboxGroup, {
	group: "div",
	"group-input": "input"
}, {
	name: "CheckboxGroup",
	ownParts: { group: after("group-input") }
});
export { Checkbox, CheckboxGroup, createCheckboxController, createCheckboxGroupController };
