import { i as createParts, n as controlAttrs } from "./chunks/create-parts-BFV0EZd8.js";
import { createInputController, input, inputGroup } from "@ui-sdk/core/input";
// src/input.ts
var Input = /* @__PURE__ */ createParts(input, { root: "input" }, {
	native: { root: controlAttrs },
	textValue: ["root"]
});
var InputGroup = /* @__PURE__ */ createParts(inputGroup, {
	group: "div",
	clear: "button"
}, { name: "InputGroup" });
export { Input, InputGroup, createInputController };
