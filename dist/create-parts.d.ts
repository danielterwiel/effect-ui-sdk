import type { Feature, ListData, OptionsOf, Primitive, PrimitiveInstance, PropsOf, SlotName, StateOf, TypesOf } from "@ui-sdk/core";
import { type PrimitiveGeneric } from "@ui-sdk/core/renderer";
import type { AsyncResult } from "effect/reactivity";
import { Component, View } from "effect/ui";
import { type OwnPartsRule } from "./own-parts.js";
declare const pascal: (name: string) => string;
declare const controlAttrs: (props: Record<string, unknown>) => {
    disabled: string | undefined;
    readonly: string | undefined;
    required: string | undefined;
};
type Pascal<Name extends string> = Name extends `${infer Head}-${infer Tail}` ? `${Capitalize<Head>}${Pascal<Tail>}` : Capitalize<Name>;
type Camel<Name extends string> = Uncapitalize<Pascal<Name>>;
type CallbackKeys<Options> = {
    [Key in keyof Options & (`on${string}` | "action")]-?: NonNullable<Options[Key]> extends (...args: never[]) => unknown ? Key : never;
}[keyof Options & (`on${string}` | "action")];
type CallbackArgs<Options, Key extends keyof Options> = Parameters<Extract<NonNullable<Options[Key]>, (...args: never[]) => unknown>>;
type PartsEvents<Options> = {
    [Key in CallbackKeys<Options>]: {
        readonly _tag: Key extends `on${infer Name}` ? Name : "Action";
        readonly args: Readonly<CallbackArgs<Options, Key>>;
    };
}[CallbackKeys<Options>];
type SlotEvents<P extends Primitive> = {
    [S in SlotName<P>]: PartsEvents<PropsOf<P, S>> extends infer Event ? Event extends {
        readonly _tag: infer Name extends string;
    } ? Omit<Event, "_tag"> & {
        readonly _tag: `${Pascal<S & string>}${Name}`;
    } & ("value" extends keyof PropsOf<P, S> ? {
        readonly value?: PropsOf<P, S>["value"];
    } : {}) : never : never;
}[SlotName<P>];
type PartArgs<Props> = {} extends Props ? [props?: Props] : [props: Props];
type Parts<P extends Primitive, Tags extends {
    [S in SlotName<P>]?: string;
}> = {
    readonly instance: ReturnType<P>;
    readonly api: TypesOf<P>["api"];
    readonly state: TypesOf<P>["state"];
    present: <S extends SlotName<P>>(slot: S, props?: PropsOf<P, S>) => boolean;
    stateOf: <S extends SlotName<P>>(slot: S, props?: PropsOf<P, S>) => StateOf<P, S>;
    lazy: <H, A extends ReadonlyArray<unknown>, Msg>(h: H, fn: (h: H, parts: Parts<P, Tags>, ...args: A) => View.Content<Msg, never>, ...args: A) => View.Node<Msg, never>;
} & {
    readonly [S in keyof Tags & SlotName<P> as Camel<S & string>]: View.Part<string, PartArgs<PropsOf<P, S>>>;
};
type PartsOf<C> = C extends PartsComponent<infer P, infer Tags> ? Parts<P, Tags> : never;
type PartsComponent<P extends Primitive, Tags extends {
    [S in SlotName<P>]?: string;
}> = ([GenericOf<P>] extends [never] ? unknown : [Extract<GenericOf<P>["options"], {
    multiple: true;
}>] extends [never] ? GenericCall<P, Tags, unknown, false> : ListedCalls<P, Tags> & GenericCall<P, Tags, {
    multiple?: false;
}, false> & GenericCall<P, Tags, {
    multiple: true;
}, false>) & Component.Headless<OptionsOf<P>, PartsEvents<OptionsOf<P>> | SlotEvents<P>, Parts<P, Tags>, never, never, never>;
type GenericOf<P> = P extends {
    generic?: infer G extends PrimitiveGeneric;
} ? G : never;
type Applied<G, T, U> = G & {
    T: T;
    U: U;
};
type DefaultOf<G extends PrimitiveGeneric, K extends "T" | "U"> = G extends {
    defaults: Record<K, infer D>;
} ? D & G[K] : G[K];
type GenericOptions<P extends Primitive, A, B, Shape> = WithoutInference<ShapeOf<Applied<GenericOf<P>, A, B>["options"], Shape>, ListKeys<ShapeOf<Applied<GenericOf<P>, unknown, unknown>["options"], Shape>>> & Omit<OptionsOf<P>, keyof Applied<GenericOf<P>, DefaultOf<GenericOf<P>, "T">, DefaultOf<GenericOf<P>, "U">>["options"]>;
type ShapeOf<Options, Shape> = unknown extends Shape ? Options : Extract<Options, Shape>;
type WithoutInference<O, ListKey> = O extends unknown ? {
    [Key in keyof O as Key extends "defaultValue" ? never : Key]: Key extends ListKey ? ListOf<O[Key]> : O[Key];
} & {
    defaultValue?: NoInfer<O[keyof O & "defaultValue"]>;
} : never;
type ListKeys<Unknown> = Unknown extends unknown ? {
    [Key in keyof Unknown]-?: IsList<Exclude<Unknown[Key], undefined>> extends true ? Key : never;
}[keyof Unknown] : never;
type IsList<Value> = [Value] extends [ListData<unknown>] ? [ListData<unknown>] extends [Value] ? 0 extends 1 & (Value & ReadonlyArray<unknown>)[number] ? false : true : false : false;
type ListOf<List> = ReadonlyArray<(NonNullable<List> & ReadonlyArray<unknown>)[number]>;
type ListedCalls<P extends Primitive, Tags extends {
    [S in SlotName<P>]?: string;
}> = "items" extends ListKeys<Applied<GenericOf<P>, unknown, unknown>["options"]> ? GenericCall<P, Tags, {
    multiple?: false;
}, true> & GenericCall<P, Tags, {
    multiple: true;
}, true> : unknown;
type GenericCall<P extends Primitive, Tags extends {
    [S in SlotName<P>]?: string;
}, Shape, Listed extends boolean> = <A extends GenericOf<P>["T"] = DefaultOf<GenericOf<P>, "T">, B extends GenericOf<P>["U"] = DefaultOf<GenericOf<P>, "U">, Msg = never, RV = never, RF = never>(h: View.HelperBase<Msg, unknown>, options: View.Child.Options<{}, PartsEvents<Listed extends true ? GenericOptions<P, NoInfer<A>, NoInfer<B>, Shape> : OptionsOf<P>> | SlotEvents<P>, NoInfer<Msg>> & {
    readonly props: GenericOptions<P, A, B, Shape> & (Listed extends true ? {
        readonly items: ReadonlyArray<unknown>;
    } : unknown);
    readonly fallback?: ((result: AsyncResult.Failure<never, unknown>) => View.Content<NoInfer<Msg>, RF>) | undefined;
    readonly view: (parts: Parts<P, Tags>) => View.Content<NoInfer<Msg>, RV>;
    readonly slots?: never;
}) => View.Child<Msg, RV | NoInfer<RF>>;
type FeatureSlot<F> = F extends Feature<any, infer Slots> ? string extends keyof Slots ? never : keyof Slots & string : never;
type PartsComponentWith<P extends Primitive, Tags extends {
    [S in SlotName<P>]?: string;
}, Optional extends {
    [S in SlotName<P>]?: string;
}> = PartsComponent<P, Tags> & {
    with: <const F extends ReadonlyArray<Feature<TypesOf<P>["api"]>>>(...features: F) => PartsComponentWith<P, Tags & Pick<Optional, FeatureSlot<F[number]> & keyof Optional>, Optional>;
};
type WithOptions<P extends Primitive, Extra extends object> = ((options: any) => Omit<ReturnType<P>, "types"> & {
    types: Omit<TypesOf<P>, "options"> & {
        options: TypesOf<P>["options"] & Extra;
    };
}) & {
    [K in keyof P]: P[K];
};
type PartsOptions = {
    readonly name?: string;
    readonly features?: ReadonlyArray<Feature>;
    readonly optional?: {
        readonly [slot: string]: string;
    };
    readonly given?: ReadonlyArray<string>;
    readonly textValue?: ReadonlyArray<string>;
    readonly settlesText?: ReadonlyArray<string>;
    readonly numbered?: ReadonlyArray<string>;
    readonly madeValue?: ReadonlyArray<string>;
    readonly ownKey?: ReadonlyArray<string>;
    readonly claimsInPageOrder?: boolean;
    readonly itemLabels?: {
        readonly item: string;
        readonly besides: ReadonlyArray<string>;
    };
    readonly native?: {
        readonly [slot: string]: (props: Record<string, unknown>, options: Record<string, unknown>, tag: string) => Record<string, string | undefined>;
    };
    readonly keyBy?: {
        readonly [slot: string]: string | ((props: Record<string, unknown>, instance: PrimitiveInstance) => string | undefined);
    };
    readonly yieldTo?: {
        readonly [slot: string]: ReadonlyArray<string>;
    };
    readonly startsWithValue?: ReadonlyArray<string>;
    readonly ownsControl?: string;
    readonly joinsField?: ReadonlyArray<string>;
    readonly ownParts?: {
        readonly [slot: string]: OwnPartsRule;
    };
    readonly serverContent?: {
        readonly [slot: string]: (instance: PrimitiveInstance) => View.Content<never>;
    };
};
declare function createParts<P extends Primitive, const Tags extends {
    [S in SlotName<P>]?: string;
}, const Optional extends {
    [S in SlotName<P>]?: string;
} = {}>(primitive: P, tags: Tags, options?: PartsOptions & {
    readonly optional?: Optional;
}): PartsComponentWith<P, Tags, Optional>;
type ConnectedParts<P extends Primitive, Tags extends {
    [S in SlotName<P>]?: Readonly<Record<string, string>>;
}> = {
    readonly instance: ReturnType<P> | undefined;
    stateOf: <S extends SlotName<P>>(slot: S, props?: PropsOf<P, S>) => StateOf<P, S> | undefined;
} & {
    readonly [S in keyof Tags & SlotName<P> as Camel<S & string>]: View.Part<string, PartArgs<PropsOf<P, S>>>;
};
type ConnectedComponent<P extends Primitive, Tags extends {
    [S in SlotName<P>]?: Readonly<Record<string, string>>;
}> = Component.Headless<{
    readonly controller: object;
}, never, ConnectedParts<P, Tags>, never, never, never>;
declare function createConnected<P extends Primitive, const Tags extends {
    [S in SlotName<P>]?: Readonly<Record<string, string>>;
}>(primitive: P, tags: Tags, features?: {
    readonly [S in keyof Tags & string]?: Feature<TypesOf<P>["api"]>;
}): ConnectedComponent<P, Tags>;
declare function contents<Div extends {
    style(style: {
        readonly display: string;
    }): Div;
}>(h: {
    readonly div: {
        attrs(attributes: Readonly<Record<string, string | undefined>>): Div;
    };
}): Div;
export { type ConnectedComponent, type ConnectedParts, contents, controlAttrs, createConnected, createParts, type Parts, type PartsOf, type PartsComponent, type PartsComponentWith, type PartsEvents, type PartsOptions, type WithOptions, pascal, };
