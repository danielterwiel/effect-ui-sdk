declare const ImageCropper: import("./create-parts.js").PartsComponentWith<import("@ui-sdk/core/image-cropper").ImageCropperPrimitive, {
    readonly root: "div";
    readonly viewport: "div";
    readonly image: "img";
    readonly selection: "div";
    readonly grid: "div";
    readonly handle: "div";
    readonly zoom: "input";
    readonly rotate: "button";
    readonly flip: "button";
}, {}>;
export { createImageCropperController } from "@ui-sdk/core/image-cropper";
export type { ImageCrop, ImageCropperApi, ImageCropperChangeOptions, ImageCropperController, ImageCropperCropChangeDetails, ImageCropperCropChangeReason, ImageCropperCropCommitDetails, ImageCropperFlipDirection, ImageCropperFlipProps, ImageCropperHandlePosition, ImageCropperHandleProps, ImageCropperHandleState, ImageCropperMode, ImageCropperOptions, ImageCropperPrimitive, ImageCropperShape, ImageCropperState, ImageRotation, } from "@ui-sdk/core/image-cropper";
export { ImageCropper };
