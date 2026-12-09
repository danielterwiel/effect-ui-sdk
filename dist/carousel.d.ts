declare const Carousel: import("./create-parts.js").PartsComponentWith<import("@ui-sdk/core/carousel").CarouselPrimitive, {
    readonly root: "div";
    readonly viewport: "div";
    readonly content: "div";
    readonly item: "div";
    readonly previous: "button";
    readonly next: "button";
    readonly "indicator-group": "div";
    readonly indicator: "div";
    readonly "play-toggle": "button";
}, {}>;
declare const ConnectedCarousel: import("./create-parts.js").ConnectedComponent<import("@ui-sdk/core/carousel").CarouselPrimitive, {
    readonly previous: {
        readonly type: "button";
    };
    readonly next: {
        readonly type: "button";
    };
    readonly "indicator-group": {};
    readonly indicator: {
        readonly type: "button";
    };
    readonly "play-toggle": {
        readonly type: "button";
    };
}>;
export { createCarouselController } from "@ui-sdk/core/carousel";
export type { CarouselAlign, CarouselApi, CarouselContentState, CarouselControlProps, CarouselController, CarouselIndicatorGroupState, CarouselIndicatorProps, CarouselIndicatorState, CarouselItemState, CarouselNextState, CarouselOptions, CarouselOrientation, CarouselPageChangeReason, CarouselPageOptions, CarouselPlayToggleState, CarouselPlayingChangeReason, CarouselPlayingOptions, CarouselPreviousState, CarouselPrimitive, CarouselSlidesPerPage, CarouselState, CarouselStepState, CarouselViewportState, } from "@ui-sdk/core/carousel";
export { Carousel, ConnectedCarousel };
