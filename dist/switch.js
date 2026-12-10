import { a as after, i as createParts } from "./chunks/create-parts-BmukR0r6.js";
import { createSwitchController, switchPrimitive } from "@ui-sdk/core/switch";
// src/switch.ts
var Switch = /* @__PURE__ */ createParts(switchPrimitive, {
	root: "button",
	input: "input",
	thumb: "span"
}, {
	joinsField: ["root"],
	ownParts: { root: after("input") }
});
export { Switch, createSwitchController };
