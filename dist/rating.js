import { a as after, i as createParts } from "./chunks/create-parts-BLTH3-Le.js";
import { createRatingController, rating, ratingItemValues } from "@ui-sdk/core/rating";
// src/rating.ts
var Rating = /* @__PURE__ */ createParts(rating, {
	root: "div",
	item: "span",
	radio: "input",
	input: "input"
}, { ownParts: {
	radio: after("input", ["value"]),
	item: {
		at: "inside",
		parts: ({ index }, { options }) => ratingItemValues(Number(index), options.step).flatMap((score) => {
			const props = { value: String(score) };
			return [{
				slot: "radio",
				tag: "button",
				props
			}, {
				slot: "input",
				props,
				unless: {
					slot: "radio",
					props
				}
			}];
		})
	}
} });
export { Rating, createRatingController };
