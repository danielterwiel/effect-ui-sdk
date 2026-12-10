import { i as createParts, r as createConnected } from "./chunks/create-parts-BLTH3-Le.js";
import { alertDialog, confirm, createAlertDialogController, createConfirm } from "@ui-sdk/core/alert-dialog";
// src/alert-dialog.ts
var AlertDialog = /* @__PURE__ */ createParts(alertDialog, {
	trigger: "button",
	backdrop: "div",
	content: "div",
	title: "h2",
	description: "p",
	close: "button",
	shortcut: "kbd"
});
var ConnectedAlertDialog = /* @__PURE__ */ createConnected(alertDialog, {
	trigger: { type: "button" },
	shortcut: {}
});
export { AlertDialog, ConnectedAlertDialog, confirm, createAlertDialogController, createConfirm };
