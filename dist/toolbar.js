import { i as createParts } from "./chunks/create-parts-Dj1EULrX.js";
import { createToolbarController, toolbar } from "@ui-sdk/core/toolbar";
// src/toolbar.ts
var Toolbar = /* @__PURE__ */ createParts(toolbar, {
	root: "div",
	button: "button",
	link: "a",
	input: "input",
	group: "div",
	separator: "div"
}, {
	yieldTo: {
		button: ["data-slot"],
		input: ["data-slot"]
	},
	claimsInPageOrder: true
});
export { Toolbar, createToolbarController };
