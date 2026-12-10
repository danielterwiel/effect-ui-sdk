import {
  createChange,
  definePrimitive,
  type ChangeDetails,
  type ChangeSource,
} from "@ui-sdk/core"
import type { PopoverOpenChangeReason } from "@ui-sdk/core/popover"
import { Schema } from "effect"
import { Html } from "effect/ui/html"
import { mountProduction } from "effect-ui-harness/production.ts"
import { beforeAll, expect, test } from "vitest"
import { Popover } from "../src/popover.ts"
import { createParts } from "../src/primitive.ts"

beforeAll(() => {
  HTMLElement.prototype.showPopover ??= function () {}
  HTMLElement.prototype.hidePopover ??= function () {}
  Element.prototype.getAnimations ??= () => []
  document.head.append(
    Object.assign(document.createElement("style"), {
      textContent: "[popover] { display: block !important }",
    })
  )
})

type OpenReason = PopoverOpenChangeReason | "item-press"

const emojiPicker = definePrimitive({
  name: "emoji-picker",
  options: {
    open: "boolean",
    defaultOpen: "boolean",
    onOpenChange: "callback",
    onPick: "callback",
  },
  state: (options: {
    open?: boolean
    defaultOpen?: boolean
    onOpenChange?: (open: boolean, details: ChangeDetails<OpenReason>) => void
    onPick?: (emoji: string) => void
  }) => ({ open: options.open ?? options.defaultOpen ?? false }),
  sync: (options) => (options.open === undefined ? {} : { open: options.open }),
  api: (context) => {
    const change = createChange(context)
    return {
      setOpen: (
        open: boolean,
        details: { reason: OpenReason; event?: Event; source?: ChangeSource }
      ) => change("open", open, details),
      pick(emoji: string, event?: Event) {
        context.options().onPick?.(emoji)
        change("open", false, { reason: "item-press", ...(event && { event }) })
      },
    }
  },
  slots: (slot) => ({
    root: slot<{}, { open: boolean }>({
      state: (state) => ({ open: state.open }),
    }),
    emoji: slot<{ value: string }>({
      props: { value: "string" },
      attrs: () => ({ type: "button" }),
      press: ({ api, props }, event) => api.pick(props.value, event),
    }),
  }),
})

const EmojiPicker = createParts(emojiPicker, { root: "div", emoji: "button" })

const pageOf = (props: {
  onPick?: (emoji: string) => void
  onOpenChange: (open: boolean, details: ChangeDetails<OpenReason>) => void
}) =>
  Html.component({ name: "Page", model: Schema.Null, message: Schema.Never }).make({
    init: () => null,
    update: ($) => $.model,
    view: (h) =>
      EmojiPicker(h, {
        props,
        view: (picker) =>
          Popover(h, {
            props: {
              open: picker.stateOf("root").open,
              onOpenChange: (open, details) =>
                picker.api.setOpen(open, {
                  reason: details.reason,
                  ...(details.event && { event: details.event }),
                  source: details.source,
                }),
            },
            view: (popover) =>
              h.div.children(
                popover.trigger(h.button).children("React"),
                popover.present("content")
                  ? popover
                      .content(h.div)
                      .children(picker.emoji(h.button, { value: "\u{1F389}" }).children("\u{1F389}"))
                  : null
              ),
          }),
      }) as never,
  })

const settled = () => new Promise<void>((resolve) => setTimeout(resolve, 30))

test("the picker owns open: the trigger opens it, and picking closes it with the picker's reason", async () => {
  const picked: string[] = []
  const reasons: string[] = []
  const { container, unmount } = await mountProduction(
    pageOf({
      onPick: (emoji) => picked.push(emoji),
      onOpenChange: (_open, { reason }) => reasons.push(reason),
    }),
    {}
  )
  const trigger = container.querySelector("button")!
  trigger.click()
  await settled()
  expect(trigger.getAttribute("aria-expanded")).toBe("true")

  const emoji = document.querySelector<HTMLElement>(
    '[data-slot="emoji-picker-emoji"]'
  )!
  emoji.click()
  await settled()
  expect(picked).toEqual(["\u{1F389}"])
  expect(reasons).toEqual(["trigger-press", "item-press"])
  expect(trigger.getAttribute("aria-expanded")).toBe("false")
  await unmount()
})

test("a picker that refuses to open keeps the popover closed", async () => {
  const { container, unmount } = await mountProduction(
    pageOf({ onOpenChange: (_open, details) => details.cancel() }),
    {}
  )
  const trigger = container.querySelector("button")!
  trigger.click()
  await settled()
  expect(trigger.getAttribute("aria-expanded")).toBe("false")
  await unmount()
})
