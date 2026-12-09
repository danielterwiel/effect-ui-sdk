import { otpInput } from "@ui-sdk/core/otp-input"
import { createParts } from "./create-parts.ts"

const OTPInput = /* @__PURE__ */ createParts(
  otpInput,
  {
    root: "div",
    control: "input",
    group: "div",
    slot: "div",
    separator: "div",
  },
  { name: "OTPInput", keyBy: { slot: "index" } }
)

export { createOTPInputController } from "@ui-sdk/core/otp-input"
export type {
  OTPInputApi,
  OTPInputChangeOptions,
  OTPInputController,
  OTPInputOptions,
  OTPInputPattern,
  OTPInputSlotData,
  OTPInputSlotProps,
  OTPInputSlotState,
  OTPInputState,
  OTPInputValueChangeReason,
  OtpInputPrimitive,
} from "@ui-sdk/core/otp-input"

export { OTPInput }
