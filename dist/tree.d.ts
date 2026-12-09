declare const Tree: import("./create-parts.js").PartsComponentWith<import("@ui-sdk/core/tree").TreePrimitive, {
    readonly root: "div";
    readonly item: "div";
    readonly label: "span";
    readonly indicator: "span";
    readonly checkbox: "span";
    readonly group: "div";
}, {}>;
export { createTreeController, toggleTreeChecked, treeCheckedStates, treeFromPaths, visibleTreeRows, } from "@ui-sdk/core/tree";
export type { ListHighlightDetails, TreeActionDetails, TreeAnnouncement, TreeApi, TreeChangeOptions, TreeCheckStrategy, TreeCheckedChangeReason, TreeCheckedState, TreeCollection, TreeCollectionNode, TreeController, TreeExpandedChangeReason, TreeGroupProps, TreeGroupState, TreeItemData, TreeItemPartProps, TreeItemProps, TreeItemState, TreeOptions, TreePrimitive, TreeState, TreeRow, TreeMode, TreeValue, TreeValueChangeReason, } from "@ui-sdk/core/tree";
export { Tree };
