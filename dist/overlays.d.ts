import { type View } from "effect/ui";
import { Html } from "effect/ui/html";
import { type Overlays } from "@ui-sdk/core/overlays";
import type { ToastItem } from "@ui-sdk/core/toast";
import { type ToastContent, type ToastRegionParts } from "./toast.js";
type OverlayHostToastProps = {
    side?: "top" | "bottom";
    align?: "start" | "center" | "end";
    maxVisible?: number;
    expanded?: boolean;
    shortcut?: string | null;
    [attribute: string]: unknown;
};
type OverlayHostToast = {
    readonly toast: ToastItem<ToastContent>["toast"];
    readonly item: ToastItem<ToastContent>;
};
type OverlayHostRenderToast = (h: Html.H<never>, region: ToastRegionParts, toast: OverlayHostToast) => View.Content<never>;
type OverlayHostProps = {
    readonly overlays?: Overlays;
    readonly toast?: OverlayHostToastProps;
    readonly renderToast?: OverlayHostRenderToast;
};
declare const OverlayHost: import("effect/ui/Component").Component<"OverlayHost", OverlayHostProps, number, {
    readonly _tag: "Changed";
}, never, never, Html.Elements, {}, never>;
export { createOverlays, overlays } from "@ui-sdk/core/overlays";
export type { OverlayEntry, Overlays } from "@ui-sdk/core/overlays";
export { OverlayHost, type OverlayHostProps, type OverlayHostRenderToast, type OverlayHostToast, type OverlayHostToastProps, };
