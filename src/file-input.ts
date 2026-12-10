import { fileInput } from "@ui-sdk/core/file-input"
import { createConnected, createParts } from "./create-parts.ts"
import { after, inside } from "./own-parts.ts"

const FileInput = /* @__PURE__ */ createParts(fileInput, {
  root: "div",
  input: "input",
  trigger: "button",
  dropzone: "div",
  list: "div",
  item: "div",
  "item-remove": "button",
}, { joinsField: ["trigger"], ownParts: { root: inside("input"), trigger: after("input") } })

const ConnectedFileInput = /* @__PURE__ */ createConnected(fileInput, {
  trigger: { type: "button" },
})

export {
  createFileInputController,
  formatFileSize,
  relativePath,
} from "@ui-sdk/core/file-input"
export type {
  FileInputApi,
  FileInputChange,
  FileInputChangeOptions,
  FileInputController,
  FileInputDropzoneProps,
  FileInputDropzoneState,
  FileInputDropzoneTarget,
  FileInputItemProps,
  FileInputItemRemoveState,
  FileInputItemState,
  FileInputOptions,
  FileInputPasteTarget,
  FileInputPrimitive,
  FileInputState,
  FileInputTriggerProps,
  FileInputValueChangeDetails,
  FileInputValueChangeReason,
  FileLike,
  FileRejection,
  FileRejectionReason,
  FileRules,
} from "@ui-sdk/core/file-input"

export { ConnectedFileInput, FileInput }
