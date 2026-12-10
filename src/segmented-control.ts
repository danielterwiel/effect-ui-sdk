import { segmentedControl } from "@ui-sdk/core/segmented-control"
import { createParts } from "./create-parts.ts"
import { after } from "./own-parts.ts"

const SegmentedControl = /* @__PURE__ */ createParts(segmentedControl, {
  root: "div",
  item: "div",
  input: "input",
  indicator: "span",
}, { joinsField: ["root"], ownParts: { item: after("input", ["value", "disabled"]) } })

export { createSegmentedControlController } from "@ui-sdk/core/segmented-control"
export type {
  SegmentedControlApi,
  SegmentedControlChangeOptions,
  SegmentedControlController,
  SegmentedControlDirection,
  SegmentedControlIndicatorProps,
  SegmentedControlIndicatorState,
  SegmentedControlItemProps,
  SegmentedControlItemState,
  SegmentedControlOptions,
  SegmentedControlOrientation,
  SegmentedControlPrimitive,
  SegmentedControlState,
  SegmentedControlValueChangeReason,
} from "@ui-sdk/core/segmented-control"

export { SegmentedControl }
