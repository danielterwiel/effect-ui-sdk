import { toastRegion } from "@ui-sdk/core/toast"
import { createParts, type Parts } from "./create-parts.ts"

type ToastContent = string

const tags = {
  region: "section",
  list: "div",
  root: "div",
  title: "h2",
  description: "p",
  action: "button",
  close: "button",
} as const

type ToastRegionParts = Parts<typeof toastRegion, typeof tags>

const ToastRegion = /* @__PURE__ */ createParts(toastRegion, tags, {
  name: "ToastRegion",
})

export type {
  Toast,
  ToastAction,
  ToastActionDetails,
  ToastActionProps,
  ToastButtonState,
  ToastCancel,
  ToastCloseProps,
  ToastDismissDetails,
  ToastDismissReason,
  Toaster,
  ToastItem,
  ToastOptions,
  ToastPauseReason,
  ToastRegionOptions,
  ToastRegionPrimitive,
  ToastRegionState,
  ToastState,
  ToastType,
} from "@ui-sdk/core/toast"

export { createToaster, toast } from "@ui-sdk/core/toast"

export { type ToastContent, ToastRegion, type ToastRegionParts }
