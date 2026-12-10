import { a as after, i as createParts } from "./chunks/create-parts-BLTH3-Le.js";
import { createSwitchController, switchPrimitive } from "@ui-sdk/core/switch";
// src/switch.ts
var Switch = /* @__PURE__ */ createParts(switchPrimitive, {
	root: "button",
	input: "input",
	thumb: "span"
}, { ownParts: { root: after("input") } });
export { Switch, createSwitchController };
