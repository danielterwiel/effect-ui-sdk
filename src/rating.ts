import { rating } from "@ui-sdk/core/rating"
import { createParts } from "./create-parts.ts"

const Rating = /* @__PURE__ */ createParts(rating, {
  root: "div",
  item: "span",
  radio: "input",
  input: "input",
})

export { createRatingController } from "@ui-sdk/core/rating"
export type {
  RatingApi,
  RatingChangeOptions,
  RatingController,
  RatingItemProps,
  RatingItemState,
  RatingOptions,
  RatingPrimitive,
  RatingState,
  RatingValueChangeReason,
} from "@ui-sdk/core/rating"

export { Rating }
