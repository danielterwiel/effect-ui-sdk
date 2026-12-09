import { i as createParts } from "./chunks/create-parts-CP85aLCZ.js";
import { createNavigationMenuController, navigationMenu } from "@ui-sdk/core/navigation-menu";
// src/navigation-menu.ts
var NavigationMenu = /* @__PURE__ */ createParts(navigationMenu, {
	root: "div",
	list: "ul",
	item: "li",
	trigger: "button",
	content: "div",
	link: "a",
	"link-icon": "span",
	viewport: "div",
	indicator: "div"
});
export { NavigationMenu, createNavigationMenuController };
