import { listbox } from "@ui-sdk/core/listbox"
import { createParts } from "./create-parts.ts"
import { formParts } from "./own-parts.ts"

const Listbox = /* @__PURE__ */ createParts(listbox, {
  root: "div",
  item: "div",
  "item-indicator": "span",
  "item-icon": "span",
  group: "div",
  "group-label": "div",
  separator: "div",
  "form-input": "input",
  "value-input": "input",
}, { joinsField: ["root"], ownParts: { root: formParts } })

export { createListboxController } from "@ui-sdk/core/listbox"
export type {
  ListData,
  ListGroup,
  ListHighlightDetails,
  ListItem,
  ListSeparator,
  ListboxApi,
  ListboxChangeOptions,
  ListboxController,
  ListboxItemIconProps,
  ListboxItemIconState,
  ListboxItemIndicatorProps,
  ListboxItemIndicatorState,
  ListboxItemProps,
  ListboxItemState,
  ListboxOptions,
  ListboxPrimitive,
  ListboxState,
  ListboxValue,
  ListboxValueChangeReason,
} from "@ui-sdk/core/listbox"

export { Listbox }
export { formInputs } from "./form-inputs.ts"
