import { i as createParts } from "./chunks/create-parts-CP85aLCZ.js";
import { createPasswordInputController, passwordInput } from "@ui-sdk/core/password-input";
// src/password-input.ts
var PasswordInput = /* @__PURE__ */ createParts(passwordInput, {
	root: "div",
	control: "input",
	toggle: "button"
}, { textValue: ["control"] });
export { PasswordInput, createPasswordInputController };
