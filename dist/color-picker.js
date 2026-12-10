import { i as createParts, s as inside } from "./chunks/create-parts-BmukR0r6.js";
import { colorPicker, createColorPickerController } from "@ui-sdk/core/color-picker";
// src/color-picker.ts
var ColorPicker = /* @__PURE__ */ createParts(colorPicker, {
	root: "div",
	area: "div",
	"area-thumb": "div",
	"area-canvas": "canvas",
	slider: "div",
	"slider-thumb": "div",
	input: "input",
	"channel-input": "input",
	swatch: "div",
	"eye-dropper": "button",
	swatches: "div",
	"swatch-item": "button",
	"hidden-input": "input"
}, {
	numbered: ["input"],
	joinsField: ["root"],
	ownParts: { root: inside("hidden-input") }
});
export { ColorPicker, createColorPickerController };
