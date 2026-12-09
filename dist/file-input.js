import { i as createParts, r as createConnected } from "./chunks/create-parts-DSoJWbBW.js";
import { createFileInputController, fileInput, formatFileSize, relativePath } from "@ui-sdk/core/file-input";
// src/file-input.ts
var FileInput = /* @__PURE__ */ createParts(fileInput, {
	root: "div",
	input: "input",
	trigger: "button",
	dropzone: "div",
	list: "div",
	item: "div",
	"item-remove": "button"
});
var ConnectedFileInput = /* @__PURE__ */ createConnected(fileInput, { trigger: { type: "button" } });
export { ConnectedFileInput, FileInput, createFileInputController, formatFileSize, relativePath };
