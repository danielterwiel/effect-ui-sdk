import { passwordInput } from "@ui-sdk/core/password-input"
import { createParts, type WithOptions } from "./create-parts.ts"

const passwordInField = passwordInput as WithOptions<
  typeof passwordInput,
  { controlId?: string }
>

const PasswordInput = /* @__PURE__ */ createParts(
  passwordInField,
  {
    root: "div",
    control: "input",
    toggle: "button",
  },
  { joinsField: ["control"], textValue: ["control"] }
)

export { createPasswordInputController } from "@ui-sdk/core/password-input"
export type {
  InputValueChangeReason,
  PasswordInputController,
  PasswordInputOptions,
  PasswordInputPrimitive,
  PasswordInputState,
  PasswordInputVisibleChangeReason,
} from "@ui-sdk/core/password-input"

export { PasswordInput }
