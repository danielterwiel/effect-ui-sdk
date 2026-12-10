import { c as pickerParts, i as createParts, r as createConnected } from "./chunks/create-parts-BmukR0r6.js";
import { t as formInputs } from "./chunks/form-inputs-CNRdnThu.js";
import { selectItemIcons as selectItemIcons$1, selectSelectAll as selectSelectAll$1 } from "@ui-sdk/core/renderer";
import { createSelectController, select } from "@ui-sdk/core/select";
// src/select.ts
var Select = /* @__PURE__ */ createParts(select, {
	root: "div",
	label: "div",
	trigger: "button",
	value: "span",
	content: "div",
	viewport: "div",
	list: "div",
	input: "input",
	item: "div",
	"item-text": "span",
	"item-indicator": "span",
	group: "div",
	"group-label": "div",
	separator: "div",
	empty: "div",
	status: "div",
	clear: "button",
	arrow: "div",
	"scroll-up-arrow": "div",
	"scroll-down-arrow": "div",
	"form-input": "input",
	"value-input": "input"
}, {
	itemLabels: {
		item: "item",
		besides: ["item-indicator", "item-icon"]
	},
	ownKey: ["viewport"],
	joinsField: ["trigger"],
	ownParts: pickerParts,
	optional: {
		"item-icon": "span",
		"value-icon": "span",
		"select-all": "div"
	}
});
var ConnectedSelect = /* @__PURE__ */ createConnected(select, {
	trigger: { type: "button" },
	value: {}
});
var selectItemIcons = selectItemIcons$1;
var selectSelectAll = selectSelectAll$1;
export { ConnectedSelect, Select, createSelectController, formInputs, selectItemIcons, selectSelectAll };
