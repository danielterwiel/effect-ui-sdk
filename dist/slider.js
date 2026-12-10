import { a as after, i as createParts, s as inside } from "./chunks/create-parts-BmukR0r6.js";
import { createSliderController, slider } from "@ui-sdk/core/slider";
// src/slider.ts
var Slider = /* @__PURE__ */ createParts(slider, {
	root: "div",
	control: "div",
	track: "div",
	indicator: "div",
	thumb: "span",
	"thumb-input": "input",
	value: "span",
	input: "input"
}, {
	keyBy: {
		thumb: "index",
		"thumb-input": "index"
	},
	joinsField: ["root", "thumb-input"],
	ownParts: {
		root: inside("input"),
		control: after("input"),
		thumb: {
			at: "inside",
			parts: ({ index, id }) => [{
				slot: "thumb-input",
				props: {
					index,
					...id === void 0 ? {} : { id }
				},
				takes: [
					"aria-label",
					"aria-labelledby",
					"aria-describedby"
				]
			}]
		}
	}
});
export { Slider, createSliderController };
