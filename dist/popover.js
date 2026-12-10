import { i as createParts, r as createConnected } from "./chunks/create-parts-C_GzMB8e.js";
import { createPopoverController, popover } from "@ui-sdk/core/popover";
// src/popover.ts
var Popover = /* @__PURE__ */ createParts(popover, {
	trigger: "button",
	content: "div",
	viewport: "div",
	title: "h2",
	description: "p",
	close: "button",
	arrow: "div",
	shortcut: "span"
}, { ownKey: ["viewport"] });
var ConnectedPopover = /* @__PURE__ */ createConnected(popover, {
	trigger: { type: "button" },
	shortcut: {}
});
export { ConnectedPopover, Popover, createPopoverController };
