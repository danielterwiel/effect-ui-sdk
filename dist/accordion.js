import { i as createParts } from "./chunks/create-parts-BLTH3-Le.js";
import { accordion, createAccordionController } from "@ui-sdk/core/accordion";
// src/accordion.ts
var Accordion = /* @__PURE__ */ createParts(accordion, {
	root: "div",
	item: "div",
	header: "h3",
	trigger: "button",
	panel: "div"
});
export { Accordion, createAccordionController };
