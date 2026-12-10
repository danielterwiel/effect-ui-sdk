import { i as createParts } from "./chunks/create-parts-BmukR0r6.js";
import { checkFieldOutside, fieldControlId as fieldControlId$1, fieldOutsideAttrs } from "@ui-sdk/core/renderer";
import { Component, Mount } from "effect/ui";
import { Effect, Schema } from "effect";
import { field, fieldGroup, fieldSet } from "@ui-sdk/core/field";
// src/field.ts
var formTags = /* @__PURE__ */ new Set([
	"input",
	"select",
	"textarea"
]);
var Field = /* @__PURE__ */ createParts(field, {
	root: "div",
	label: "label",
	description: "p",
	error: "div",
	control: "input"
}, {
	ownsControl: "control",
	yieldTo: { control: ["data-slot"] },
	madeValue: ["description", "error"],
	native: { control: (_props, options, tag) => ({ name: formTags.has(tag) ? options.name : void 0 }) }
});
var FieldGroup = /* @__PURE__ */ createParts(fieldGroup, { group: "div" }, { name: "FieldGroup" });
var FieldSet = /* @__PURE__ */ createParts(fieldSet, {
	set: "div",
	legend: "legend",
	description: "p"
}, {
	name: "FieldSet",
	native: { set: (_props, options) => ({ disabled: options.disabled ? "" : void 0 }) }
});
var CheckFieldOutside = Mount.make("UiSdk.CheckFieldOutside", { args: { slot: Schema.Literals([
	"label",
	"description",
	"error",
	"control"
]) } }, (node, { slot }) => Effect.sync(() => checkFieldOutside(node, slot)).pipe(Effect.as(Component.noop)));
function fieldOutside(element, slot) {
	return element.attrs(fieldOutsideAttrs(slot)).onMount(CheckFieldOutside({ slot }));
}
function fieldControlId(field) {
	return fieldControlId$1(field.api.id);
}
export { Field, FieldGroup, FieldSet, fieldControlId, fieldOutside };
