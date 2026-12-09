import { i as createParts } from "./chunks/create-parts-DozKoIfs.js";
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
}, { keyBy: {
	thumb: "index",
	"thumb-input": "index"
} });
export { Slider, createSliderController };
