import { i as createParts, r as createConnected } from "./chunks/create-parts-C_GzMB8e.js";
import { carousel, createCarouselController } from "@ui-sdk/core/carousel";
// src/carousel.ts
var Carousel = /* @__PURE__ */ createParts(carousel, {
	root: "div",
	viewport: "div",
	content: "div",
	item: "div",
	previous: "button",
	next: "button",
	"indicator-group": "div",
	indicator: "div",
	"play-toggle": "button"
});
var ConnectedCarousel = /* @__PURE__ */ createConnected(carousel, {
	previous: { type: "button" },
	next: { type: "button" },
	"indicator-group": {},
	indicator: { type: "button" },
	"play-toggle": { type: "button" }
});
export { Carousel, ConnectedCarousel, createCarouselController };
