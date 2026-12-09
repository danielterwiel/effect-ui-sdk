import { i as createParts } from "./chunks/create-parts-DSoJWbBW.js";
import { createImageCropperController, imageCropper } from "@ui-sdk/core/image-cropper";
// src/image-cropper.ts
var ImageCropper = /* @__PURE__ */ createParts(imageCropper, {
	root: "div",
	viewport: "div",
	image: "img",
	selection: "div",
	grid: "div",
	handle: "div",
	zoom: "input",
	rotate: "button",
	flip: "button"
}, { keyBy: {
	handle: "position",
	flip: "direction"
} });
export { ImageCropper, createImageCropperController };
