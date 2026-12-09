import { scrollArea } from "@ui-sdk/core/scroll-area"
import { createParts } from "./create-parts.ts"

const ScrollArea = /* @__PURE__ */ createParts(scrollArea, {
  root: "div",
  viewport: "div",
  content: "div",
  scrollbar: "div",
  thumb: "div",
  corner: "div",
  "scroll-to-end": "button",
})

export { createScrollAreaController } from "@ui-sdk/core/scroll-area"
export type {
  ScrollAreaController,
  ScrollAreaOptions,
  ScrollAreaPrimitive,
  ScrollAreaScrollOptions,
  ScrollAreaScrollToEndState,
  ScrollAreaScrollbarProps,
  ScrollAreaScrollbarState,
  ScrollAreaState,
  ScrollAreaThumbState,
  ScrollAreaType,
} from "@ui-sdk/core/scroll-area"

export { ScrollArea }
