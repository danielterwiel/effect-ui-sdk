import { i as createParts } from "./chunks/create-parts-BFV0EZd8.js";
import { createToggleController, createToggleGroupController, toggle, toggleGroup } from "@ui-sdk/core/toggle";
// src/toggle.ts
var Toggle = /* @__PURE__ */ createParts(toggle, {
	root: "button",
	icon: "span"
});
var ToggleGroup = /* @__PURE__ */ createParts(toggleGroup, { group: "div" }, { name: "ToggleGroup" });
export { Toggle, ToggleGroup, createToggleController, createToggleGroupController };
