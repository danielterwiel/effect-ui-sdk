import { i as createParts } from "./chunks/create-parts-CDHnk0ZA.js";
import { createTreeController, toggleTreeChecked, tree, treeCheckedStates, treeFromPaths, visibleTreeRows } from "@ui-sdk/core/tree";
// src/tree.ts
var Tree = /* @__PURE__ */ createParts(tree, {
	root: "div",
	item: "div",
	label: "span",
	indicator: "span",
	checkbox: "span",
	group: "div"
});
export { Tree, createTreeController, toggleTreeChecked, treeCheckedStates, treeFromPaths, visibleTreeRows };
