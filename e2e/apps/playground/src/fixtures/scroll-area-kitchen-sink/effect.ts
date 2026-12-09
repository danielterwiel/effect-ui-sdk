import { Html } from "effect/ui/html"
import {
  createScrollAreaController,
  ScrollArea,
} from "@danielterwiel/effect-ui-sdk/scroll-area"
import { Schema } from "effect"
import { mountRoot, settled } from "../../effect/mount"
import * as classes from "./classes"
import {
  fadeBottom,
  fadeBottomStyle,
  fadeTop,
  fadeTopStyle,
  kitchenSink,
  rootClass,
  variantControls,
  viewportClass,
} from "./shell"
import { fillContent, type Variant } from "./variants"

type H = Html.H<never>
type Parts = Parameters<
  NonNullable<Parameters<typeof ScrollArea>[1]["view"]>
>[0]
type Controller = ReturnType<typeof createScrollAreaController>

function scrollbar(
  h: H,
  area: Parts,
  orientation: "vertical" | "horizontal"
) {
  const props = { id: orientation, orientation }
  return area
    .scrollbar(h.div.key(orientation), props)
    .class(classes.scrollbar)
    .children(area.thumb(h.div, props).class(classes.thumb))
}

function variantScrollArea(variant: Variant, controller: Controller) {
  const { scrollbars } = variant
  return Html.component({
    name: "VariantScrollArea",
    model: Schema.Null,
    message: Schema.Never,
  }).make({
    init: () => null,
    update: ($) => $.model,
    view: (h) =>
      ScrollArea(h, {
        props: { controller, ...variant.options },
        view: (area) =>
          area
            .root(h.div)
            .class(rootClass(variant))
            .children(
              area
                .viewport(h.div)
                .class(viewportClass(variant))
                .children(area.content(h.div).class(classes.content)),
              variant.fade
                ? h.div.key("fade-top").class(fadeTop).attr("style", fadeTopStyle)
                : null,
              variant.fade
                ? h.div
                    .key("fade-bottom")
                    .class(fadeBottom)
                    .attr("style", fadeBottomStyle)
                : null,
              scrollbars === "vertical" || scrollbars === "both"
                ? scrollbar(h, area, "vertical")
                : null,
              scrollbars === "horizontal" || scrollbars === "both"
                ? scrollbar(h, area, "horizontal")
                : null,
              scrollbars === "both"
                ? area.corner(h.div).class(classes.corner)
                : null,
              variant.jump
                ? area
                    .scrollToEnd(h.button)
                    .class(classes.jump)
                    .children("Jump to latest")
                : null
            ),
      }),
  })
}

async function mount(root: HTMLElement) {
  kitchenSink(root, "effect" as never, (slot, variant, env) => {
    const controller = createScrollAreaController()
    mountRoot(variantScrollArea(variant, controller), slot)
    const content = slot.querySelector<HTMLElement>(
      '[data-slot="scroll-area-content"]'
    )!
    fillContent(content, variant)
    variantControls(variant, content, controller, env)
  })
  await settled()
}

export { mount }
