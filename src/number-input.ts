import { numberInput } from "@ui-sdk/core/number-input"
import { createConnected, createParts, type WithOptions } from "./create-parts.ts"
import { after, inside } from "./own-parts.ts"

const numberInField = numberInput as WithOptions<
  typeof numberInput,
  { controlId?: string }
>

const NumberInput = /* @__PURE__ */ createParts(numberInField, {
  root: "div",
  group: "div",
  control: "input",
  increment: "button",
  decrement: "button",
  "scrub-area": "div",
  "scrub-area-cursor": "div",
  "hidden-input": "input",
}, {
  startsWithValue: ["control"],
  joinsField: ["control"],
  ownParts: { root: inside("hidden-input"), control: after("hidden-input") },
})

const ConnectedNumberInput = /* @__PURE__ */ createConnected(numberInput, {
  "scrub-area": {},
  "scrub-area-cursor": {},
})

export { createNumberInputController } from "@ui-sdk/core/number-input"
export type {
  NumberInputApi,
  NumberInputButtonProps,
  NumberInputButtonState,
  NumberInputChangeOptions,
  NumberInputController,
  NumberInputOptions,
  NumberInputPrimitive,
  NumberInputScrubAreaProps,
  NumberInputState,
  NumberInputValueChangeReason,
} from "@ui-sdk/core/number-input"

export { ConnectedNumberInput, NumberInput }
