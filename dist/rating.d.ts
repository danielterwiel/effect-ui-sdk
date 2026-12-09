declare const Rating: import("./create-parts.js").PartsComponentWith<import("@ui-sdk/core/rating").RatingPrimitive, {
    readonly root: "div";
    readonly item: "span";
    readonly radio: "input";
    readonly input: "input";
}, {}>;
export { createRatingController } from "@ui-sdk/core/rating";
export type { RatingApi, RatingChangeOptions, RatingController, RatingItemProps, RatingItemState, RatingOptions, RatingPrimitive, RatingState, RatingValueChangeReason, } from "@ui-sdk/core/rating";
export { Rating };
