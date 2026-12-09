import { UiSchema, type View } from "effect/ui"
import { Html } from "effect/ui/html"
import { NavigationMenu } from "@danielterwiel/effect-ui-sdk/navigation-menu"
import { Schema } from "effect"
import { mountRoot, settled } from "../../effect/mount"
import * as classes from "./classes"
import { kitchenSink, type Env } from "./shell"
import {
  hasViewport,
  href,
  items,
  moreLinks,
  nestedLinks,
  type Item,
  type Variant,
} from "./variants"

const Model = Schema.Struct({
  value: Schema.NullOr(Schema.String),
  grown: Schema.Boolean,
})
type Model = typeof Model.Type

const Message = UiSchema.TaggedEnum({
  Valued: { value: Schema.NullOr(Schema.String) },
  Grown: {},
})
type Message = typeof Message.Type
type H = Html.H<Message>
type Parts = Parameters<
  NonNullable<Parameters<typeof NavigationMenu>[1]["view"]>
>[0]

function chevron(h: H) {
  return h.svg
    .key("chevron")
    .class(classes.chevron)
    .attrs({ viewBox: "0 0 12 12", fill: "none", "aria-hidden": "true" })
    .children(
      h.path.attrs({
        d: "M3 4.5 6 7.5l3-3",
        stroke: "currentColor",
        "stroke-width": "1.5",
        "stroke-linecap": "round",
      })
    )
}

function link(
  h: H,
  menu: Parts,
  variant: Variant,
  label: string,
  description?: string,
  closeOnSelect?: boolean
) {
  const to = href(variant, label)
  return h.li.key(label).children(
    menu
      .link(h.a, { id: to, closeOnSelect })
      .class(classes.link)
      .attr("href", to)
      .children(
        h.span.key("title").class(classes.linkTitle).children(label),
        description
          ? h.span
              .key("description")
              .class(classes.linkDescription)
              .children(description)
          : null
      )
  )
}

function nested(h: H, parent: Parts, variant: Variant, env: Env) {
  const value = { value: "learn" }
  return NavigationMenu(h, {
    key: "nested",
    props: {
      orientation: "vertical",
      parent: { api: parent.api, item: "products" },
      onValueChange: (next: string | null, details: { reason: string }) =>
        env.log(`nested valueChange ${next} (${details.reason})`),
    } as never,
    view: (menu) =>
      menu
        .root(h.div)
        .class(classes.nestedRoot)
        .children(
          menu
            .list(h.ul)
            .class(classes.list)
            .children(
              menu
                .item(h.li, value)
                .children(
                  menu
                    .trigger(h.button, value)
                    .class(classes.trigger)
                    .children("Learn ", chevron(h)),
                  menu.present("content", value)
                    ? menu
                        .content(h.div.key("content"), value)
                        .class(classes.nestedContent)
                        .children(
                          h.ul
                            .class(classes.links)
                            .children(
                              ...nestedLinks.map((label) =>
                                link(h, menu, variant, label)
                              )
                            )
                        )
                    : null
                )
            )
        ),
  })
}

function panel(
  h: H,
  menu: Parts,
  variant: Variant,
  env: Env,
  item: Item,
  grown: boolean
): View.Input<Message, any> {
  const first = item.value === "products"
  const menuCloses = variant.options?.closeOnSelect ?? true
  const links =
    first && variant.body === "long"
      ? Array.from({ length: 30 }, (_, index) => ({
          label: `Product ${index + 1}`,
          description: "",
        }))
      : item.links
  const props = {
    value: item.value,
    ...variant.content,
    anchor: hasViewport(variant) ? undefined : env.anchor,
  }
  if (!menu.present("content", props)) {
    return null
  }
  return menu
    .content(h.div.key(`content-${item.value}`), props)
    .class(classes.content(variant, item.value, first && grown))
    .children(
      h.ul
        .key("links")
        .class(classes.links)
        .children(
          ...links.map((entry, index) =>
            link(
              h,
              menu,
              variant,
              entry.label,
              entry.description,
              variant.linkCloseOnSelect && index === 0 ? !menuCloses : undefined
            )
          ),
          ...(first && grown
            ? moreLinks.map((label) => link(h, menu, variant, label))
            : [])
        ),
      first && variant.body === "dynamic"
        ? h.button
            .key("more")
            .class(classes.more)
            .on("click", () => Message.Grown())
            .children(grown ? "Show less" : "Show more")
        : null,
      first && variant.body === "nested" ? nested(h, menu, variant, env) : null
    )
}

function variantMenu(variant: Variant, env: Env, slot: HTMLElement) {
  const viewport = hasViewport(variant)
  const placed = { ...(variant.viewport || {}), anchor: env.anchor }
  const component = Html.component({
    name: "VariantMenu",
    model: Model,
    message: Message,
  }).make({
    init: (): Model => ({ value: null, grown: false }),
    update: ($, message) =>
      Message.match(message, {
        Valued: ({ value }) => $.evolve({ value }),
        Grown: () => $.evolve({ grown: !$.model.grown }),
      }),
    view: (h, model) =>
      NavigationMenu(h, {
        props: {
          ...variant.options,
          ...(variant.controlled && { value: model.value }),
          ...(env.container && { container: env.container }),
          ...(env.controller && { controller: env.controller }),
          onValueChange: (
            next: string | null,
            details: { reason: string; canceled: boolean }
          ) => {
            env.log(`valueChange ${next} (${details.reason})`)
            if (variant.controlled && !details.canceled && env.select) {
              env.select.value = next ?? ""
            }
          },
          onOpenChangeComplete: (open: boolean) =>
            env.log(`openChangeComplete ${open}`),
        } as never,
        onEmit: (event) =>
          event._tag === "ValueChange" && variant.controlled
            ? Message.Valued({ value: event.args[0] as string | null })
            : undefined,
        view: (menu) => {
          const inViewport = (value: string) =>
            viewport &&
            menu.state.viewport &&
            menu.api.internal.inViewport(value)
          return menu
            .root(h.nav.attr("id", env.navId))
            .attr("aria-label", `Main ${variant.id}`)
            .class(classes.root)
            .children(
              menu
                .list(h.ul.key("list"))
                .class(classes.list)
                .children(
                  ...items.map((item) => {
                    const trigger = {
                      value: item.value,
                      disabled: variant.disabled === item.value,
                    }
                    return menu
                      .item(h.li.key(item.value), { value: item.value })
                      .children(
                        menu
                          .trigger(h.button, trigger)
                          .class(classes.trigger)
                          .children(`${item.label} `, chevron(h)),
                        inViewport(item.value)
                          ? null
                          : panel(h, menu, variant, env, item, model.grown)
                      )
                  }),
                  menu.item(h.li.key("pricing")).children(
                    menu
                      .link(h.a, {
                        id: href(variant, "pricing"),
                        current: variant.activeLink !== false,
                      })
                      .class(classes.topLink)
                      .attr("href", href(variant, "pricing"))
                      .children("Pricing")
                  )
                ),
              menu.indicator(h.div.key("indicator")).class(classes.indicator),
              viewport
                ? menu
                    .viewport(h.div.key("viewport"), placed)
                    .class(classes.viewport(variant.animation))
                    .children(
                      ...items.map((item) =>
                        inViewport(item.value)
                          ? panel(h, menu, variant, env, item, model.grown)
                          : null
                      )
                    )
                : null
            )
        },
      }),
  })
  const mounted = mountRoot<Model, Message>(component, slot)
  const select = env.select
  if (select) {
    select.addEventListener("change", () =>
      mounted.send(Message.Valued({ value: select.value || null }))
    )
  }
}

async function mount(root: HTMLElement) {
  kitchenSink(root, "effect" as never, (slot, variant, env) => {
    variantMenu(variant, env, slot)
  })
  await settled()
}

export { mount }
