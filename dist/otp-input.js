import { i as createParts } from "./chunks/create-parts-DtVrLPSA.js";
import { createOTPInputController, otpInput } from "@ui-sdk/core/otp-input";
// src/otp-input.ts
var OTPInput = /* @__PURE__ */ createParts(otpInput, {
	root: "div",
	control: "input",
	group: "div",
	slot: "div",
	separator: "div"
}, {
	name: "OTPInput",
	keyBy: { slot: "index" }
});
export { OTPInput, createOTPInputController };
