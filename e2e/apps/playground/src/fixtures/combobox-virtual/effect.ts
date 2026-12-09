import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Combobox } from "@danielterwiel/effect-ui-sdk/combobox"
import { contents } from "@danielterwiel/effect-ui-sdk/primitive"
import { Schema } from "effect"
import { longItems, scrollForRow, visibleRows } from "tests/fixtures/select.ts"
import { Attach } from "../../effect/listen"
import { mountEffect } from "../../effect/mount"

const items = longItems()
const row = 32
const height = 240

const Message = UiSchema.TaggedEnum({
  Scrolled: { top: Schema.Number },
})

function fixture() {
  let scroller: HTMLElement | undefined
  const attach = (node: HTMLElement) => {
    scroller = node
    return () => {
      scroller = undefined
    }
  }
  const onHighlight = (_value: unknown, { index }: { index: number }) => {
    if (scroller && index >= 0) {
      scroller.scrollTop = scrollForRow(index, scroller.scrollTop, height, row)
    }
  }
  return Html.component({
    name: "Fixture",
    model: Schema.Number,
    message: Message,
  }).make({
    init: () => 0,
    update: (_$, message) =>
      Message.match(message, { Scrolled: ({ top }) => top }),
    view: (h, scrollTop) =>
      h.div.class("fixture").children(
        h.button("Before"),
        Combobox(h, {
          props: { items, onHighlight },
          view: (combobox) => {
            const rows = () => {
              const visible = combobox.stateOf("list").items as ReadonlyArray<{
                value: string
                label: string
              }>
              const { start, end } = visibleRows(
                scrollTop,
                height,
                visible.length,
                row
              )
              return h.div
                .style({
                  height: `${visible.length * row}px`,
                  position: "relative",
                })
                .children(
                  ...visible.slice(start, end).map((item, offset) =>
                    combobox
                      .item(h.div.key(item.value), {
                        value: item.value,
                        label: item.label,
                        index: start + offset,
                      })
                      .class("item")
                      .style({
                        position: "absolute",
                        top: `${(start + offset) * row}px`,
                        height: `${row}px`,
                        left: "0",
                        right: "0",
                      })
                      .children(item.label)
                  )
                )
            }
            const content = combobox.present("content")
              ? combobox
                  .content(h.div)
                  .class("popup")
                  .children(
                    h.div
                      .class("long-list")
                      .style({ height: `${height}px` })
                      .on("scroll", ({ top }) => Message.Scrolled({ top }))
                      .onMount(Attach({ attach }))
                      .children(
                        combobox
                          .list(h.div)
                          .style({ position: "relative", height: "auto" })
                          .children(rows())
                      )
                  )
              : null
            return contents(h).children(
              combobox.label(h.label).class("label").children("Item"),
              combobox.input(h.input).class("input"),
              content && combobox.present("viewport")
                ? combobox.viewport(h.div).key("content").children(content)
                : content?.key("content")
            )
          },
        }),
        h.button("After")
      ),
  })
}

function mount(root: HTMLElement) {
  return mountEffect(fixture(), root)
}

export { fixture, mount }
