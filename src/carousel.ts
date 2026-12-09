import { carousel } from "@ui-sdk/core/carousel"
import { createConnected, createParts } from "./create-parts.ts"

const Carousel = /* @__PURE__ */ createParts(carousel, {
  root: "div",
  viewport: "div",
  content: "div",
  item: "div",
  previous: "button",
  next: "button",
  "indicator-group": "div",
  indicator: "div",
  "play-toggle": "button",
})

const ConnectedCarousel = /* @__PURE__ */ createConnected(carousel, {
  previous: { type: "button" },
  next: { type: "button" },
  "indicator-group": {},
  indicator: { type: "button" },
  "play-toggle": { type: "button" },
})

export { createCarouselController } from "@ui-sdk/core/carousel"
export type {
  CarouselAlign,
  CarouselApi,
  CarouselContentState,
  CarouselControlProps,
  CarouselController,
  CarouselIndicatorGroupState,
  CarouselIndicatorProps,
  CarouselIndicatorState,
  CarouselItemState,
  CarouselNextState,
  CarouselOptions,
  CarouselOrientation,
  CarouselPageChangeReason,
  CarouselPageOptions,
  CarouselPlayToggleState,
  CarouselPlayingChangeReason,
  CarouselPlayingOptions,
  CarouselPreviousState,
  CarouselPrimitive,
  CarouselSlidesPerPage,
  CarouselState,
  CarouselStepState,
  CarouselViewportState,
} from "@ui-sdk/core/carousel"

export { Carousel, ConnectedCarousel }
