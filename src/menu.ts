import { menu } from "@ui-sdk/core/menu"
import { createConnected, createParts } from "./create-parts.ts"

import {
  menuCheckable as coreMenuCheckable,
  menuContextTrigger as coreMenuContextTrigger,
  menuItemIcons as coreMenuItemIcons,
} from "@ui-sdk/core/renderer"

const Menu = /* @__PURE__ */ createParts(
  menu,
  {
    trigger: "button",
    content: "div",
    viewport: "div",
    item: "div",
    group: "div",
    "group-label": "div",
    separator: "div",
    shortcut: "span",
  },
  {
    ownKey: ["viewport"],
    keyBy: { "radio-group": "name" },
    optional: {
      "context-trigger": "div",
      "checkbox-item": "div",
      "radio-group": "div",
      "radio-item": "div",
      "item-indicator": "span",
      "item-icon": "span",
    },
  }
)

const ConnectedMenu = /* @__PURE__ */ createConnected(
  menu,
  {
    trigger: { type: "button" },
    "context-trigger": {},
  },
  { "context-trigger": coreMenuContextTrigger }
)

const menuCheckable: typeof coreMenuCheckable = coreMenuCheckable

const menuContextTrigger: typeof coreMenuContextTrigger = coreMenuContextTrigger

const menuItemIcons: typeof coreMenuItemIcons = coreMenuItemIcons

export { createMenuController } from "@ui-sdk/core/menu"
export type {
  MenuActionDetails,
  MenuApi,
  MenuCheckboxItemProps,
  MenuCheckboxItemState,
  MenuCheckedChangeDetails,
  MenuCheckedChangeReason,
  MenuContentProps,
  MenuContentState,
  MenuContextTriggerProps,
  MenuContextTriggerState,
  MenuController,
  MenuData,
  MenuDataItem,
  MenuDismissReason,
  MenuFinalFocus,
  MenuItemIconProps,
  MenuItemIconState,
  MenuItemIndicatorProps,
  MenuItemIndicatorState,
  MenuItemProps,
  MenuItemState,
  MenuOpenChangeReason,
  MenuOpenOptions,
  MenuOptions,
  MenuPayloadChangeReason,
  MenuPrimitive,
  MenuRadioGroupProps,
  MenuRadioGroupState,
  MenuRadioItemProps,
  MenuRadioItemState,
  MenuSubTriggerProps,
  MenuTriggerProps,
  MenuTriggerState,
  MenuValueChangeDetails,
  MenuValueChangeReason,
} from "@ui-sdk/core/menu"

export { ConnectedMenu, Menu, menuCheckable, menuContextTrigger, menuItemIcons }
