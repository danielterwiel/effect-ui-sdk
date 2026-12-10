import { i as createParts } from "./chunks/create-parts-BLTH3-Le.js";
import { createTabsController, tabs } from "@ui-sdk/core/tabs";
// src/tabs.ts
var Tabs = /* @__PURE__ */ createParts(tabs, {
	root: "div",
	list: "div",
	tab: "button",
	"tab-icon": "span",
	indicator: "span",
	panel: "div"
});
export { Tabs, createTabsController };
