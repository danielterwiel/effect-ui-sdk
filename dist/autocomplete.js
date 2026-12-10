import { i as createParts } from "./chunks/create-parts-C_GzMB8e.js";
import { autocomplete, createAutocompleteController } from "@ui-sdk/core/autocomplete";
// src/autocomplete.ts
var Autocomplete = /* @__PURE__ */ createParts(autocomplete, {
	label: "label",
	input: "input",
	trigger: "button",
	clear: "button",
	content: "div",
	viewport: "div",
	header: "div",
	list: "div",
	item: "div",
	"item-text": "span",
	"item-icon": "span",
	group: "div",
	"group-label": "div",
	separator: "div",
	empty: "div",
	status: "div",
	arrow: "div"
}, {
	ownKey: ["viewport"],
	settlesText: ["input"]
});
export { Autocomplete, createAutocompleteController };
