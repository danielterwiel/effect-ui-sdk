import { button } from "@ui-sdk/core/button"
import { createParts } from "./create-parts.ts"

const Button = /* @__PURE__ */ createParts(button, {
  root: "button",
})

export type {
  ButtonActionDetails,
  ButtonApi,
  ButtonOptions,
  ButtonPrimitive,
  ButtonState,
} from "@ui-sdk/core/button"

export { Button }
