import { rating, ratingItemValues } from "@ui-sdk/core/rating"
import { createParts } from "./create-parts.ts"
import { after } from "./own-parts.ts"

const Rating = /* @__PURE__ */ createParts(rating, {
  root: "div",
  item: "span",
  radio: "input",
  input: "input",
}, {
  joinsField: ["root"],
  ownParts: {
    radio: after("input", ["value"]),
    item: {
      at: "inside",
      parts: ({ index }, { options }) =>
        ratingItemValues(
          Number(index),
          options.step as number | undefined
        ).flatMap((score) => {
          const props = { value: String(score) }
          return [
            { slot: "radio", tag: "button", props },
            { slot: "input", props, unless: { slot: "radio", props } },
          ]
        }),
    },
  },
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
