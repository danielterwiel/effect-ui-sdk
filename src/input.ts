import { input, inputGroup } from "@ui-sdk/core/input"
import { controlAttrs, createParts } from "./create-parts.ts"

const Input = /* @__PURE__ */ createParts(
  input,
  {
    root: "input",
  },
  { native: { root: controlAttrs }, textValue: ["root"] }
)

const InputGroup = /* @__PURE__ */ createParts(
  inputGroup,
  {
    group: "div",
    clear: "button",
  },
  { name: "InputGroup" }
)

export { createInputController } from "@ui-sdk/core/input"
export type {
  InputController,
  InputGroupOptions,
  InputGroupPrimitive,
  InputGroupState,
  InputOptions,
  InputPrimitive,
  InputProps,
  InputState,
  InputValueChangeReason,
  TextareaOptions,
  TextareaPrimitive,
  TextareaProps,
  TextareaState,
  TextareaSubmitDetails,
} from "@ui-sdk/core/input"

export { Input, InputGroup }
