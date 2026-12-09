import { Html } from "effect/ui/html"
import {
  createWaterfallController,
  Waterfall,
} from "@danielterwiel/effect-ui-sdk/waterfall"
import { Schema } from "effect"
import { flatWaterfall, waterfallFixture } from "tests/fixtures/waterfall.ts"
import { mountRoot, settled } from "../../effect/mount"
import { kitchenSink, type Env } from "./shell"
import { barLabels, formats, items, type Variant } from "./variants"

const spans = flatWaterfall(items)

function variantWaterfall(variant: Variant, env: Env) {
  const controller = createWaterfallController()
  if (variant.controller) {
    env.controls([
      ["expandAll()", () => controller.expandAll()],
      ["collapseAll()", () => controller.collapseAll()],
      ["reveal('flags')", () => controller.reveal("flags")],
    ])
  }
  return Html.component({
    name: "VariantWaterfall",
    model: Schema.Null,
    message: Schema.Never,
  }).make({
    init: () => null,
    update: ($) => $.model,
    view: (h) =>
      Waterfall(h, {
        props: {
          items,
          controller,
          range: variant.range,
          format: variant.format && formats[variant.format],
          getBarLabel: variant.barLabel && barLabels[variant.barLabel],
          ...variant.options,
          onValueChange: (value: unknown, details: { reason: string }) =>
            env.log(`valueChange ${value} (${details.reason})`),
          onExpandedChange: (
            expanded: ReadonlyArray<string>,
            details: { reason: string }
          ) => env.log(`expandedChange [${expanded}] (${details.reason})`),
        } as never,
        view: (waterfall) =>
          waterfall
            .root(h.div)
            .attr("aria-label", waterfallFixture.label)
            .children(
              ...(variant.columns
                ? [
                    waterfall
                      .headerRow(h.div.key("header"))
                      .children(
                        waterfall.columnHeader(h.div).children("Name"),
                        waterfall.columnHeader(h.div).children("Status"),
                        waterfall
                          .columnHeader(h.div)
                          .attr("aria-label", "Timeline")
                          .children(
                            waterfall.axis(h.div, { maxTicks: 4 }).children(
                              ...waterfall
                                .stateOf("axis", { maxTicks: 4 })
                                .ticks.map((tick) =>
                                  waterfall
                                    .tick(h.span.key(String(tick.time)), {
                                      time: tick.time,
                                    })
                                    .children(
                                      waterfall.stateOf("tick", {
                                        time: tick.time,
                                      }).label
                                    )
                                )
                            ),
                            waterfall
                              .mark(h.span, {
                                time: waterfallFixture.mark.time,
                              })
                              .children(waterfallFixture.mark.label)
                          )
                      ),
                    ...spans.map((span) => {
                      const row = { value: span.value }
                      return waterfall
                        .row(h.div.key(span.value), row)
                        .children(
                          waterfall
                            .rowHeader(h.div, row)
                            .children(
                              span.children
                                ? waterfall.indicator(h.span, row)
                                : null,
                              span.label
                            ),
                          waterfall.cell(h.div, row).children(span.status),
                          waterfall.bar(h.div, row)
                        )
                    }),
                  ]
                : waterfall.api.internal.all().map((item) => {
                    const row = { value: item.value }
                    return waterfall
                      .row(h.div.key(item.value), row)
                      .children(
                        waterfall
                          .rowHeader(h.div, row)
                          .children(
                            item.children
                              ? waterfall.indicator(h.span, row)
                              : null,
                            item.label
                          ),
                        waterfall.bar(h.div, row)
                      )
                  }))
            ),
      }),
  })
}

async function mount(root: HTMLElement) {
  kitchenSink(root, "effect" as never, (slot, variant, env) => {
    mountRoot(variantWaterfall(variant, env), slot)
  })
  await settled()
}

export { mount }
