import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import {
  createPaginationController,
  Pagination,
} from "@danielterwiel/effect-ui-sdk/pagination"
import { Schema } from "effect"
import { mountRoot, settled } from "../../effect/mount"
import * as classes from "./classes"
import { kitchenSink, type Env } from "./shell"
import type { Variant } from "./variants"

const Message = UiSchema.TaggedEnum({
  Paged: { page: Schema.Number },
})

function variantPagination(variant: Variant, env: Env) {
  const controller = variant.controller
    ? createPaginationController()
    : undefined
  if (controller) {
    env.controls([
      ["next()", () => controller.next()],
      ["previous()", () => controller.previous()],
      ["first()", () => controller.first()],
      ["last()", () => controller.last()],
      ["setPage(5)", () => controller.setPage(5)],
      ["getPage()", () => controller.getPage()],
      ["getPageCount()", () => controller.getPageCount()],
    ])
  }
  const text = variant.steps === "text"
  const getHref = variant.links
    ? (target: number) => `#kitchen-${variant.id}-${target}`
    : undefined
  const onPageChange = (
    next: number,
    details: { reason: string; source: string; cancel: () => void }
  ) => {
    if (variant.cancel) {
      return details.cancel()
    }
    env.log(`pageChange ${next} (${details.reason}, ${details.source})`)
  }
  return Html.component({
    name: "VariantPagination",
    model: Schema.Number,
    message: Message,
  }).make({
    init: () => 1,
    update: (_$, message) =>
      Message.match(message, { Paged: ({ page }) => page }),
    view: (h, page) =>
      Pagination(h, {
        props: {
          ...variant.options,
          ...(variant.controlled && { page }),
          ...(getHref && { getHref }),
          ...(controller && { controller }),
          onPageChange,
        } as never,
        onEmit: (event) =>
          event._tag === "PageChange" && variant.controlled
            ? Message.Paged({ page: event.args[0] as number })
            : undefined,
        view: (pagination) => {
          const tag = () => (getHref ? h.a : h.button)
          const step = (
            name: "first" | "previous" | "next" | "last",
            label: string | undefined,
            content: string
          ) =>
            pagination
              .item(h.li.key(name))
              .children(
                pagination[name](tag())
                  .class(classes.step)
                  .attr("aria-label", label)
                  .children(content)
              )
          return pagination
            .root(h.nav)
            .attr("aria-label", variant.title)
            .children(
              pagination
                .list(h.ul)
                .class(classes.list)
                .children(
                  text ? null : step("first", "First page", "«"),
                  step(
                    "previous",
                    text ? undefined : "Previous page",
                    text ? "‹ Previous" : "‹"
                  ),
                  ...pagination.stateOf("list").items.map((item) =>
                    pagination.item(h.li.key(String(item))).children(
                      typeof item === "number"
                        ? pagination
                            .link(tag(), { page: item, id: String(item) })
                            .class(classes.link)
                            .children(String(item))
                        : pagination
                            .ellipsis(h.span)
                            .class(classes.ellipsis)
                            .children("…")
                    )
                  ),
                  step(
                    "next",
                    text ? undefined : "Next page",
                    text ? "Next ›" : "›"
                  ),
                  text ? null : step("last", "Last page", "»")
                )
            )
        },
      }),
  })
}

async function mount(root: HTMLElement) {
  kitchenSink(root, "effect" as never, (slot, variant, env) => {
    mountRoot(variantPagination(variant, env), slot)
  })
  await settled()
}

export { mount }
