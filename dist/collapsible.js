import { i as createParts } from "./chunks/create-parts-BLTH3-Le.js";
import { collapsible, createCollapsibleController } from "@ui-sdk/core/collapsible";
// src/collapsible.ts
var Collapsible = /* @__PURE__ */ createParts(collapsible, {
	root: "div",
	trigger: "button",
	panel: "div"
});
export { Collapsible, createCollapsibleController };
