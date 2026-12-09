declare const ScrollArea: import("./create-parts.js").PartsComponentWith<import("@ui-sdk/core/scroll-area").ScrollAreaPrimitive, {
    readonly root: "div";
    readonly viewport: "div";
    readonly content: "div";
    readonly scrollbar: "div";
    readonly thumb: "div";
    readonly corner: "div";
    readonly "scroll-to-end": "button";
}, {}>;
export { createScrollAreaController } from "@ui-sdk/core/scroll-area";
export type { ScrollAreaController, ScrollAreaOptions, ScrollAreaPrimitive, ScrollAreaScrollOptions, ScrollAreaScrollToEndState, ScrollAreaScrollbarProps, ScrollAreaScrollbarState, ScrollAreaState, ScrollAreaThumbState, ScrollAreaType, } from "@ui-sdk/core/scroll-area";
export { ScrollArea };
