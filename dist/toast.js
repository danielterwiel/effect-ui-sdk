import { i as createParts } from "./chunks/create-parts-BLTH3-Le.js";
import { createToaster, toast, toastRegion } from "@ui-sdk/core/toast";
// src/toast.ts
var ToastRegion = /* @__PURE__ */ createParts(toastRegion, {
	region: "section",
	list: "div",
	root: "div",
	title: "h2",
	description: "p",
	action: "button",
	close: "button"
}, { name: "ToastRegion" });
export { ToastRegion, createToaster, toast };
