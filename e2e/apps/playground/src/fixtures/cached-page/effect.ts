import { Component, Mount, UiSchema, type View } from "effect/ui"
import { Html } from "effect/ui/html"
import { AlertDialog } from "@danielterwiel/effect-ui-sdk/alert-dialog"
import { Dialog } from "@danielterwiel/effect-ui-sdk/dialog"
import { Drawer } from "@danielterwiel/effect-ui-sdk/drawer"
import { Popover } from "@danielterwiel/effect-ui-sdk/popover"
import { contents } from "@danielterwiel/effect-ui-sdk/primitive"
import { Effect, Schema } from "effect"
import { presentationOption } from "tests/fixtures/presentation.ts"
import { mountEffect } from "../../effect/mount"

const PageMessage = UiSchema.TaggedEnum({
  Left: {},
  Returned: {},
  Opened: { open: Schema.Boolean },
  Named: { name: Schema.String },
})

const PageEvents = UiSchema.TaggedEnum({
  Left: {},
})

const PageModel = Schema.Struct({
  open: Schema.Boolean,
  name: Schema.String,
  inView: Schema.Boolean,
})

const PageInView = Mount.make("PageInView", {}, () =>
  Effect.succeed(PageMessage.Returned())
)

const FixtureMessage = UiSchema.TaggedEnum({
  Showed: { page: Schema.Literals(["profile", "other"]) },
})

type PageMessage = typeof PageMessage.Type
type PageModel = typeof PageModel.Type
type H = Html.H<PageMessage>

function fixture() {
  const params = new URLSearchParams(location.search)
  const container = params.has("container")
    ? document.getElementById(params.get("container")!)
    : undefined
  const popup = params.get("popup") ?? "dialog"

  const opened = (event: { _tag: string; args: ReadonlyArray<unknown> }) =>
    event._tag === "OpenChange"
      ? PageMessage.Opened({ open: event.args[0] as boolean })
      : undefined

  const fields = (
    h: H,
    model: PageModel,
    title: View.Content<PageMessage, any>,
    close: View.Content<PageMessage, any>
  ): View.Children<PageMessage> => [
    title,
    h.label.class("field").children(
      "Name",
      h.input
        .prop("value", model.name)
        .on("input", ({ value }) => PageMessage.Named({ name: value }))
    ),
    h.div
      .class("actions")
      .children(
        h.button.on("click", () => PageMessage.Left()).children("Leave page"),
        close
      ),
  ]

  const popupView = (h: H, model: PageModel) => {
    if (popup === "alert-dialog") {
      return AlertDialog(h, {
        props: { container, open: model.open },
        onEmit: opened,
        view: (dialog) =>
          contents(h).children(
            dialog.trigger(h.button).children("Edit profile"),
            dialog.present("backdrop")
              ? dialog.backdrop(h.div).class("dialog-backdrop")
              : null,
            dialog.present("content")
              ? dialog
                  .content(h.div)
                  .class("dialog")
                  .children(
                    ...fields(
                      h,
                      model,
                      dialog
                        .title(h.h2)
                        .class("title")
                        .children("Edit profile"),
                      dialog.close(h.button).children("Close")
                    )
                  )
              : null
          ),
      })
    }
    if (popup === "drawer") {
      return Drawer(h, {
        props: { container, open: model.open },
        onEmit: opened,
        view: (drawer) => {
          const content = drawer.present("content")
            ? drawer
                .content(h.div)
                .class("drawer")
                .children(
                  ...fields(
                    h,
                    model,
                    drawer.title(h.h2).class("title").children("Edit profile"),
                    drawer.close(h.button).children("Close")
                  )
                )
            : null
          return contents(h).children(
            drawer.trigger(h.button).children("Edit profile"),
            drawer.present("backdrop")
              ? drawer.backdrop(h.div).class("dialog-backdrop")
              : null,
            content && drawer.present("viewport")
              ? drawer.viewport(h.div).children(content)
              : content
          )
        },
      })
    }
    if (popup === "popover") {
      return Popover(h, {
        props: {
          container,
          modal: true,
          open: model.open && model.inView,
          ...presentationOption(),
        },
        onEmit: opened,
        view: (popover) => {
          const content = popover.present("content")
            ? popover
                .content(h.div)
                .class("popup")
                .children(
                  ...fields(
                    h,
                    model,
                    popover
                      .title(h.h2)
                      .class("title")
                      .children("Edit profile"),
                    popover.close(h.button).children("Close")
                  )
                )
            : null
          return contents(h).children(
            popover.trigger(h.button).children("Edit profile"),
            content && popover.present("viewport")
              ? popover.viewport(h.div).children(content)
              : content
          )
        },
      })
    }
    return Dialog(h, {
      props: { container, open: model.open, ...presentationOption() },
      onEmit: opened,
      view: (dialog) => {
        const content = dialog.present("content")
          ? dialog
              .content(h.div)
              .class("dialog")
              .children(
                ...fields(
                  h,
                  model,
                  dialog.title(h.h2).class("title").children("Edit profile"),
                  dialog.close(h.button).children("Close")
                )
              )
          : null
        return contents(h).children(
          dialog.trigger(h.button).children("Edit profile"),
          dialog.present("backdrop")
            ? dialog.backdrop(h.div).class("dialog-backdrop")
            : null,
          content && dialog.present("viewport")
            ? dialog.viewport(h.div).children(content)
            : content
        )
      },
    })
  }

  const ProfilePage = Html.component({
    name: "ProfilePage",
    model: PageModel,
    message: PageMessage,
    events: PageEvents,
  }).make({
    init: () => ({ open: false, name: "", inView: true }),
    update: ($, message) =>
      PageMessage.match(message, {
        Left: () => $.evolve({ inView: false }).emit(PageEvents.Left()),
        Returned: () => ($.model.inView ? $.model : $.evolve({ inView: true })),
        Opened: ({ open }) => $.evolve({ open }),
        Named: ({ name }) => $.evolve({ name }),
      }),
    view: (h, model) =>
      h.section.onMount(PageInView()).children(popupView(h, model)),
  })

  const OtherPage = Html.component({
    name: "OtherPage",
    model: Schema.Null,
    message: PageMessage,
    events: PageEvents,
  }).make({
    init: () => null,
    update: ($, message) =>
      PageMessage.match(message, {
        Left: () => $.emit(PageEvents.Left()),
        Returned: () => $.model,
        Opened: () => $.model,
        Named: () => $.model,
      }),
    view: (h) =>
      h.section.children(
        h.button
          .on("click", () => PageMessage.Left())
          .children("Back to profile")
      ),
  })

  return Html.component({
    name: "Fixture",
    model: Schema.Literals(["profile", "other"]),
    message: FixtureMessage,
    children: () => ({
      profile: Component.child(ProfilePage, {
        onEmit: { Left: () => FixtureMessage.Showed({ page: "other" }) },
      }),
      other: Component.child(OtherPage, {
        onEmit: { Left: () => FixtureMessage.Showed({ page: "profile" }) },
      }),
    }),
  }).make({
    init: () => "profile" as const,
    update: ($, message) =>
      FixtureMessage.match(message, { Showed: ({ page }) => page }),
    view: (h, page) =>
      h.div
        .class("fixture")
        .children(
          h.button("Before"),
          page === "profile" ? h.children.profile() : h.children.other()
        ),
  })
}

function mount(root: HTMLElement) {
  return mountEffect(fixture(), root)
}

export { fixture, mount }
