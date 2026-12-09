import { i as createParts, n as controlAttrs } from "./chunks/create-parts-DozKoIfs.js";
import { createInputController, textarea } from "@ui-sdk/core/input";
// src/textarea.ts
var Textarea = /* @__PURE__ */ createParts(textarea, { root: "textarea" }, {
	given: ["onSubmit"],
	native: { root: controlAttrs },
	textValue: ["root"]
});
export { Textarea, createInputController };
