declare const Timeline: import("./create-parts.js").PartsComponentWith<import("@ui-sdk/core/timeline").TimelinePrimitive, {
    readonly root: "div";
    readonly item: "div";
    readonly marker: "div";
    readonly connector: "div";
    readonly time: "time";
    readonly title: "div";
    readonly description: "div";
}, {}>;
export { createTimelineController } from "@ui-sdk/core/timeline";
export type { TimelineApi, TimelineConnectorState, TimelineController, TimelineDescriptionState, TimelineItemProps, TimelineItemState, TimelineMarkerState, TimelineOptions, TimelineOrientation, TimelinePrimitive, TimelineState, TimelineStatus, TimelineTimeState, TimelineTitleState, } from "@ui-sdk/core/timeline";
export { Timeline };
