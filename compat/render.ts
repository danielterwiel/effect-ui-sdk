import { schemaOf } from "@ui-sdk/core/renderer"
import { Effect, Schema } from "effect"
import { Component, Mount, Subscription, UiSchema, View } from "effect/ui"
import { Html } from "effect/ui/html"
import { contents } from "../src/create-parts.ts"
import { fieldControlId } from "../src/field.ts"
import { aliases, entries, givenOptions, glue, nestedRoots, type SlotType } from "./families.ts"
import { Fragment, Hooks, isTree, jsx, type Tree, withHooks } from "./react.ts"

type H = any
type Builder = any
type Scope = Readonly<Record<string, any>>
type Props = Record<string, any>

export interface Family {
  readonly name: string
  readonly component: any
  readonly connected: any
  readonly primitive: any
  readonly features: ReadonlyArray<{ readonly slots: Record<string, { readonly props?: object }> }>
  readonly tags: Readonly<Record<string, string>>
}

interface Root {
  readonly family: Family
  readonly nested: boolean
}

interface Part {
  readonly family: Family
  readonly slot: string
  readonly tag: string
}

export const roots = new WeakMap<object, Root>()
export const parts = new WeakMap<object, Part>()

const outside = (name: string) => () => {
  throw new Error(`${name} is drawn by compat/render.ts, not called.`)
}

export const rootOf = (name: string, family: Family) => {
  const marker = outside(name)
  roots.set(marker, { family, nested: nestedRoots.has(name) })
  return marker
}

const slotMarkers = new WeakMap<Family, Map<string, object>>()

const slotTypes =
  (family: Family): SlotType =>
  (slot) => {
    let markers = slotMarkers.get(family)
    if (!markers) slotMarkers.set(family, (markers = new Map()))
    let marker = markers.get(slot)
    if (!marker) {
      marker = outside(slot)
      if (slot === "sub") roots.set(marker, { family, nested: true })
      else if (slot === "sub-trigger") parts.set(marker, { family, slot: "trigger", tag: "div" })
      else parts.set(marker, { family, slot, tag: family.tags[slot] ?? "div" })
      markers.set(slot, marker)
    }
    return marker
  }

const kebab = (name: string) => name.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase()
const camel = (name: string) => name.replace(/-(\w)/g, (_, letter: string) => letter.toUpperCase())

export const partOf = (name: string, family: Family) => {
  const marker = outside(name)
  const slot = aliases[name]?.[1] ?? kebab(name.slice(family.name.length))
  if (nestedRoots.has(name)) roots.set(marker, { family, nested: true })
  else parts.set(marker, { family, slot, tag: aliases[name]?.[2] ?? family.tags[slot] ?? "div" })
  return marker
}

const given = Symbol("given")
const rootSlots = ["root", "group", "set"]
const inherited = ["value", "item", "group", "id", "shortcut"]

const eventNames: Readonly<Record<string, string>> = { doubleclick: "dblclick", focus: "focusin", blur: "focusout" }
const attributeNames: Readonly<Record<string, string>> = {
  className: "class",
  htmlFor: "for",
  tabIndex: "tabindex",
  readOnly: "readonly",
  autoFocus: "autofocus",
  contentEditable: "contenteditable",
  maxLength: "maxlength",
  minLength: "minlength",
  autoComplete: "autocomplete"
}

const Reference = Mount.make("Ref", { args: { ref: Schema.Any } }, (node: unknown, { ref }) =>
  Effect.acquireRelease(
    Effect.sync(() => {
      if (typeof ref === "function") return ref(node)
      ref.current = node
      return undefined
    }),
    (clean) =>
      Effect.sync(() => {
        if (typeof clean === "function") clean()
        else if (typeof ref === "function") ref(null)
        else ref.current = null
      })
  ).pipe(Effect.as(Component.noop))
)

const Listen = Mount.make(
  "Listen",
  { args: { type: Schema.String, heard: Schema.Any } },
  (node: unknown, { type, heard }) =>
    Effect.acquireRelease(
      Effect.sync(() => (node as HTMLElement).addEventListener(type, heard)),
      () => Effect.sync(() => (node as HTMLElement).removeEventListener(type, heard))
    ).pipe(Effect.as(Component.noop))
)

const unitless = new Set(["opacity", "zIndex", "flex", "flexGrow", "flexShrink", "fontWeight", "lineHeight", "order", "scale"])

const cssText = (style: Readonly<Record<string, unknown>>) =>
  Object.entries(style)
    .filter(([, value]) => value !== undefined && value !== null)
    .map(([name, value]) => `${name.startsWith("--") ? name : kebab(name)}:${typeof value === "number" && value !== 0 && !unitless.has(name) ? `${value}px` : value}`)
    .join(";")

const decorated = (builder: Builder, tag: string, props: Props): Builder => {
  let made = builder
  const attrs: Record<string, string> = {}
  for (const [name, value] of Object.entries(props)) {
    if (["children", "key", "ref", "render", "dangerouslySetInnerHTML", "suppressHydrationWarning"].includes(name)) continue
    if (value === undefined || value === null) continue
    if (/^on[A-Z]/.test(name)) {
      const type = name.slice(2).toLowerCase()
      const event = type === "change" && ["input", "textarea"].includes(tag) ? "input" : (eventNames[type] ?? type)
      const heard = (given: Event) => {
        const at = globalThis.event ?? given
        value(Object.assign(at, { nativeEvent: at }))
        return undefined
      }
      made = type === "submit" ? made.onMount(Listen({ type, heard })) : made.on(event, heard)
      continue
    }
    if (name === "style") {
      attrs.style = cssText(value)
      continue
    }
    if (name === "value" && ["input", "textarea", "select"].includes(tag)) {
      made = made.prop("value", String(value))
      continue
    }
    if (name === "defaultValue" && tag === "textarea") {
      made = made.prop(typeof document === "undefined" ? "value" : "defaultValue", String(value))
      continue
    }
    const attribute = name === "defaultValue" ? "value" : (attributeNames[name] ?? name)
    if (typeof value === "boolean") {
      if (/^(aria-|data-|contenteditable)/.test(attribute)) attrs[attribute] = String(value)
      else if (value) attrs[attribute] = ""
      continue
    }
    attrs[attribute] = String(value)
  }
  made = made.attrs(attrs)
  return props.ref ? made.onMount(Reference({ ref: props.ref })) : made
}

const merged = (own: Props, outer: Props): Props => {
  const out: Props = { ...own }
  for (const [name, value] of Object.entries(outer)) {
    if (value === undefined) continue
    const before = own[name]
    out[name] =
      name === "className" && before
        ? `${before} ${value}`
        : /^on[A-Z]/.test(name) && typeof before === "function"
          ? (...args: Array<unknown>) => {
              value(...args)
              before(...args)
            }
          : value
  }
  return out
}

type Decorate = (builder: Builder) => Builder
interface Dressed {
  readonly props: Props
  readonly decorate: Decorate
}

const plain: Decorate = (builder) => builder

const extra = Symbol("extra")

const element = (h: H, tag: string, props: Props, scope: Scope, key: string | undefined, decorate: Decorate): any => {
  const dressed = scope[given as never] as Dressed | undefined
  const own = props[given as never] && dressed ? dressed : undefined
  const all = own ? merged(own.props, props) : props
  const made = decorated(own ? own.decorate(decorate(h[tag])) : decorate(h[tag]), tag, all)
  const keyed = key === undefined ? made : made.key(key)
  const children = [...nodes(h, all.children, scope, key ?? ""), ...((all[extra as never] as ReadonlyArray<any> | undefined) ?? [])]
  return children.length === 0 ? View.toNode(keyed) : View.toNode(keyed.children(...children))
}

const dress = (h: H, tag: string, props: Props, scope: Scope, key: string | undefined, decorate: Decorate, state: () => unknown): any => {
  const { render, ...rest } = props
  const settled: Props = {
    ...rest,
    ...(typeof rest.className === "function" ? { className: rest.className(state()) } : {}),
    ...(typeof rest.style === "function" ? { style: rest.style(state()) } : {}),
    ...(typeof rest.children === "function" ? { children: rest.children(state()) } : {})
  }
  if (render === undefined) return element(h, tag, settled, scope, key, decorate)
  if (typeof render === "function") {
    const tree = render({ [given]: true, children: settled.children }, state())
    return one(h, nodes(h, tree, { ...scope, [given]: { props: settled, decorate } }, key ?? ""))
  }
  const inner = render as Tree
  const all = merged(inner.props, settled)
  if (typeof inner.type === "string") return element(h, inner.type, all, scope, key, decorate)
  const part = parts.get(inner.type)
  if (part) return one(h, drawPart(h, part, all, scope, key, decorate))
  return dress(h, tag, { render: inner.type(all) }, scope, key, decorate, state)
}

const optionsOf = (family: Family): ReadonlySet<string> => new Set(Object.keys(schemaOf(family.primitive).options))

const propsOf = (family: Family, slot: string): ReadonlySet<string> =>
  new Set([
    "controller",
    ...Object.keys((schemaOf(family.primitive).slots as Record<string, object>)[slot] ?? {}),
    ...family.features.flatMap((feature) => Object.keys(feature.slots[slot]?.props ?? {}))
  ])

const split = (props: Props, names: ReadonlySet<string>): readonly [Props, Props] => {
  const inside: Props = {}
  const rest: Props = {}
  for (const [name, value] of Object.entries(props)) {
    if (names.has(name) && !(name === "style" || name === "className")) inside[name] = value
    else rest[name] = value
  }
  return [inside, rest]
}

const ownDescription = (rest: Props): string | undefined => {
  const name = "aria-describedby"
  const inner = isTree(rest.render) ? rest.render : undefined
  const given = rest[name] ?? inner?.props[name]
  if (given === undefined) return undefined
  delete rest[name]
  if (inner) rest.render = { ...inner, props: { ...inner.props, [name]: undefined } }
  return given
}

const joined = (family: Family, slot: string, scope: Scope, rest: Props): Decorate => {
  const field = scope.Field
  const isControl = field && glue[family.name]?.control === slot
  const given = isControl ? ownDescription(rest) : undefined
  return isControl
    ? (builder) => {
        const { "aria-describedby": written, id } = builder.elementAttrs ?? {}
        const describedBy = given ?? written
        return field.control(builder, { ...(describedBy ? { describedBy } : {}), ...(id ? { id } : {}) })
      }
    : plain
}

const drawPart = (h: H, part: Part, props: Props, scope: Scope, key: string | undefined, outer: Decorate): ReadonlyArray<any> => {
  if (part.family.name === "Field" && part.slot === "description" && scope.Described) {
    return drawPart(h, { ...part, family: scope.Described }, props, { ...scope, Described: undefined }, key, outer)
  }
  const { family, slot } = part
  const tag = props.segment?.editable ? "input" : (glue[family.name]?.tags?.[slot] ?? part.tag)
  const { controller, ...free } = props
  const around = scope[family.name]
  const extras = glue[family.name]
  if (controller || (!around && family.connected)) {
    return [
      View.toNode(
        family.connected(h, {
          ...(key === undefined ? {} : { key }),
          props: { controller: controller ?? {} },
          view: (connected: any) => one(h, drawPart(h, part, free, { ...scope, [family.name]: connected }, undefined, outer))
        })
      )
    ]
  }
  if (!around) {
    const unselected = extras?.fallback?.[slot]
    if (unselected === undefined) throw new Error(`${family.name}: no component around the "${slot}" part.`)
    const { placeholder, ...rest } = free
    return [dress(h, tag, { children: placeholder, ...rest }, scope, key, outer, () => unselected)]
  }
  if (slot === "items") {
    const list = extras?.items ?? ((made, type, items) => entries(type, items, made.api.internal.keyOf))
    return nodes(h, list(around, slotTypes(family), free.items), scope, key ?? "items")
  }
  const names = propsOf(family, slot)
  const [own, rest] = split(free, names)
  const holder = scope[`${family.name}:item`] as Props | undefined
  for (const name of inherited) {
    if (names.has(name) && own[name] === undefined && holder?.[name] !== undefined && slot !== "item") own[name] = holder[name]
  }
  if (family.name === "Menu" && slot === "radio-group" && own.name === undefined) Object.assign(own, { name: `radio-${key}`, unnamed: true })
  if (slot === "item-text" && own.id === undefined) own.id = holder?.value
  if (names.has("item") && own.item === undefined && slot !== "item" && holder?.value !== undefined) own.item = holder.value
  if (props.segment) own.id = props.segment.key
  if ((/^(description|error)$/.test(slot) || (family.name === "ColorPicker" && slot === "input")) && names.has("value") && own.value === undefined) own.value = key ?? slot
  if (family.name === "Field" && slot === "control") {
    const outer = scope["Field:props"] as Props
    rest.name ??= outer.name
    own.describedBy = ownDescription(rest)
  }
  const more = extras?.parts?.[slot]?.(own, rest.children, holder ?? {}, (inner, tree) => holds(tree, family, inner))
  for (const [name, value] of Object.entries(more ?? {})) if (value !== undefined) own[name] = value
  if (around.present && !around.present(slot, own)) return []
  const within =
    own.value !== undefined || own.shortcut !== undefined || (own.id !== undefined && /item|group|token|row/.test(slot))
      ? { ...scope, [`${family.name}:item`]: { ...holder, ...own, ...(slot === "radio-group" ? { group: own.name } : {}) } }
      : scope
  const state = () => around.stateOf(slot, own) ?? extras?.fallback?.[slot] ?? {}
  if (rest.children === undefined) {
    const made = extras?.content?.[slot]?.(state(), own, around, slotTypes(family))
    if (made !== undefined) rest.children = made
  }
  const wrap = extras?.wrap?.[slot]
  if (wrap && typeof rest.children !== "function") rest.children = wrap(rest.children, own, around, slotTypes(family))
  const inside = extras?.inside?.[slot]?.(h, around, own, rest, scope.Field)
  if (inside) rest[extra as never] = inside as never
  const id = (isTree(rest.render) ? rest.render.props.id : undefined) ?? free.id
  if (id !== undefined && names.has("id") && id !== free.id) own.id = id
  const join = joined(family, slot, scope, rest)
  const placed = around[camel(slot)] as ((builder: Builder, own: Props) => Builder) | undefined
  if (!placed) throw new Error(`${family.name} has no "${slot}" part.`)
  const fieldInside = family.name === "Input" || family.name === "Textarea"
  const drawn = dress(
    h,
    tag,
    id === undefined ? rest : { ...rest, id },
    within,
    key,
    (builder) => outer(fieldInside ? placed(join(builder), own) : join(placed(builder, own))),
    state
  )
  const wrapped = slot === "content" && extras?.sheet && around.present?.("viewport")
    ? View.toNode(around.viewport(h.div.key("viewport"), {}).children(drawn))
    : drawn
  return [wrapped]
}

const holds = (tree: unknown, family: Family, slot: string): boolean =>
  Array.isArray(tree)
    ? tree.some((child) => holds(child, family, slot))
    : isTree(tree) && ((parts.get(tree.type)?.family.name === family.name && parts.get(tree.type)?.slot === slot) || holds(tree.props.children, family, slot))

const drawRoot = (h: H, { family, nested }: Root, props: Props, scope: Scope, key: string | undefined): any => {
  const names = optionsOf(family)
  const [options, rest] = split(props, names)
  const extras = glue[family.name]
  for (const [option, other] of Object.entries(extras?.joins ?? {})) {
    const around = scope[other]
    if (around && options[option] === undefined) {
      options[option] = () => (other === "Toolbar" ? around.api.internal.scopeIn(false) : around.api)
    }
  }
  if (nested) options.parent = scope[family.name].api
  if (family.name === "Menu" && !nested && scope.Menubar) options.menubar = () => scope.Menubar.api
  const fieldProps = scope["Field:props"] as Props | undefined
  if (scope.Field && extras?.control) {
    if (names.has("name") && !(family.name === "Checkbox" && scope.CheckboxGroup)) options.name ??= fieldProps?.name
    if (extras.controlId) options[extras.controlId] = fieldControlId(scope.Field)
    if (names.has("disabled")) options.disabled ||= scope.Field.state.disabled
  }
  for (const name of Object.keys(options)) if (options[name] === undefined) delete options[name]
  const component = family.features.length > 0 ? family.component.with(...family.features) : family.component
  return component(h, {
    ...(key === undefined ? {} : { key }),
    props: options,
    view: (made: any) => {
      givenOptions.set(made.api, options)
      const takesField = extras?.control === rootSlotOf(family) && (extras?.only?.(made) ?? true)
      const inside = {
        ...scope,
        [family.name]: made,
        ...(family.name === "Field" ? { "Field:props": props, Described: undefined } : {}),
        ...(family.name === "FieldSet" ? { Described: family } : {}),
        ...(family.name === "Field" ? {} : takesField ? { Field: undefined } : {})
      }
      const slot = rootSlotOf(family)
      const outsideRoot = slot === undefined || (slot === "root" && extras?.fillsContent === true)
      if (outsideRoot) {
        const children = [
          rest.children,
          extras?.fillsContent && options.items && !holds(rest.children, family, "content") ? jsx(slotTypes(family)("content"), {}) : null
        ]
        return one(h, [...nodes(h, children, { ...scope, [family.name]: made }, "")], rest.children)
      }
      const join = takesField ? joined(family, slot, scope, rest) : plain
      const state = () => made.stateOf(slot)
      if (rest.children === undefined) {
        const filled = extras?.content?.[slot]?.(state(), {}, made, slotTypes(family))
        if (filled !== undefined) rest.children = filled
      }
      const within = (extras?.inside?.[slot]?.(h, made, {}, rest, scope.Field) ?? []).map((node) => View.toNode(node))
      if (within.length > 0) rest[extra as never] = within as never
      const drawn = dress(h, extras?.tags?.[slot] ?? family.tags[slot]!, rest, inside, undefined, (builder) => made[camel(slot)](join(builder), {}), state)
      return one(h, [drawn])
    }
  })
}

const rootSlotOf = (family: Family) =>
  family.name === "RadioGroup" ? "group" : rootSlots.find((name) => name in family.tags && (name !== "group" || family.name.endsWith("Group")))

const Anything = Schema.declare((_value): _value is any => true, { identifier: "Anything" })
const Tick = UiSchema.TaggedEnum({ Tick: {} })

const HookSlot = Schema.Null.pipe(
  Schema.decodeTo(Anything, {
    decode: { run: () => Effect.succeedSome(new Hooks()) },
    encode: { run: () => Effect.succeedSome(null) }
  } as never)
)

const Called: any = (Html.component as any)({
  name: "Called",
  props: Schema.Struct({ type: Anything, given: Anything, scope: Anything }),
  model: Schema.Struct({ tick: Schema.Number, hooks: HookSlot }),
  message: Tick
}).make({
  init: () => ({ tick: 0, hooks: new Hooks() }),
  update: ($: any) => ({ ...$.model, tick: $.model.tick + 1 }),
  subscriptions: ({ model }: any) => [
    Subscription.direct("hooks", undefined, null, (_context, { emit }) => {
      model.hooks.render = () => emit(Tick.Tick() as never)
      return () => model.hooks.close()
    })
  ],
  view: (h: H, model: any) => {
    const tree = withHooks(model.hooks, () => h.props.type(h.props.given()))
    return one(h, nodes(h, tree, h.props.scope, ""), tree)
  }
})

const readers = new WeakMap<Tree, () => Props>()

const givenBy = (tree: Tree) => {
  let given = readers.get(tree)
  if (!given) readers.set(tree, (given = () => tree.props))
  return given
}

const several = (tree: unknown): boolean =>
  Array.isArray(tree) ? tree.length > 1 : isTree(tree) && tree.type === Fragment && several(tree.props.children)

export const one = (h: H, drawn: ReadonlyArray<any>, tree?: unknown): any =>
  drawn.length === 1 && drawn[0]._tag !== "Text" && !several(tree) ? drawn[0] : (contents(h) as any).children(...drawn)

export const nodes = (h: H, tree: unknown, scope: Scope, path: string): ReadonlyArray<any> => {
  if (tree === null || tree === undefined || typeof tree === "boolean") return []
  if (typeof tree === "string" || typeof tree === "number") return [View.text(String(tree))]
  if (Array.isArray(tree)) {
    return tree.flatMap((child, index) => nodes(h, child, scope, `${path}.${isTree(child) && child.key !== undefined ? `k${child.key}` : index}`))
  }
  if (!isTree(tree)) throw new Error(`Cannot draw ${String(tree)}`)
  const { type, props, key } = tree
  const at = path === "" ? key : path
  if (type === Fragment) return nodes(h, props.children, scope, at ?? "")
  if (typeof type === "string") return [element(h, type, props, scope, at, plain)]
  const part = parts.get(type)
  if (part) return drawPart(h, part, props, scope, at, plain)
  const root = roots.get(type)
  if (root) return [drawRoot(h, root, props, scope, at)]
  return [Called(h, { ...(at === undefined ? {} : { key: at }), props: { type, given: givenBy(tree), scope } })]
}

export const pageOf = (tree: () => unknown, hooks?: { render: () => void }): any =>
  (Html.component as any)({ name: "Page", model: Schema.Number, message: Tick }).make({
    init: () => 0,
    update: ($: any) => $.model + 1,
    subscriptions: () => [
      Subscription.direct("page", undefined, null, (_context, { emit }) => {
        if (hooks) hooks.render = () => emit(Tick.Tick() as never)
        return () => {}
      })
    ],
    view: (h: H) => one(h, nodes(h, tree(), {}, ""), tree())
  })
