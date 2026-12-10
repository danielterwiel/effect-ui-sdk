import { i as createParts, o as formParts } from "./chunks/create-parts-BLTH3-Le.js";
import { t as formInputs } from "./chunks/form-inputs-CNRdnThu.js";
import { createListboxController, listbox } from "@ui-sdk/core/listbox";
// src/listbox.ts
var Listbox = /* @__PURE__ */ createParts(listbox, {
	root: "div",
	item: "div",
	"item-indicator": "span",
	"item-icon": "span",
	group: "div",
	"group-label": "div",
	separator: "div",
	"form-input": "input",
	"value-input": "input"
}, { ownParts: { root: formParts } });
export { Listbox, createListboxController, formInputs };
