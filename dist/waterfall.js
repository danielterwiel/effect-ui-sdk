import { i as createParts } from "./chunks/create-parts-GC1rGMKq.js";
import { createWaterfallController, visibleWaterfallRows, waterfall } from "@ui-sdk/core/waterfall";
// src/waterfall.ts
var Waterfall = /* @__PURE__ */ createParts(waterfall, {
	root: "div",
	"header-row": "div",
	"column-header": "div",
	axis: "div",
	tick: "span",
	mark: "span",
	row: "div",
	"row-header": "div",
	indicator: "span",
	cell: "div",
	bar: "div"
});
export { Waterfall, createWaterfallController, visibleWaterfallRows };
