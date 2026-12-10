import { a as after, i as createParts } from "./chunks/create-parts-BmukR0r6.js";
import { checkbox, checkboxGroup, createCheckboxController, createCheckboxGroupController } from "@ui-sdk/core/checkbox";
// src/checkbox.ts
var Checkbox = /* @__PURE__ */ createParts(checkbox, {
	root: "button",
	input: "input",
	indicator: "span"
}, {
	joinsField: ["root"],
	ownParts: { root: after("input") }
});
var CheckboxGroup = /* @__PURE__ */ createParts(checkboxGroup, {
	group: "div",
	"group-input": "input"
}, {
	name: "CheckboxGroup",
	joinsField: ["group"],
	ownParts: { group: after("group-input") }
});
export { Checkbox, CheckboxGroup, createCheckboxController, createCheckboxGroupController };
