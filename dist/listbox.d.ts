declare const Listbox: import("./create-parts.js").PartsComponentWith<import("@ui-sdk/core/listbox").ListboxPrimitive, {
    readonly root: "div";
    readonly item: "div";
    readonly "item-indicator": "span";
    readonly "item-icon": "span";
    readonly group: "div";
    readonly "group-label": "div";
    readonly separator: "div";
    readonly "form-input": "input";
    readonly "value-input": "input";
}, {}>;
export { createListboxController } from "@ui-sdk/core/listbox";
export type { ListData, ListGroup, ListHighlightDetails, ListItem, ListSeparator, ListboxApi, ListboxChangeOptions, ListboxController, ListboxItemIconProps, ListboxItemIconState, ListboxItemIndicatorProps, ListboxItemIndicatorState, ListboxItemProps, ListboxItemState, ListboxOptions, ListboxPrimitive, ListboxState, ListboxValue, ListboxValueChangeReason, } from "@ui-sdk/core/listbox";
export { Listbox };
export { formInputs } from "./form-inputs.js";
