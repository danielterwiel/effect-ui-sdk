import { Component, Mount } from "effect/ui"
import { field, fieldGroup, fieldSet } from "@ui-sdk/core/field"
import {
  checkFieldOutside,
  fieldControlId as controlIdOf,
  fieldOutsideAttrs,
  type FieldOutsideSlot,
} from "@ui-sdk/core/renderer"
import { Effect, Schema } from "effect"
import { createParts } from "./create-parts.ts"

const formTags = new Set(["input", "select", "textarea"])

const Field = /* @__PURE__ */ createParts(
  field,
  {
    root: "div",
    label: "label",
    description: "p",
    error: "div",
    control: "input",
  },
  {
    ownsControl: "control",
    yieldTo: { control: ["data-slot"] },
    madeValue: ["description", "error"],
    native: {
      control: (_props, options, tag) => ({
        name: formTags.has(tag)
          ? (options.name as string | undefined)
          : undefined,
      }),
    },
  }
)

const FieldGroup = /* @__PURE__ */ createParts(
  fieldGroup,
  {
    group: "div",
  },
  { name: "FieldGroup" }
)

const FieldSet = /* @__PURE__ */ createParts(
  fieldSet,
  {
    set: "div",
    legend: "legend",
    description: "p",
  },
  {
    name: "FieldSet",
    native: {
      set: (_props, options) => ({
        disabled: options.disabled ? "" : undefined,
      }),
    },
  }
)

const CheckFieldOutside = Mount.make(
  "UiSdk.CheckFieldOutside",
  {
    args: {
      slot: Schema.Literals(["label", "description", "error", "control"]),
    },
  },
  (node: Element, { slot }) =>
    Effect.sync(() => checkFieldOutside(node, slot)).pipe(
      Effect.as(Component.noop)
    )
)

type OutsideElement = {
  attrs(attributes: Readonly<Record<string, string>>): OutsideElement
  onMount(mount: ReturnType<typeof CheckFieldOutside>): OutsideElement
}

function fieldOutside<E>(element: E, slot: FieldOutsideSlot) {
  return (element as OutsideElement & E)
    .attrs(fieldOutsideAttrs(slot))
    .onMount(CheckFieldOutside({ slot })) as E
}

function fieldControlId(field: { readonly api: { readonly id: string } }) {
  return controlIdOf(field.api.id)
}

export type {
  FieldApi,
  FieldDescriptionState,
  FieldErrorProps,
  FieldErrorState,
  FieldGroupPrimitive,
  FieldOptions,
  FieldPrimitive,
  FieldSetOptions,
  FieldSetPrimitive,
  FieldSetState,
  FieldState,
  ValidityKey,
} from "@ui-sdk/core/field"

export { Field, fieldControlId, FieldGroup, FieldSet, fieldOutside }
