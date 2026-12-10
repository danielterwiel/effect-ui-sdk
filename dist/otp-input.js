import { i as createParts } from "./chunks/create-parts-BmukR0r6.js";
import { createOTPInputController, otpInput } from "@ui-sdk/core/otp-input";
// src/otp-input.ts
var controlAttributes = [
	"id",
	"autofocus",
	"aria-label",
	"aria-labelledby",
	"aria-describedby",
	"aria-invalid",
	"aria-busy",
	"aria-required",
	"aria-errormessage",
	"aria-details"
];
var OTPInput = /* @__PURE__ */ createParts(otpInput, {
	root: "div",
	control: "input",
	group: "div",
	slot: "div",
	separator: "div"
}, {
	name: "OTPInput",
	keyBy: { slot: "index" },
	startsWithValue: ["control"],
	joinsField: ["control"],
	ownParts: { root: {
		at: "inside",
		parts: () => [{
			slot: "control",
			takes: controlAttributes
		}]
	} }
});
export { OTPInput, createOTPInputController };
