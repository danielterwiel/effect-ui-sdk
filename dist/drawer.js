import { i as createParts, r as createConnected } from "./chunks/create-parts-GC1rGMKq.js";
import { createDrawerController, drawer, sheetPhysics } from "@ui-sdk/core/drawer";
// src/drawer.ts
var Drawer = /* @__PURE__ */ createParts(drawer, {
	trigger: "button",
	title: "h2",
	description: "p",
	close: "button",
	shortcut: "kbd",
	backdrop: "div",
	viewport: "div",
	content: "div",
	handle: "button",
	outlet: "div"
}, {
	ownKey: ["viewport"],
	staysInPlace: true
});
var ConnectedDrawer = /* @__PURE__ */ createConnected(drawer, {
	trigger: { type: "button" },
	shortcut: {},
	outlet: {}
});
export { ConnectedDrawer, Drawer, createDrawerController, sheetPhysics };
