import { i as createParts } from "./chunks/create-parts-GC1rGMKq.js";
import { checkbox, checkboxGroup, createCheckboxController, createCheckboxGroupController } from "@ui-sdk/core/checkbox";
// src/checkbox.ts
var Checkbox = /* @__PURE__ */ createParts(checkbox, {
	root: "button",
	input: "input",
	indicator: "span"
});
var CheckboxGroup = /* @__PURE__ */ createParts(checkboxGroup, {
	group: "div",
	"group-input": "input"
}, { name: "CheckboxGroup" });
export { Checkbox, CheckboxGroup, createCheckboxController, createCheckboxGroupController };
