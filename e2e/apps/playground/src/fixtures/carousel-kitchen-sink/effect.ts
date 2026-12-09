import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import {
  Carousel,
  ConnectedCarousel,
  createCarouselController,
} from "@danielterwiel/effect-ui-sdk/carousel"
import { Schema } from "effect"
import { mountRoot, settled } from "../../effect/mount"
import * as classes from "./classes"
import { kitchenSink, type Env } from "./shell"
import { slideBasis, slideCount, type Variant } from "./variants"

const slides = Array.from({ length: slideCount }, (_, index) => index + 1)

const Message = UiSchema.TaggedEnum({
  Paged: { page: Schema.Number },
})
type Message = typeof Message.Type
type H = Html.H<Message>

type Inside = Parameters<
  NonNullable<Parameters<typeof Carousel>[1]["view"]>
>[0]
type Outside = Parameters<
  NonNullable<Parameters<typeof ConnectedCarousel>[1]["view"]>
>[0]

function controls(h: H, carousel: Inside | Outside, variant: Variant) {
  const parts = carousel as Inside
  return h.div
    .key("controls")
    .class(classes.controls)
    .children(
      parts.previous(h.button).class(classes.step).children("Previous"),
      parts.next(h.button).class(classes.step).children("Next"),
      variant.toggle
        ? parts
            .playToggle(h.button)
            .class(classes.toggle)
            .children(
              carousel.stateOf("play-toggle")?.playing
                ? "Stop rotation"
                : "Start rotation"
            )
        : null,
      parts
        .indicatorGroup(h.div)
        .class(classes.indicators)
        .attr("aria-label", "Choose a slide")
        .children(
          ...slides.map((slide) =>
            parts
              .indicator(
                variant.links
                  ? h.a
                      .key(String(slide))
                      .attr("href", `#kitchen-${variant.id}-${slide}`)
                  : h.button.key(String(slide)),
                { id: h.id("indicator", slide) }
              )
              .class(classes.indicator)
              .attr("aria-label", `Slide ${slide}`)
          )
        )
    )
}

function variantCarousel(variant: Variant, env: Env) {
  const controller =
    variant.controller || variant.outside
      ? createCarouselController()
      : undefined
  if (controller && variant.controller) {
    env.controls([
      ["next()", () => controller.next()],
      ["previous()", () => controller.previous()],
      ["setPage(4)", () => controller.setPage(4)],
      ["play()", () => controller.play()],
      ["pause()", () => controller.pause()],
      ["getPage()", () => controller.getPage()],
      ["getPageCount()", () => controller.getPageCount()],
    ])
  }
  const onPageChange = (
    next: number,
    details: { reason: string; source: string; cancel: () => void }
  ) => {
    if (variant.cancel) {
      return details.cancel()
    }
    env.log(`pageChange ${next} (${details.reason}, ${details.source})`)
  }
  const onPlayingChange = (playing: boolean, details: { reason: string }) =>
    env.log(`playingChange ${playing} (${details.reason})`)
  return Html.component({
    name: "VariantCarousel",
    model: Schema.Number,
    message: Message,
  }).make({
    init: () => 1,
    update: (_$, message) =>
      Message.match(message, { Paged: ({ page }) => page }),
    view: (h, page) =>
      Carousel(h, {
        props: {
          ...variant.options,
          ...(variant.controlled && { page }),
          ...(controller && { controller }),
          onPageChange,
          onPlayingChange,
        } as never,
        onEmit: (event) =>
          event._tag === "PageChange" && variant.controlled
            ? Message.Paged({ page: event.args[0] as number })
            : undefined,
        view: (carousel) => {
          const root = (inside: boolean) =>
            carousel
              .root(h.div.key("carousel"))
              .class(classes.root)
              .attr("aria-label", variant.title)
              .children(
                carousel
                  .viewport(h.div)
                  .class(classes.viewport)
                  .children(
                    carousel
                      .content(h.div)
                      .class(classes.content)
                      .children(
                        ...slides.map((slide, index) =>
                          carousel
                            .item(
                              h.div.key(String(slide)).style({
                                flexBasis: slideBasis(variant, index),
                              }),
                              { id: h.id("slide", slide) }
                            )
                            .class(classes.slide)
                            .children(String(slide))
                        )
                      )
                  ),
                inside ? controls(h, carousel, variant) : null
              )
          return variant.outside && controller
            ? ConnectedCarousel(h, {
                props: { controller },
                view: (remote) =>
                  h.div
                    .class("contents")
                    .children(root(false), controls(h, remote, variant)),
              })
            : root(true)
        },
      }),
  })
}

async function mount(root: HTMLElement) {
  kitchenSink(root, "effect" as never, (slot, variant, env) => {
    mountRoot(variantCarousel(variant, env), slot)
  })
  await settled()
}

export { mount }
