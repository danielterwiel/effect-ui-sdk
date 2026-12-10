import type { PrimitiveInstance } from "@ui-sdk/core"
import { combobox } from "@ui-sdk/core/combobox"
import { createParts } from "./create-parts.ts"
import { pickerParts } from "./own-parts.ts"

import {
  comboboxChips as coreComboboxChips,
  comboboxCreate as coreComboboxCreate,
  comboboxItemIcons as coreComboboxItemIcons,
  comboboxSelectAll as coreComboboxSelectAll,
} from "@ui-sdk/core/renderer"

const chipKey = (props: Record<string, unknown>, instance: PrimitiveInstance) =>
  (
    instance.api as { internal: { keyOf: (value: unknown) => string } }
  ).internal.keyOf(props.value)

const Combobox = /* @__PURE__ */ createParts(
  combobox,
  {
    root: "div",
    label: "label",
    input: "input",
    trigger: "button",
    content: "div",
    viewport: "div",
    header: "div",
    list: "div",
    item: "div",
    "item-text": "span",
    "item-indicator": "span",
    group: "div",
    "group-label": "div",
    separator: "div",
    empty: "div",
    status: "div",
    clear: "button",
    value: "span",
    arrow: "div",
    "form-input": "input",
    "value-input": "input",
  },
  {
    keyBy: { chip: chipKey, "chip-remove": chipKey },
    itemLabels: { item: "item", besides: ["item-indicator", "item-icon"] },
    ownKey: ["viewport"],
    joinsField: ["input"],
    ownParts: pickerParts,
    settlesText: ["input"],
    optional: {
      chips: "div",
      chip: "span",
      "chip-remove": "button",
      "chips-overflow": "span",
      create: "div",
      "item-icon": "span",
      "value-icon": "span",
      "select-all": "div",
    },
  }
)

const comboboxChips: typeof coreComboboxChips = coreComboboxChips

const comboboxCreate: typeof coreComboboxCreate = coreComboboxCreate

const comboboxItemIcons: typeof coreComboboxItemIcons = coreComboboxItemIcons

const comboboxSelectAll: typeof coreComboboxSelectAll = coreComboboxSelectAll

export { createComboboxController } from "@ui-sdk/core/combobox"
export type {
  ComboboxApi,
  ComboboxArrowState,
  ComboboxChangeOptions,
  ComboboxChipProps,
  ComboboxChipState,
  ComboboxChipsOverflowState,
  ComboboxClearProps,
  ComboboxClearState,
  ComboboxContentProps,
  ComboboxContentState,
  ComboboxController,
  ComboboxCreateProps,
  ComboboxCreateState,
  ComboboxDismissReason,
  ComboboxEmptyState,
  ComboboxInputState,
  ComboboxItemIconProps,
  ComboboxItemIconState,
  ComboboxItemIndicatorProps,
  ComboboxItemIndicatorState,
  ComboboxItemProps,
  ComboboxItemState,
  ComboboxItemTextState,
  ComboboxOpenChangeReason,
  ComboboxOptions,
  ComboboxPrimitive,
  ComboboxQueryChangeReason,
  ComboboxSelectAllState,
  ComboboxStatusState,
  ComboboxTriggerState,
  ComboboxValue,
  ComboboxValueChangeReason,
  ComboboxValueProps,
  ComboboxValueState,
  ListAnnouncement,
  ListData,
  ListFilter,
  ListGroup,
  ListHighlightDetails,
  ListItem,
  ListSeparator,
  MatchSegment,
} from "@ui-sdk/core/combobox"

export {
  Combobox,
  comboboxChips,
  comboboxCreate,
  comboboxItemIcons,
  comboboxSelectAll,
}
export { formInputs } from "./form-inputs.ts"
