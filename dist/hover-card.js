import { i as createParts, r as createConnected } from "./chunks/create-parts-CDHnk0ZA.js";
import { createHoverCardController, hoverCard } from "@ui-sdk/core/hover-card";
// src/hover-card.ts
var HoverCard = /* @__PURE__ */ createParts(hoverCard, {
	trigger: "button",
	content: "div",
	arrow: "div"
});
var ConnectedHoverCard = /* @__PURE__ */ createConnected(hoverCard, { trigger: {} });
export { ConnectedHoverCard, HoverCard, createHoverCardController };
