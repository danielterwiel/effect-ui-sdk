import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Avatar } from "@danielterwiel/effect-ui-sdk/avatar"
import { Schema } from "effect"
import { mountRoot, settled } from "../../effect/mount"
import * as classes from "./classes"
import { kitchenSink, type Env } from "./shell"
import {
  images,
  initialSource,
  sourceControls,
  statusMessage,
  type Person,
  type Source,
  type Variant,
} from "./variants"

const SourceSchema = Schema.UndefinedOr(Schema.NullOr(Schema.String))

const Message = UiSchema.TaggedEnum({
  Sourced: { index: Schema.Number, source: SourceSchema },
})
type Message = typeof Message.Type

const imageAttrs = (variant: Variant) => ({
  crossorigin: variant.imageProps?.crossOrigin,
  referrerpolicy: variant.imageProps?.referrerPolicy,
  srcset: variant.imageProps?.srcSet,
  sizes: variant.imageProps?.sizes,
})

function variantAvatars(variant: Variant, env: Env) {
  const avatar = (h: Html.H<Message>, person: Person, source: Source) => {
    const fallback = { delay: variant.delay }
    const className = `${classes.avatar} ${classes.sizes[variant.size ?? "md"]}`
    return Avatar(h, {
      key: person.name,
      props: {
        debug: variant.debug,
        onLoadingStatusChange: (status, details) =>
          env.log(statusMessage(person, status, details.reason)),
      },
      view: (parts) => {
        const children = [
          source !== undefined
            ? parts
                .image(h.img)
                .class(
                  variant.render === "image"
                    ? classes.customImage
                    : classes.image
                )
                .attrs({
                  src: source ?? undefined,
                  alt: person.name,
                  ...imageAttrs(variant),
                  "data-custom": variant.render === "image" ? "" : undefined,
                })
            : null,
          parts.present("fallback", fallback)
            ? parts
                .fallback(h.span, fallback)
                .class(classes.fallback)
                .children(
                  variant.render === "fallback"
                    ? parts.state.loadingStatus
                    : person.initials
                )
            : null,
        ]
        return variant.render === "root"
          ? parts
              .root(h.div)
              .class(className)
              .attr("title", `Status: ${parts.state.loadingStatus}`)
              .children(...children)
          : parts
              .root(h.span)
              .class(className)
              .children(...children)
      },
    })
  }
  return Html.component({
    name: "VariantAvatars",
    model: Schema.Array(SourceSchema),
    message: Message,
  }).make({
    init: () =>
      variant.people.map((person, index) =>
        initialSource(variant, person, index)
      ),
    update: ($, message) =>
      $.model.map((source, index) =>
        index === message.index ? message.source : source
      ),
    view: (h, sources) => {
      const avatars = variant.people.map((person, index) =>
        avatar(h, person, sources[index])
      )
      return variant.people.length > 1
        ? h.div.class(classes.group).children(...avatars)
        : avatars[0]!
    },
  })
}

async function mount(root: HTMLElement) {
  kitchenSink(root, "effect" as never, (slot, variant, env) => {
    const mounted = mountRoot<ReadonlyArray<Source>, Message>(
      variantAvatars(variant, env),
      slot
    )
    const [first] = variant.people
    if (variant.arrivesAfter && first?.image) {
      const image = images[first.image]
      setTimeout(
        () => mounted.send(Message.Sourced({ index: 0, source: image })),
        variant.arrivesAfter
      )
    }
    if (variant.sources) {
      env.controls(
        sourceControls.map(([label, next]) => [
          label,
          () => void mounted.send(Message.Sourced({ index: 0, source: next })),
        ])
      )
    }
  })
  await settled()
}

export { mount }
