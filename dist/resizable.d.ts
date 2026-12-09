declare const Resizable: import("./create-parts.js").PartsComponentWith<import("@ui-sdk/core/resizable").ResizablePrimitive, {
    readonly root: "div";
    readonly panel: "div";
    readonly handle: "div";
}, {}>;
export { createResizableController, resizableStorageKey, } from "@ui-sdk/core/resizable";
export type { ResizableApi, ResizableChangeOptions, ResizableController, ResizableHandleProps, ResizableHandleState, ResizableLayoutChangeDetails, ResizableLayoutChangeReason, ResizableLayoutCommitDetails, ResizableOptions, ResizablePanelProps, ResizablePanelState, ResizablePrimitive, ResizableSize, ResizableState, ResizableStorage, } from "@ui-sdk/core/resizable";
export { Resizable };
