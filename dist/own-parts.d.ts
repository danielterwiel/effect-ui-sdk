import { View } from "effect/ui";
type OwnPart = {
    readonly slot: string;
    readonly tag?: "input" | "textarea" | "button";
    readonly props?: Readonly<Record<string, unknown>>;
    readonly takes?: ReadonlyArray<string>;
    readonly unless?: Pick<OwnPart, "slot" | "props">;
};
type OwnPartsRule = {
    readonly at: "after" | "inside" | "end";
    readonly parts: (props: Readonly<Record<string, unknown>>, component: {
        readonly options: Readonly<Record<string, unknown>>;
        readonly state: unknown;
        readonly api: unknown;
    }) => ReadonlyArray<OwnPart>;
};
declare const wholeView = "*";
type Builder = View.ElementBuilder<any, any, any, any>;
type Node = View.Node<any, any>;
type Helpers = Readonly<Record<"input" | "textarea" | "button" | "span", Builder & {
    attrs(attributes: Readonly<Record<string, string>>): Builder;
}>>;
type Drawn = {
    readonly mount: unknown;
    readonly rule: OwnPartsRule;
    readonly claim: (view: object, claimed: Set<string>) => ReadonlyArray<OwnPart>;
    readonly draw: (part: OwnPart, element: Builder) => Node;
};
declare const after: (slot: string, takes?: ReadonlyArray<string>) => OwnPartsRule;
declare const inside: (slot: string) => OwnPartsRule;
declare const formParts: OwnPartsRule;
declare const pickerParts: Readonly<Record<string, OwnPartsRule>>;
declare function addOwnParts(view: object, drawn: ReadonlyArray<Drawn>, h: Helpers, content: View.Content<any, any>): Node;
export { addOwnParts, after, type Drawn, formParts, type Helpers, inside, type OwnPart, type OwnPartsRule, pickerParts, wholeView, };
