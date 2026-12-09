import { textarea } from "@ui-sdk/core/input"
import { controlAttrs, createParts } from "./create-parts.ts"

const Textarea = /* @__PURE__ */ createParts(
  textarea,
  {
    root: "textarea",
  },
  { given: ["onSubmit"], native: { root: controlAttrs }, textValue: ["root"] }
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

export { Textarea }
