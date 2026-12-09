import { Mount, Subscription, UiSchema, type View } from "effect/ui"
import { Html } from "effect/ui/html"
import type { ConfirmEntry, ConfirmOptions } from "@ui-sdk/core/alert-dialog"
import {
  overlays as sharedOverlays,
  type OverlayEntry,
  type Overlays,
} from "@ui-sdk/core/overlays"
import { toasterInternals } from "@ui-sdk/core/renderer"
import type { Toaster, ToastItem } from "@ui-sdk/core/toast"
import { Effect, Schema, Stream } from "effect"
import { AlertDialog } from "./alert-dialog.ts"
import { contents } from "./primitive.ts"
import { type ToastContent, ToastRegion, type ToastRegionParts } from "./toast.ts"

type OverlayHostToastProps = {
  side?: "top" | "bottom"
  align?: "start" | "center" | "end"
  maxVisible?: number
  expanded?: boolean
  shortcut?: string | null
  [attribute: string]: unknown
}

type OverlayHostToast = {
  readonly toast: ToastItem<ToastContent>["toast"]
  readonly item: ToastItem<ToastContent>
}

type OverlayHostRenderToast = (
  h: Html.H<never>,
  region: ToastRegionParts,
  toast: OverlayHostToast
) => View.Content<never>

type OverlayHostProps = {
  readonly overlays?: Overlays
  readonly toast?: OverlayHostToastProps
  readonly renderToast?: OverlayHostRenderToast
}

const regionOptions = new Set([
  "side",
  "align",
  "maxVisible",
  "expanded",
  "shortcut",
  "pendingAnnouncement",
  "debug",
])

const HostProps = Schema.declare(
  (value): value is OverlayHostProps =>
    typeof value === "object" && value !== null,
  { identifier: "UiSdk.OverlayHostProps" }
)

const HostMessage = UiSchema.TaggedEnum({
  Changed: {},
})
type HostMessage = typeof HostMessage.Type

const opened = new WeakSet<ConfirmEntry>()

const answerNo = (question: ConfirmEntry) => {
  if (!opened.has(question)) {
    opened.add(question)
    question.done()
  }
}

const OpenWhenAttached = Mount.makeStream(
  "UiSdk.OpenWhenAttached",
  { args: { entry: Schema.Any } },
  (_node, { entry }) => {
    const question = entry as ConfirmEntry
    return Stream.fromEffect(
      Effect.sync(() => {
        let frame = 0
        const attempt = () => {
          if (opened.has(question)) {
            return
          }
          if (question.controller && isAttached(question.controller)) {
            opened.add(question)
            question.open()
          } else if (frame++ < 60) {
            requestAnimationFrame(attempt)
          }
        }
        queueMicrotask(attempt)
      })
    ).pipe(
      Stream.concat(Stream.never),
      Stream.ensuring(Effect.sync(() => answerNo(question))),
      Stream.drain
    )
  }
)

const attached = Symbol.for("ui-sdk.controller.attached")
const isAttached = (controller: unknown) =>
  !!(controller as { [attached]?: boolean })[attached]

const dataToast: OverlayHostRenderToast = (h, region, { toast }) => {
  const part = { id: toast.id }
  return region.root(h.li.key(toast.id), part).children(
    h.div.children(
      toast.title != null
        ? region.title(h.div, part).children(String(toast.title))
        : null,
      toast.description != null
        ? region.description(h.div, part).children(String(toast.description))
        : null
    ),
    toast.action
      ? region
          .action(h.button, { id: `${toast.id}-action`, toast: toast.id })
          .attr("type", "button")
          .children(String(toast.action.label))
      : null,
    toast.cancel
      ? region
          .close(h.button, {
            id: `${toast.id}-close`,
            toast: toast.id,
            ...(toast.cancel.onCancel ? { action: toast.cancel.onCancel } : {}),
          })
          .attr("type", "button")
          .children(String(toast.cancel.label))
      : null
  )
}

function splitToastProps(props: OverlayHostToastProps | undefined) {
  const options: Record<string, unknown> = {}
  const attributes: Record<string, string> = {}
  for (const [key, value] of Object.entries(props ?? {})) {
    if (key === "max") {
      options.maxVisible = value
    } else if (regionOptions.has(key)) {
      options[key] = value
    } else if (typeof value === "string" || typeof value === "number") {
      attributes[key] = String(value)
    }
  }
  return { options, attributes }
}

const OverlayHost = Html.component({
  name: "OverlayHost",
  props: HostProps,
  model: Schema.Number,
  message: HostMessage,
}).make({
  init: () => 0,
  update: ($) => $.model + 1,
  subscriptions: ({ props }) => {
    const registry = props.overlays ?? sharedOverlays
    return [
      Subscription.direct<Overlays, HostMessage>(
        "ui-sdk-overlays",
        undefined,
        registry,
        (_context, { emit }) => {
          const changed = () => emit(HostMessage.Changed())
          const toasters = new Map<Toaster<unknown>, () => void>()
          const watch = () => {
            const live = new Set<Toaster<unknown>>()
            for (const entry of registry.entries()) {
              if (entry.type !== "toaster") {
                continue
              }
              const { toaster } = entry.data as { toaster: Toaster<unknown> }
              live.add(toaster)
              if (!toasters.has(toaster)) {
                let placed = toasterInternals(toaster).hasPlacedRegion()
                toasters.set(
                  toaster,
                  toaster.subscribe(() => {
                    const now = toasterInternals(toaster).hasPlacedRegion()
                    if (now !== placed) {
                      placed = now
                      changed()
                    }
                  })
                )
              }
            }
            for (const [toaster, stop] of toasters) {
              if (!live.has(toaster)) {
                stop()
                toasters.delete(toaster)
              }
            }
          }
          watch()
          const unsubscribe = registry.subscribe(() => {
            watch()
            changed()
          })
          const release = registry.attachHost()
          changed()
          return () => {
            release()
            unsubscribe()
            if (!registry.hasHost()) {
              for (const entry of registry.entries()) {
                if (entry.type === "confirm") {
                  answerNo(entry.data as ConfirmEntry)
                }
              }
            }
            toasters.forEach((stop) => stop())
            toasters.clear()
          }
        }
      ),
    ]
  },
  view: (h, changes) => {
    if (changes === 0) {
      return contents(h)
    }
    const registry = h.props.overlays ?? sharedOverlays
    const { options, attributes } = splitToastProps(h.props.toast)
    const render = h.props.renderToast ?? dataToast
    return contents(h).children(
      ...registry.entries().map((entry: OverlayEntry) => {
        if (entry.type === "toaster") {
          const { toaster } = entry.data as { toaster: Toaster<ToastContent> }
          if (toasterInternals(toaster).hasPlacedRegion()) {
            return null
          }
          return ToastRegion(h, {
            key: entry.id,
            props: { ...options, toaster, placed: false } as never,
            view: (region) =>
              region
                .region(h.section)
                .attrs(attributes)
                .children(
                  region.list(h.ol).children(
                    ...region.stateOf("region").toasts.map((item) =>
                      render(h as never, region, {
                        toast: item.toast as OverlayHostToast["toast"],
                        item: item as OverlayHostToast["item"],
                      })
                    )
                  )
                ),
          })
        }
        if (entry.type === "confirm") {
          const question = entry.data as ConfirmEntry
          const asked = (question.payload ?? {}) as Partial<ConfirmOptions>
          return AlertDialog(h, {
            key: entry.id,
            props: {
              controller: question.controller,
              onOpenChangeComplete: (open: boolean) => {
                if (!open) {
                  question.done()
                }
              },
            } as never,
            view: (dialog) =>
              contents(h)
                .onMount(OpenWhenAttached({ entry: question }))
                .children(
                  dialog.present("backdrop") ? dialog.backdrop(h.div) : null,
                  dialog.present("content")
                    ? dialog.content(h.div).children(
                        dialog.title(h.h2).children(asked.title ?? ""),
                        asked.description
                          ? dialog.description(h.p).children(asked.description)
                          : null,
                        h.div.children(
                          dialog
                            .close(h.button)
                            .attr("type", "button")
                            .children(asked.cancelLabel ?? "Cancel"),
                          dialog
                            .close(h.button, { value: "confirm" })
                            .attr("type", "button")
                            .children(asked.confirmLabel ?? "Continue")
                        )
                      )
                    : null
                ),
          })
        }
        return null
      })
    )
  },
})

export { createOverlays, overlays } from "@ui-sdk/core/overlays"
export type { OverlayEntry, Overlays } from "@ui-sdk/core/overlays"

export {
  OverlayHost,
  type OverlayHostProps,
  type OverlayHostRenderToast,
  type OverlayHostToast,
  type OverlayHostToastProps,
}
