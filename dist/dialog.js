import { i as createParts, r as createConnected } from "./chunks/create-parts-DozKoIfs.js";
import { createDialogController, dialog } from "@ui-sdk/core/dialog";
// src/dialog.ts
var Dialog = /* @__PURE__ */ createParts(dialog, {
	trigger: "button",
	backdrop: "div",
	content: "div",
	title: "h2",
	description: "p",
	close: "button",
	shortcut: "kbd",
	viewport: "div"
}, { ownKey: ["viewport"] });
var ConnectedDialog = /* @__PURE__ */ createConnected(dialog, {
	trigger: { type: "button" },
	shortcut: {}
});
export { ConnectedDialog, Dialog, createDialogController };
