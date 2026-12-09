import { Html } from "effect/ui/html"
import { Collapsible } from "@danielterwiel/effect-ui-sdk/collapsible"
import {
  createTimelineController,
  Timeline,
} from "@danielterwiel/effect-ui-sdk/timeline"
import { Schema } from "effect"
import { mountRoot, settled } from "../../effect/mount"
import * as classes from "./classes"
import { kitchenSink, type Env } from "./shell"
import type { Variant } from "./variants"

function variantTimeline(variant: Variant, env: Env) {
  const controller = variant.controller ? createTimelineController() : undefined
  if (controller) {
    env.controls([
      ['focus("shipped")', () => controller.focus("shipped")],
      ["focus()", () => controller.focus()],
    ])
  }
  return Html.component({
    name: "VariantTimeline",
    model: Schema.Null,
    message: Schema.Never,
  }).make({
    init: () => null,
    update: ($) => $.model,
    view: (h) =>
      Timeline(h, {
        props: { ...(controller && { controller }), ...variant.options },
        view: (timeline) =>
          timeline
            .root(h.div)
            .class(classes.root)
            .attr("aria-label", variant.title)
            .children(
              ...variant.events.map((event) => {
                const item = { value: event.value, status: event.status }
                return timeline
                  .item(h.div.key(event.value), item)
                  .class(classes.item)
                  .on("focus", () => {
                    env.log(`focus ${event.value}`)
                    return undefined
                  })
                  .children(
                    timeline.marker(h.div, item).class(classes.marker),
                    timeline.connector(h.div, item).class(classes.connector),
                    timeline
                      .title(h.div, item)
                      .class(classes.title)
                      .children(event.title),
                    timeline
                      .time(h.time, item)
                      .class(classes.time)
                      .attr("datetime", event.dateTime)
                      .children(event.time),
                    timeline
                      .description(h.div, item)
                      .class(classes.description)
                      .children(event.description),
                    event.link
                      ? h.a
                          .key("link")
                          .class(classes.link)
                          .attr("href", `#${event.value}`)
                          .children(event.link)
                      : null,
                    variant.details
                      ? Collapsible(h, {
                          key: `details-${event.value}`,
                          props: {},
                          view: (collapsible) =>
                            collapsible
                              .root(h.div)
                              .class("col-start-2")
                              .children(
                                collapsible
                                  .trigger(h.button)
                                  .class(classes.link)
                                  .children("Details"),
                                collapsible.present("panel")
                                  ? collapsible
                                      .panel(h.div)
                                      .class(classes.description)
                                      .children(
                                        `Handled by the ${event.title.toLowerCase()} team.`
                                      )
                                  : null
                              ),
                        })
                      : null
                  )
              })
            ),
      }),
  })
}

async function mount(root: HTMLElement) {
  kitchenSink(root, "effect" as never, (slot, variant, env) => {
    mountRoot(variantTimeline(variant, env), slot)
  })
  await settled()
}

export { mount }
