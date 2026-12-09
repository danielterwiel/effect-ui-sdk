import { i as createParts } from "./chunks/create-parts-DtVrLPSA.js";
import { createScrollAreaController, scrollArea } from "@ui-sdk/core/scroll-area";
// src/scroll-area.ts
var ScrollArea = /* @__PURE__ */ createParts(scrollArea, {
	root: "div",
	viewport: "div",
	content: "div",
	scrollbar: "div",
	thumb: "div",
	corner: "div",
	"scroll-to-end": "button"
});
export { ScrollArea, createScrollAreaController };
