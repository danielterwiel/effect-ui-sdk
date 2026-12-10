import { a as after, i as createParts, r as createConnected, s as inside } from "./chunks/create-parts-BLTH3-Le.js";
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
}, { ownParts: {
	root: inside("input"),
	trigger: after("input")
} });
var ConnectedFileInput = /* @__PURE__ */ createConnected(fileInput, { trigger: { type: "button" } });
export { ConnectedFileInput, FileInput, createFileInputController, formatFileSize, relativePath };
