import { toastRegion } from "@ui-sdk/core/toast";
import { type Parts } from "./create-parts.js";
type ToastContent = string;
declare const tags: {
    readonly region: "section";
    readonly list: "div";
    readonly root: "div";
    readonly title: "h2";
    readonly description: "p";
    readonly action: "button";
    readonly close: "button";
};
type ToastRegionParts = Parts<typeof toastRegion, typeof tags>;
declare const ToastRegion: import("./create-parts.js").PartsComponentWith<import("@ui-sdk/core/toast").ToastRegionPrimitive, {
    readonly region: "section";
    readonly list: "div";
    readonly root: "div";
    readonly title: "h2";
    readonly description: "p";
    readonly action: "button";
    readonly close: "button";
}, {}>;
export type { Toast, ToastAction, ToastActionDetails, ToastActionProps, ToastButtonState, ToastCancel, ToastCloseProps, ToastDismissDetails, ToastDismissReason, Toaster, ToastItem, ToastOptions, ToastPauseReason, ToastRegionOptions, ToastRegionPrimitive, ToastRegionState, ToastState, ToastType, } from "@ui-sdk/core/toast";
export { createToaster, toast } from "@ui-sdk/core/toast";
export { type ToastContent, ToastRegion, type ToastRegionParts };
