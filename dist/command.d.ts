declare const Command: import("./create-parts.js").PartsComponentWith<import("@ui-sdk/core/command").CommandPrimitive, {
    readonly root: "div";
    readonly input: "input";
    readonly list: "div";
    readonly item: "div";
    readonly "item-text": "span";
    readonly "item-icon": "span";
    readonly group: "div";
    readonly "group-label": "div";
    readonly separator: "div";
    readonly empty: "div";
    readonly status: "div";
    readonly page: "div";
    readonly shortcut: "span";
}, {}>;
export { createCommandController } from "@ui-sdk/core/command";
export type { CommandActionDetails, CommandApi, CommandChangeOptions, CommandController, CommandData, CommandDataGroup, CommandDataItem, CommandEmptyState, CommandInputState, CommandItemIconProps, CommandItemIconState, CommandItemProps, CommandItemState, CommandItemTextState, CommandListState, CommandOptions, CommandPageProps, CommandPagesChangeReason, CommandPrimitive, CommandQueryChangeReason, CommandState, CommandShortcutProps, CommandShortcutState, CommandStatusState, CommandValueChangeDetails, CommandValueChangeReason, ListAnnouncement, ListFilter, ListSeparator, MatchSegment, SearchFilter, } from "@ui-sdk/core/command";
export { Command };
