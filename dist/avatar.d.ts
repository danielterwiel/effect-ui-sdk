declare const Avatar: import("./create-parts.js").PartsComponentWith<import("@ui-sdk/core/avatar").AvatarPrimitive, {
    readonly root: "span";
    readonly image: "img";
    readonly fallback: "span";
}, {}>;
export type { AvatarFallbackProps, AvatarLoadingStatus, AvatarLoadingStatusChangeReason, AvatarOptions, AvatarPrimitive, AvatarState, } from "@ui-sdk/core/avatar";
export { Avatar };
