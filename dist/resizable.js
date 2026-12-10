import { i as createParts } from "./chunks/create-parts-BLTH3-Le.js";
import { createResizableController, resizable, resizableStorageKey } from "@ui-sdk/core/resizable";
// src/resizable.ts
var Resizable = /* @__PURE__ */ createParts(resizable, {
	root: "div",
	panel: "div",
	handle: "div"
});
export { Resizable, createResizableController, resizableStorageKey };
