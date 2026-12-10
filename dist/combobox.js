import { c as pickerParts, i as createParts } from "./chunks/create-parts-BmukR0r6.js";
import { t as formInputs } from "./chunks/form-inputs-CNRdnThu.js";
import { comboboxChips as comboboxChips$1, comboboxCreate as comboboxCreate$1, comboboxItemIcons as comboboxItemIcons$1, comboboxSelectAll as comboboxSelectAll$1 } from "@ui-sdk/core/renderer";
import { combobox, createComboboxController } from "@ui-sdk/core/combobox";
// src/combobox.ts
var chipKey = (props, instance) => instance.api.internal.keyOf(props.value);
var Combobox = /* @__PURE__ */ createParts(combobox, {
	root: "div",
	label: "label",
	input: "input",
	trigger: "button",
	content: "div",
	viewport: "div",
	header: "div",
	list: "div",
	item: "div",
	"item-text": "span",
	"item-indicator": "span",
	group: "div",
	"group-label": "div",
	separator: "div",
	empty: "div",
	status: "div",
	clear: "button",
	value: "span",
	arrow: "div",
	"form-input": "input",
	"value-input": "input"
}, {
	keyBy: {
		chip: chipKey,
		"chip-remove": chipKey
	},
	itemLabels: {
		item: "item",
		besides: ["item-indicator", "item-icon"]
	},
	ownKey: ["viewport"],
	joinsField: ["input"],
	ownParts: pickerParts,
	settlesText: ["input"],
	optional: {
		chips: "div",
		chip: "span",
		"chip-remove": "button",
		"chips-overflow": "span",
		create: "div",
		"item-icon": "span",
		"value-icon": "span",
		"select-all": "div"
	}
});
var comboboxChips = comboboxChips$1;
var comboboxCreate = comboboxCreate$1;
var comboboxItemIcons = comboboxItemIcons$1;
var comboboxSelectAll = comboboxSelectAll$1;
export { Combobox, comboboxChips, comboboxCreate, comboboxItemIcons, comboboxSelectAll, createComboboxController, formInputs };
