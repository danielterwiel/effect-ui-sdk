import { i as createParts } from "./chunks/create-parts-BmukR0r6.js";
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
	joinsField: ["input"],
	ownKey: ["viewport"],
	settlesText: ["input"]
});
export { Autocomplete, createAutocompleteController };
