declare const FileInput: import("./create-parts.js").PartsComponentWith<import("@ui-sdk/core/file-input").FileInputPrimitive, {
    readonly root: "div";
    readonly input: "input";
    readonly trigger: "button";
    readonly dropzone: "div";
    readonly list: "div";
    readonly item: "div";
    readonly "item-remove": "button";
}, {}>;
declare const ConnectedFileInput: import("./create-parts.js").ConnectedComponent<import("@ui-sdk/core/file-input").FileInputPrimitive, {
    readonly trigger: {
        readonly type: "button";
    };
}>;
export { createFileInputController, formatFileSize, relativePath, } from "@ui-sdk/core/file-input";
export type { FileInputApi, FileInputChange, FileInputChangeOptions, FileInputController, FileInputDropzoneProps, FileInputDropzoneState, FileInputDropzoneTarget, FileInputItemProps, FileInputItemRemoveState, FileInputItemState, FileInputOptions, FileInputPasteTarget, FileInputPrimitive, FileInputState, FileInputTriggerProps, FileInputValueChangeDetails, FileInputValueChangeReason, FileLike, FileRejection, FileRejectionReason, FileRules, } from "@ui-sdk/core/file-input";
export { ConnectedFileInput, FileInput };
