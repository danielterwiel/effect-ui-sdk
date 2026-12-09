import { type FieldOutsideSlot } from "@ui-sdk/core/renderer";
declare const Field: import("./create-parts.js").PartsComponentWith<import("@ui-sdk/core/field").FieldPrimitive, {
    readonly root: "div";
    readonly label: "label";
    readonly description: "p";
    readonly error: "div";
    readonly control: "input";
}, {}>;
declare const FieldGroup: import("./create-parts.js").PartsComponentWith<import("@ui-sdk/core/field").FieldGroupPrimitive, {
    readonly group: "div";
}, {}>;
declare const FieldSet: import("./create-parts.js").PartsComponentWith<import("@ui-sdk/core/field").FieldSetPrimitive, {
    readonly set: "div";
    readonly legend: "legend";
    readonly description: "p";
}, {}>;
declare function fieldOutside<E>(element: E, slot: FieldOutsideSlot): E;
declare function fieldControlId(field: {
    readonly api: {
        readonly id: string;
    };
}): string;
export type { FieldApi, FieldDescriptionState, FieldErrorProps, FieldErrorState, FieldGroupPrimitive, FieldOptions, FieldPrimitive, FieldSetOptions, FieldSetPrimitive, FieldSetState, FieldState, ValidityKey, } from "@ui-sdk/core/field";
export { Field, fieldControlId, FieldGroup, FieldSet, fieldOutside };
