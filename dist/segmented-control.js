import { a as after, i as createParts } from "./chunks/create-parts-BmukR0r6.js";
import { createSegmentedControlController, segmentedControl } from "@ui-sdk/core/segmented-control";
// src/segmented-control.ts
var SegmentedControl = /* @__PURE__ */ createParts(segmentedControl, {
	root: "div",
	item: "div",
	input: "input",
	indicator: "span"
}, {
	joinsField: ["root"],
	ownParts: { item: after("input", ["value", "disabled"]) }
});
export { SegmentedControl, createSegmentedControlController };
