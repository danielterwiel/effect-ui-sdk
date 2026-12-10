import { i as createParts } from "./chunks/create-parts-BLTH3-Le.js";
import { command, createCommandController } from "@ui-sdk/core/command";
// src/command.ts
var Command = /* @__PURE__ */ createParts(command, {
	root: "div",
	input: "input",
	list: "div",
	item: "div",
	"item-text": "span",
	"item-icon": "span",
	group: "div",
	"group-label": "div",
	separator: "div",
	empty: "div",
	status: "div",
	page: "div",
	shortcut: "span"
});
export { Command, createCommandController };
