import { select } from "@ui-sdk/core/select"
import { createConnected, createParts } from "./create-parts.ts"
import { pickerParts } from "./own-parts.ts"

import {
  selectItemIcons as coreSelectItemIcons,
  selectSelectAll as coreSelectSelectAll,
} from "@ui-sdk/core/renderer"

const Select = /* @__PURE__ */ createParts(
  select,
  {
    root: "div",
    label: "div",
    trigger: "button",
    value: "span",
    content: "div",
    viewport: "div",
    list: "div",
    input: "input",
    item: "div",
    "item-text": "span",
    "item-indicator": "span",
    group: "div",
    "group-label": "div",
    separator: "div",
    empty: "div",
    status: "div",
    clear: "button",
    arrow: "div",
    "scroll-up-arrow": "div",
    "scroll-down-arrow": "div",
    "form-input": "input",
    "value-input": "input",
  },
  {
    itemLabels: { item: "item", besides: ["item-indicator", "item-icon"] },
    ownKey: ["viewport"],
    joinsField: ["trigger"],
    ownParts: pickerParts,
    optional: {
      "item-icon": "span",
      "value-icon": "span",
      "select-all": "div",
    },
  }
)

const ConnectedSelect = /* @__PURE__ */ createConnected(select, {
  trigger: { type: "button" },
  value: {},
})

const selectItemIcons: typeof coreSelectItemIcons = coreSelectItemIcons

const selectSelectAll: typeof coreSelectSelectAll = coreSelectSelectAll

export { createSelectController } from "@ui-sdk/core/select"
export type {
  ListAnnouncement,
  ListData,
  ListFilter,
  ListGroup,
  ListHighlightDetails,
  ListItem,
  ListSeparator,
  MatchSegment,
  SelectApi,
  SelectArrowState,
  SelectChangeOptions,
  SelectClearProps,
  SelectClearState,
  SelectContentProps,
  SelectContentState,
  SelectController,
  SelectDismissReason,
  SelectEmptyState,
  SelectInputState,
  SelectItemIconProps,
  SelectItemIconState,
  SelectItemIndicatorProps,
  SelectItemIndicatorState,
  SelectItemProps,
  SelectItemState,
  SelectItemTextState,
  SelectOpenChangeReason,
  SelectOptions,
  SelectPrimitive,
  SelectQueryChangeReason,
  SelectSelectAllState,
  SelectStatusState,
  SelectTriggerProps,
  SelectTriggerState,
  SelectValue,
  SelectValueChangeReason,
  SelectValueProps,
  SelectValueState,
} from "@ui-sdk/core/select"

export { ConnectedSelect, Select, selectItemIcons, selectSelectAll }
export { formInputs } from "./form-inputs.ts"
