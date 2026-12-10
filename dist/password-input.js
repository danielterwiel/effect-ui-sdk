import { i as createParts } from "./chunks/create-parts-BmukR0r6.js";
import { createPasswordInputController, passwordInput } from "@ui-sdk/core/password-input";
// src/password-input.ts
var PasswordInput = /* @__PURE__ */ createParts(passwordInput, {
	root: "div",
	control: "input",
	toggle: "button"
}, {
	joinsField: ["control"],
	textValue: ["control"]
});
export { PasswordInput, createPasswordInputController };
