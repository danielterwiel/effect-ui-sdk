import { i as createParts, r as createConnected } from "./chunks/create-parts-BmukR0r6.js";
import { menuCheckable as menuCheckable$1, menuContextTrigger as menuContextTrigger$1, menuItemIcons as menuItemIcons$1 } from "@ui-sdk/core/renderer";
import { createMenuController, menu } from "@ui-sdk/core/menu";
// src/menu.ts
var Menu = /* @__PURE__ */ createParts(menu, {
	trigger: "button",
	content: "div",
	viewport: "div",
	item: "div",
	group: "div",
	"group-label": "div",
	separator: "div",
	shortcut: "span"
}, {
	ownKey: ["viewport"],
	keyBy: { "radio-group": "name" },
	optional: {
		"context-trigger": "div",
		"checkbox-item": "div",
		"radio-group": "div",
		"radio-item": "div",
		"item-indicator": "span",
		"item-icon": "span"
	}
});
var ConnectedMenu = /* @__PURE__ */ createConnected(menu, {
	trigger: { type: "button" },
	"context-trigger": {}
}, { "context-trigger": menuContextTrigger$1 });
var menuCheckable = menuCheckable$1;
var menuContextTrigger = menuContextTrigger$1;
var menuItemIcons = menuItemIcons$1;
export { ConnectedMenu, Menu, createMenuController, menuCheckable, menuContextTrigger, menuItemIcons };
