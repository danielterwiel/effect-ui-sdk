import { selectItemIcons as coreSelectItemIcons, selectSelectAll as coreSelectSelectAll } from "@ui-sdk/core/renderer";
declare const Select: import("./create-parts.js").PartsComponentWith<import("@ui-sdk/core/select").SelectPrimitive, {
    readonly root: "div";
    readonly label: "div";
    readonly trigger: "button";
    readonly value: "span";
    readonly content: "div";
    readonly viewport: "div";
    readonly list: "div";
    readonly input: "input";
    readonly item: "div";
    readonly "item-text": "span";
    readonly "item-indicator": "span";
    readonly group: "div";
    readonly "group-label": "div";
    readonly separator: "div";
    readonly empty: "div";
    readonly status: "div";
    readonly clear: "button";
    readonly arrow: "div";
    readonly "scroll-up-arrow": "div";
    readonly "scroll-down-arrow": "div";
    readonly "form-input": "input";
    readonly "value-input": "input";
}, {
    readonly "item-icon": "span";
    readonly "value-icon": "span";
    readonly "select-all": "div";
}>;
declare const ConnectedSelect: import("./create-parts.js").ConnectedComponent<import("@ui-sdk/core/select").SelectPrimitive, {
    readonly trigger: {
        readonly type: "button";
    };
    readonly value: {};
}>;
declare const selectItemIcons: typeof coreSelectItemIcons;
declare const selectSelectAll: typeof coreSelectSelectAll;
export { createSelectController } from "@ui-sdk/core/select";
export type { ListAnnouncement, ListData, ListFilter, ListGroup, ListHighlightDetails, ListItem, ListSeparator, MatchSegment, SelectApi, SelectArrowState, SelectChangeOptions, SelectClearProps, SelectClearState, SelectContentProps, SelectContentState, SelectController, SelectDismissReason, SelectEmptyState, SelectInputState, SelectItemIconProps, SelectItemIconState, SelectItemIndicatorProps, SelectItemIndicatorState, SelectItemProps, SelectItemState, SelectItemTextState, SelectOpenChangeReason, SelectOptions, SelectPrimitive, SelectQueryChangeReason, SelectSelectAllState, SelectStatusState, SelectTriggerProps, SelectTriggerState, SelectValue, SelectValueChangeReason, SelectValueProps, SelectValueState, } from "@ui-sdk/core/select";
export { ConnectedSelect, Select, selectItemIcons, selectSelectAll };
export { formInputs } from "./form-inputs.js";
