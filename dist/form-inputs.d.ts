import type { View } from "effect/ui";
declare function formInputs<Textarea extends View.PartTarget<string>, Input extends View.PartTarget<string>>(h: {
    readonly textarea: Textarea & Typed<Textarea>;
    readonly input: {
        key(key: string): Input & Typed<Input>;
    };
}, parts: {
    readonly state: {
        readonly multiple: boolean;
    };
    readonly api: object;
    formInput(element: NoInfer<Textarea>): ReturnType<NoInfer<Textarea>["attr"]>;
    valueInput(element: NoInfer<Input>, props: {
        readonly id: string;
        readonly value: string;
    }): ReturnType<NoInfer<Input>["attr"]>;
}): Array<ReturnType<Textarea["attr"]> | ReturnType<Input["attr"]>>;
declare function formInputs<Textarea, Input, FormInput, ValueInput>(h: {
    readonly textarea: Textarea;
    readonly input: {
        key(key: string): Input;
    };
}, parts: {
    readonly state: {
        readonly multiple: boolean;
    };
    readonly api: object;
    formInput(element: Textarea): FormInput;
    valueInput(element: Input, props: {
        readonly id: string;
        readonly value: string;
    }): ValueInput;
}): Array<FormInput | ValueInput>;
type Typed<Element extends View.PartTarget<string>> = 0 extends 1 & ReturnType<Element["attr"]> ? never : unknown;
export { formInputs };
