import { menuCheckable as coreMenuCheckable, menuContextTrigger as coreMenuContextTrigger, menuItemIcons as coreMenuItemIcons } from "@ui-sdk/core/renderer";
declare const Menu: import("./create-parts.js").PartsComponentWith<import("@ui-sdk/core/menu").MenuPrimitive, {
    readonly trigger: "button";
    readonly content: "div";
    readonly viewport: "div";
    readonly item: "div";
    readonly group: "div";
    readonly "group-label": "div";
    readonly separator: "div";
    readonly shortcut: "span";
}, {
    readonly "context-trigger": "div";
    readonly "checkbox-item": "div";
    readonly "radio-group": "div";
    readonly "radio-item": "div";
    readonly "item-indicator": "span";
    readonly "item-icon": "span";
}>;
declare const ConnectedMenu: import("./create-parts.js").ConnectedComponent<import("@ui-sdk/core/menu").MenuPrimitive, {
    readonly trigger: {
        readonly type: "button";
    };
    readonly "context-trigger": {};
}>;
declare const menuCheckable: typeof coreMenuCheckable;
declare const menuContextTrigger: typeof coreMenuContextTrigger;
declare const menuItemIcons: typeof coreMenuItemIcons;
export { createMenuController } from "@ui-sdk/core/menu";
export type { MenuActionDetails, MenuApi, MenuCheckboxItemProps, MenuCheckboxItemState, MenuCheckedChangeDetails, MenuCheckedChangeReason, MenuContentProps, MenuContentState, MenuContextTriggerProps, MenuContextTriggerState, MenuController, MenuData, MenuDataItem, MenuDismissReason, MenuFinalFocus, MenuItemIconProps, MenuItemIconState, MenuItemIndicatorProps, MenuItemIndicatorState, MenuItemProps, MenuItemState, MenuOpenChangeReason, MenuOpenOptions, MenuOptions, MenuPayloadChangeReason, MenuPrimitive, MenuRadioGroupProps, MenuRadioGroupState, MenuRadioItemProps, MenuRadioItemState, MenuSubTriggerProps, MenuTriggerProps, MenuTriggerState, MenuValueChangeDetails, MenuValueChangeReason, } from "@ui-sdk/core/menu";
export { ConnectedMenu, Menu, menuCheckable, menuContextTrigger, menuItemIcons };
