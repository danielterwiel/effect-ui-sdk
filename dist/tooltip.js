import { i as createParts, r as createConnected } from "./chunks/create-parts-CDHnk0ZA.js";
import { createTooltipController, tooltip } from "@ui-sdk/core/tooltip";
// src/tooltip.ts
var Tooltip = /* @__PURE__ */ createParts(tooltip, {
	trigger: "button",
	content: "div",
	arrow: "div",
	shortcut: "kbd"
}, { yieldTo: { trigger: ["data-slot"] } });
var ConnectedTooltip = /* @__PURE__ */ createConnected(tooltip, {
	trigger: { type: "button" },
	shortcut: {}
});
export { ConnectedTooltip, Tooltip, createTooltipController };
