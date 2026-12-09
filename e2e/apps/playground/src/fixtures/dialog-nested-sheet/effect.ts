import { Html } from "effect/ui/html"
import { Dialog } from "@danielterwiel/effect-ui-sdk/dialog"
import { Select } from "@danielterwiel/effect-ui-sdk/select"
import { Schema } from "effect"
import { mountEffect } from "../../effect/mount"

const ranges = [
  { value: "all", label: "All time" },
  { value: "week", label: "Last 7 days" },
]

function fixture() {
  return Html.component({
    name: "Fixture",
    model: Schema.Null,
    message: Schema.Never,
  }).make({
    init: () => null,
    update: ($) => $.model,
    view: (h) =>
      Dialog(h, {
        props: { container: document.body, presentation: "sheet" },
        view: (d) => {
          const content = d.present("content")
            ? d
                .content(h.div)
                .class("popup")
                .style({ height: "60dvh", width: "100%" })
                .children(
                  d.title(h.h2).children("Filters"),
                  Select(h, {
                    props: { presentation: "sheet", defaultValue: "all" },
                    view: (select) => {
                      const list = select.present("content")
                        ? select
                            .content(h.div)
                            .class("popup")
                            .style({ width: "100%" })
                            .children(
                              ...ranges.map((range) =>
                                select
                                  .item(h.div.key(range.value), {
                                    value: range.value,
                                  })
                                  .children(range.label)
                              )
                            )
                        : null
                      return h.div
                        .class("contents")
                        .children(
                          select
                            .trigger(h.button)
                            .attr("aria-label", "Date range")
                            .children(
                              select
                                .value(h.span)
                                .children(select.stateOf("value").label)
                            ),
                          list && select.present("viewport")
                            ? select.viewport(h.div).children(list)
                            : list
                        )
                    },
                  })
                )
            : null
          return h.div
            .class("fixture")
            .children(
              h.button("Before"),
              d.trigger(h.button).children("Open filters"),
              content && d.present("viewport")
                ? d.viewport(h.div).children(content)
                : content
            )
        },
      }),
  })
}

function mount(root: HTMLElement) {
  return mountEffect(fixture(), root)
}

export { fixture, mount }
