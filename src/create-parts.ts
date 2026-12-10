import type {
  Attrs,
  Feature,
  ListData,
  OptionsOf,
  Part,
  Primitive,
  PrimitiveInstance,
  PropSpec,
  PropsOf,
  SlotName,
  StateOf,
  TypesOf,
} from "@ui-sdk/core"
import {
  attrs as partAttrs,
  directNames,
  handlers as partHandlers,
  keep,
  noteEarlyText,
  partState,
  present as isPresent,
  type PrimitiveGeneric,
  ref,
  renderVersion,
  schemaOf,
  sameSlotState,
  selectedKeys,
  subscribe,
  takeOwnId,
  unwatched,
  yieldToAuthor,
} from "@ui-sdk/core/renderer"
import type { AsyncResult } from "effect/reactivity"
import { Component, Mount, Subscription, UiSchema, View } from "effect/ui"
import { Html } from "effect/ui/html"
import {
  addOwnParts,
  type Drawn,
  type Helpers,
  type OwnPart,
  type OwnPartsRule,
  wholeView,
} from "./own-parts.ts"
import { Effect, Schema, SchemaTransformation, Stream } from "effect"
import {
  homeAttr,
  placeIn,
  type PopupTarget,
  relayed,
  targetOf,
} from "./portal.ts"

class Core {
  instance: PrimitiveInstance | undefined = undefined
  props: Record<string, unknown> | undefined = undefined
  id = ""
  applying = false
  emit: ((message: CoreMessage) => void) | undefined = undefined
  callbacks: Record<string, (...args: unknown[]) => unknown> = {}
  slotCallbacks = new Map<
    string,
    WeakMap<object, Map<unknown, (...args: unknown[]) => unknown>>
  >()
  watched = new Map<Part, Watch>()
  round = 0
  whole: (() => void) | boolean = false
  changes = 0
  pending = false
  tick = 0
  lazies = new Map<unknown, Lazy>()
  recording: Recording | undefined = undefined
  firstValues = new Map<string, string>()
  field: FieldProps | undefined = undefined
}

type FieldProps = {
  readonly name?: string | undefined
  readonly disabled?: boolean | undefined
}
const fieldOf = new WeakMap<object, FieldProps>()
const namedByComponent = new WeakSet<object>()
const ownedBy = (node: { readonly owned: ReadonlyArray<View.Owned> }) =>
  node.owned.flatMap((layer) => (layer.mount ? [layer.mount as object] : []))

type Pass = {
  round: number
  run: number
  drawn: Array<Drawn>
  joinField: (() => boolean) | undefined
}

const learn: unique symbol = Symbol("ui-sdk.learn-labels")
const readAhead = "data-ui-sdk-read-ahead"
const aheadMark = "\u0001"
const learned = new WeakMap<object, { view: AuthorView; keys: Set<string> }>()

type AuthorView = (parts: unknown) => unknown
type Learner = { [learn]?: (view: AuthorView) => void }
type LabelApi = {
  internal?: {
    keyOf: (value: unknown) => string
    learnLabels?: (
      find: (
        keys: ReadonlySet<string>
      ) => ReadonlyArray<{ value: unknown; label: string }>
    ) => void
  }
}

type Ahead = {
  readonly run: () => unknown
  node: unknown
  done: boolean
  read: boolean
}

type Placed = {
  run: number
  first: Map<string, number>
  next: Map<string, number>
}

let rendering: Pass | undefined = undefined

const passOf = new WeakMap<object, Pass>()

const passFor = (owner: { round: number }): Pass => {
  let pass = passOf.get(owner)
  if (!pass) {
    pass = { round: owner.round, run: 0, drawn: [], joinField: undefined }
    passOf.set(owner, pass)
  }
  if (pass.round !== owner.round) {
    pass.drawn = []
    pass.run++
  }
  pass.round = owner.round
  return pass
}

const viewsWithOwnParts = new WeakMap<
  AuthorView,
  { readonly h: unknown; readonly view: AuthorView }
>()

const withOwnParts = (h: unknown, view: AuthorView): AuthorView => {
  const known = viewsWithOwnParts.get(view)
  if (known && known.h === h) {
    return known.view
  }
  const complete: AuthorView = (parts) => {
    const pass = rendering
    const drawnBefore = pass?.drawn.slice() ?? []
    try {
      let content = View.toNode(view(parts) as View.Content<never>)
      if (pass?.joinField?.()) {
        pass.drawn = drawnBefore
        pass.run++
        content = View.toNode(view(parts) as View.Content<never>)
      }
      return pass && pass.drawn.length > 0
        ? addOwnParts(
            pass,
            pass.drawn,
            h as Helpers,
            content
          )
        : content
    } finally {
      if (pass) {
        pass.drawn = []
        pass.joinField = undefined
      }
    }
  }
  viewsWithOwnParts.set(view, { h, view: complete })
  return complete
}

type Recording = {
  parts: Map<
    Part,
    { watch: Watch; stamp: number; rendered: boolean; asks: Watch["asks"] }
  >
  rendered: Array<[string, Record<string, unknown> | undefined]>
  placed: Array<string>
  drawn: Array<Drawn>
  version: number | undefined
  inner: Array<{
    fn: Function
    args: ReadonlyArray<unknown>
    node: unknown
  }>
}
type Lazy = {
  fn: Function
  args: ReadonlyArray<unknown>
  node: unknown
  round: number
  used: Recording
}

type Watch = {
  round: number
  rendered: boolean
  asks: Array<Ask>
  selected: string
  unsubscribe: (() => void) | undefined
  stamp: number
}

type Ask = {
  props: Record<string, unknown>
  present: boolean
  last: unknown
  keys?: Set<PropertyKey> | "all"
}

function tracked(ask: Ask, state: unknown) {
  if (!state || typeof state !== "object" || Array.isArray(state)) {
    return state
  }
  const keys = (ask.keys = new Set())
  const all = () => {
    ask.keys = "all"
  }
  return new Proxy(state, {
    get(target, key, receiver) {
      keys.add(key)
      return Reflect.get(target, key, receiver)
    },
    has(target, key) {
      keys.add(key)
      return Reflect.has(target, key)
    },
    ownKeys(target) {
      all()
      return Reflect.ownKeys(target)
    },
    getOwnPropertyDescriptor(target, key) {
      keys.add(key)
      return Reflect.getOwnPropertyDescriptor(target, key)
    },
  })
}

function unchanged(ask: Ask, now: unknown) {
  const { keys, last } = ask
  if (keys === undefined || keys === "all" || !now || !last) {
    return sameState(now, last)
  }
  const before = last as Record<PropertyKey, unknown>
  const after = now as Record<PropertyKey, unknown>
  for (const key of keys) {
    if (!sameSlotState(before[key], after[key])) {
      return false
    }
  }
  return true
}

function changed(core: Core) {
  if (core.applying || core.pending || !core.emit) {
    return
  }
  core.pending = true
  core.emit(CoreMessage.Rendered({ version: ++core.changes }))
}

function sameState(a: unknown, b: unknown) {
  if (Object.is(a, b)) {
    return true
  }
  if (!a || !b || typeof a !== "object" || typeof b !== "object") {
    return false
  }
  const left = a as Record<string, unknown>
  const right = b as Record<string, unknown>
  const keys = Object.keys(left)
  return (
    keys.length === Object.keys(right).length &&
    keys.every((key) => sameSlotState(left[key], right[key]))
  )
}

type Hub = {
  listeners: Set<(liveOnly: boolean) => void>
  selected: string
  off: () => void
}
const hubs = new WeakMap<Part, Hub>()

function hear(part: Part, listener: (liveOnly: boolean) => void) {
  const selected = selectedKeys(part)
  let hub = hubs.get(part)
  if (!hub || hub.selected !== selected) {
    hub?.off()
    const listeners = hub?.listeners ?? new Set()
    const off = subscribe(part, (liveOnly) => {
      for (const each of [...listeners]) {
        each(liveOnly)
      }
    })
    hub = { listeners, selected, off }
    hubs.set(part, hub)
  }
  const joined = hub
  joined.listeners.add(listener)
  return () => {
    joined.listeners.delete(listener)
    const now = hubs.get(part)
    if (joined.listeners.size === 0 && now?.listeners === joined.listeners) {
      now.off()
      hubs.delete(part)
    }
  }
}

function follow(core: Core, part: Part, watch: Watch) {
  const selected = selectedKeys(part)
  if (watch.unsubscribe && watch.selected === selected) {
    return
  }
  watch.unsubscribe?.()
  watch.selected = selected
  watch.unsubscribe = hear(part, () => {
    const reached = watch.asks.some(
      (ask) =>
        !unchanged(
          ask,
          ask.present ? isPresent(part, ask.props) : partState(part, ask.props)
        )
    )
    if (reached) {
      watch.stamp = ++core.tick
      changed(core)
    }
  })
}

function watchPart(core: Core, part: Part) {
  let found = core.watched.get(part)
  if (!found) {
    core.watched.set(
      part,
      (found = {
        round: core.round,
        rendered: false,
        asks: [],
        selected: "",
        unsubscribe: undefined,
        stamp: ++core.tick,
      })
    )
  } else if (found.round !== core.round) {
    found.round = core.round
    found.rendered = false
    found.asks = []
  }
  if (core.emit) {
    follow(core, part, found)
  }
  return found
}

function listenWhole(core: Core, instance: PrimitiveInstance) {
  let version = renderVersion(instance)
  return instance.subscribe(() => {
    if (version !== (version = renderVersion(instance))) {
      changed(core)
    }
  })
}

function releaseUnused(core: Core) {
  for (const [part, found] of core.watched) {
    if (found.round !== core.round) {
      found.unsubscribe?.()
      core.watched.delete(part)
    }
  }
}

function startRender(core: Core) {
  for (const [key, lazy] of core.lazies) {
    if (lazy.round !== core.round) {
      core.lazies.delete(key)
    }
  }
  core.round++
  core.pending = false
  queueMicrotask(() => releaseUnused(core))
}

function swapNode(node: unknown, was: unknown, now: unknown) {
  if (node === was) {
    return now
  }
  const children =
    node && typeof node === "object"
      ? (node as { children?: unknown }).children
      : undefined
  if (!Array.isArray(children)) {
    return undefined
  }
  for (let index = 0; index < children.length; index++) {
    const swapped = swapNode(children[index], was, now)
    if (swapped !== undefined) {
      const copy = children.slice()
      copy[index] = swapped
      return { ...(node as object), children: copy }
    }
  }
  return undefined
}

function record(
  core: Core,
  part: Part,
  watch: Watch,
  use: { rendered?: true; ask?: Watch["asks"][number] }
) {
  const used = core.recording?.parts
  if (!used) {
    return
  }
  let entry = used.get(part)
  if (!entry) {
    used.set(
      part,
      (entry = { watch, stamp: watch.stamp, rendered: false, asks: [] })
    )
  }
  if (use.rendered) {
    entry.rendered = true
  }
  if (use.ask) {
    entry.asks.push(use.ask)
  }
}

type Entry = {
  instance: PrimitiveInstance | undefined
  watchers: Set<() => void>
}
const controlled = new WeakMap<object, Entry>()

function entryOf(controller: object) {
  let entry = controlled.get(controller)
  if (!entry) {
    controlled.set(
      controller,
      (entry = { instance: undefined, watchers: new Set() })
    )
  }
  return entry
}

function register(controller: unknown, instance: PrimitiveInstance) {
  if (typeof controller !== "object" || controller === null) {
    return () => {}
  }
  const entry = entryOf(controller)
  entry.instance = instance
  entry.watchers.forEach((watch) => watch())
  return () => {
    if (entry.instance === instance) {
      entry.instance = undefined
      entry.watchers.forEach((watch) => watch())
    }
  }
}

const objectKeys = new WeakMap<object, number>()
let lastKey = 0
function keyOf(value: unknown) {
  if (typeof value !== "object" || value === null) {
    return null
  }
  let key = objectKeys.get(value)
  if (key === undefined) {
    objectKeys.set(value, (key = ++lastKey))
  }
  return key
}

const CoreSlot = Schema.Null.pipe(
  Schema.decodeTo(
    Schema.declare((value): value is Core => value instanceof Core, {
      identifier: "UiSdk.Core",
    }),
    SchemaTransformation.transform({
      decode: () => new Core(),
      encode: () => null,
    })
  )
)

const CoreModel = Schema.Struct({ version: Schema.Number, core: CoreSlot })
type CoreModel = typeof CoreModel.Type

const CoreMessage = UiSchema.TaggedEnum({
  Rendered: { version: Schema.Number },
  Called: {
    name: Schema.String,
    args: Schema.Array(Schema.Unknown),
    value: Schema.optional(Schema.Unknown),
  },
})
type CoreMessage = typeof CoreMessage.Type

const Opaque = Schema.declare(
  (value): value is Record<string, unknown> =>
    typeof value === "object" && value !== null,
  { identifier: "UiSdk.Options" }
)

type Shown = {
  author: Readonly<Record<string, string>>
  native: Readonly<Record<string, string>> | undefined
  props: Record<string, unknown>
  attrs: Readonly<Record<string, unknown>>
  yielded?: ReadonlyArray<string> | undefined
  settlesText?: boolean
  value?: "first" | "default" | undefined
}

const sameRecord = (
  a: Readonly<Record<string, unknown>> | undefined,
  b: Readonly<Record<string, unknown>> | undefined
) => {
  if (a === b) {
    return true
  }
  if (!a || !b) {
    return false
  }
  const keys = Object.keys(a)
  return (
    keys.length === Object.keys(b).length &&
    keys.every((key) => Object.is(a[key], b[key]))
  )
}

const BindArgs = Schema.Struct({
  part: Schema.declare((value): value is Part => typeof value === "object", {
    identifier: "UiSdk.Part",
  }),
  shown: Schema.declare(
    (value): value is Shown => typeof value === "object" && value !== null,
    { identifier: "UiSdk.Shown" }
  ).pipe(
    Schema.overrideToEquivalence(
      () => (a: Shown, b: Shown) =>
        sameRecord(a.attrs, b.attrs) &&
        sameRecord(a.author, b.author) &&
        sameRecord(a.native, b.native) &&
        sameRecord(a.props, b.props)
    )
  ),
  target: Schema.UndefinedOr(
    Schema.declare(
      (value): value is PopupTarget =>
        typeof value === "object" && value !== null,
      { identifier: "UiSdk.Target" }
    )
  ),
})

const attrsNow = (part: Part, shown: Shown) => ({
  ...shown.author,
  ...shown.native,
  ...mergeAttrs(shown.author, partAttrs(part, shown.props), shown.yielded),
})

// oxlint-disable-next-line no-control-regex
const ignoredInScheme = /[\u0000-\u0020]/g
const schemeName = /^[a-zA-Z][a-zA-Z0-9+.-]*$/
function scriptUrl(url: string) {
  const colon = url.indexOf(":")
  const found =
    colon === -1 ? "" : url.slice(0, colon).replace(ignoredInScheme, "")
  return (
    schemeName.test(found) &&
    ["javascript", "vbscript"].includes(found.toLowerCase())
  )
}
const urlNames = new Set([
  "href",
  "src",
  "action",
  "formaction",
  "xlink:href",
  "data",
])

let scratch: CSSStyleDeclaration | undefined

function writeAttr(
  el: HTMLElement,
  name: string,
  value: unknown,
  previous: unknown
) {
  const text = value === undefined || value === null ? undefined : String(value)
  const safe =
    text !== undefined && urlNames.has(name) && scriptUrl(text)
      ? undefined
      : text
  if (name !== "style" || el.style === undefined || el.style.length === 0) {
    if (safe === undefined) {
      el.removeAttribute(name)
    } else {
      el.setAttribute(name, safe)
    }
    return
  }
  const style = el.style
  const before = (scratch ??= document.createElement("div").style)
  before.cssText = previous === undefined ? "" : String(previous)
  const kept: Array<string> = []
  for (let index = 0; index < style.length; index++) {
    const property = style[index]!
    const own = style.getPropertyValue(property)
    const priority = style.getPropertyPriority(property)
    if (
      own !== before.getPropertyValue(property) ||
      priority !== before.getPropertyPriority(property)
    ) {
      kept.push(property, own, priority)
    }
  }
  if (safe === undefined) {
    el.removeAttribute("style")
  } else {
    el.setAttribute("style", safe)
  }
  for (let index = 0; index < kept.length; index += 3) {
    style.setProperty(kept[index]!, kept[index + 1]!, kept[index + 2])
  }
}

function caretAtEnd(el: HTMLElement) {
  const field = el as HTMLInputElement
  if (
    (el.localName !== "input" && el.localName !== "textarea") ||
    field.value === "" ||
    field.value !== field.defaultValue ||
    el.ownerDocument.activeElement === el
  ) {
    return
  }
  try {
    field.setSelectionRange(field.value.length, field.value.length)
  } catch {
  }
}

function followValue(el: HTMLElement, value: unknown, previous: unknown) {
  const field = el as HTMLInputElement
  if (
    (el.localName !== "input" && el.localName !== "select") ||
    field.type === "file" ||
    previous === undefined ||
    field.value !== String(previous)
  ) {
    return
  }
  const text = value === undefined || value === null ? "" : String(value)
  if (field.value !== text) {
    field.value = text
  }
}

function withText<B extends View.ElementBuilder<any, any, any, any>>(
  node: B,
  attrs: Record<string, string | undefined>
) {
  if (node.tag !== "textarea" || attrs.value === undefined) {
    return node.attrs(attrs as Record<string, string>)
  }
  const { value, ...rest } = attrs
  const filled = node.attrs(rest as Record<string, string>)
  return filled.prop(
    typeof document === "undefined" ? "value" : "defaultValue",
    value
  )
}

function attrsWhenPlaced<Msg, R>(
  element: View.Element<Msg, R>,
  make: () => Record<string, string | undefined>
): View.Element<Msg, R> {
  let made: Record<string, string | undefined> | undefined
  const now = () => (made ??= { ...element.attrs, ...make() })
  const attrs = new Proxy({} as Record<string, string>, {
    get: (_target, name) => now()[name as string],
    has: (_target, name) => name in now(),
    ownKeys: () => Object.keys(now()),
    getOwnPropertyDescriptor: (_target, name) => ({
      value: now()[name as string],
      enumerable: true,
      configurable: true,
    }),
  })
  return { ...element, attrs }
}

function keepAttrs(el: HTMLElement, part: Part, shown: Shown) {
  let current = { part, shown }
  let onElement: Record<string, unknown> = { ...shown.attrs }
  const sync = () => {
    const now = attrsNow(current.part, current.shown)
    const skip = [
      ...(directNames(current.part) ?? []),
      ...(el.localName === "textarea" || current.shown.value === "first"
        ? ["value"]
        : []),
    ]
    for (const name of new Set([
      ...Object.keys(onElement),
      ...Object.keys(now),
    ])) {
      const value = (now as Record<string, unknown>)[name]
      if (
        name === "value" &&
        el.localName === "textarea" &&
        current.shown.value === "default" &&
        !Object.is(value, onElement[name])
      ) {
        ;(el as HTMLTextAreaElement).defaultValue = String(value ?? "")
      }
      if (skip.includes(name) || Object.is(value, onElement[name])) {
        continue
      }
      writeAttr(el, name, value, onElement[name])
      if (name === "value") {
        followValue(el, value, onElement[name])
      }
    }
    onElement = now
  }
  const listen = () =>
    hear(current.part, (liveOnly) => {
      if (!liveOnly) {
        sync()
      }
    })
  let unsubscribe = listen()
  return {
    rendered(part: Part, next: Shown) {
      const before = current.shown.attrs
      for (const name of new Set([
        ...Object.keys(before),
        ...Object.keys(next.attrs),
      ])) {
        if (!Object.is(before[name], next.attrs[name])) {
          if (name === "value") {
            followValue(el, next.attrs[name], onElement[name])
          }
          onElement[name] = next.attrs[name]
        }
      }
      const resubscribe =
        part !== current.part || selectedKeys(part) !== hubs.get(part)?.selected
      current = { part, shown: next }
      if (resubscribe) {
        unsubscribe()
        unsubscribe = listen()
      }
      sync()
    },
    release: () => unsubscribe(),
  }
}

const host = { by: "framework", attaches: "all" } as const

const settledText = new WeakMap<EventTarget, string>()

function replaysSettledText(event: Event) {
  const el = event.currentTarget as HTMLInputElement
  const text = settledText.get(el)
  if (event.type !== "input" || text === undefined) {
    return false
  }
  settledText.delete(el)
  return !event.isTrusted && el.value === text && !el.matches(":focus")
}

function listen(part: Part, el: HTMLElement) {
  const handlers = Object.entries(partHandlers(part)).map(
    ([type, handler]) => [
      type,
      (event: Event) => {
        if (!replaysSettledText(event)) {
          ;(handler as (event: Event) => void)(event)
        }
      },
    ]
  ) as [string, (event: Event) => void][]
  for (const [type, handler] of handlers) {
    el.addEventListener(type, handler)
  }
  return () => {
    for (const [type, handler] of handlers) {
      el.removeEventListener(type, handler)
    }
  }
}

const bound = new WeakMap<Element, number>()
const ownControl = "a[href], button, input, select, textarea, [tabindex]"
const guards = new WeakMap<
  Window | ShadowRoot,
  { count: number; listener: EventListener }
>()
function guardAt(top: Window | ShadowRoot) {
  let guard = guards.get(top)
  if (!guard) {
    const listener = (event: Event) => {
      let node = event.target as Element | null
      while (
        node?.nodeType === 1 &&
        !bound.has(node) &&
        !node.matches(ownControl)
      ) {
        node = node.parentElement
      }
      if (
        node &&
        bound.has(node) &&
        node.getAttribute("aria-disabled") === "true"
      ) {
        event.preventDefault()
        event.stopImmediatePropagation()
      }
    }
    guards.set(top, (guard = { count: 0, listener }))
    top.addEventListener("click", listener, true)
  }
  const held = guard
  held.count++
  return () => {
    if (--held.count === 0) {
      guards.delete(top)
      top.removeEventListener("click", held.listener, true)
    }
  }
}
function guardDisabled(el: HTMLElement) {
  bound.set(el, (bound.get(el) ?? 0) + 1)
  const view = el.ownerDocument.defaultView
  const root = el.getRootNode()
  const unguards = [
    view && guardAt(view),
    root.nodeType === 11 && "host" in root && guardAt(root as ShadowRoot),
  ]
  return () => {
    const left = bound.get(el)! - 1
    if (left === 0) {
      bound.delete(el)
    } else {
      bound.set(el, left)
    }
    for (const unguard of unguards) {
      if (unguard) {
        unguard()
      }
    }
  }
}

const served = new WeakMap<Element, ReadonlyArray<Node>>()
const bindings = new WeakSet<Element>()
function keepServed(id: string | undefined) {
  const el = id ? document.getElementById(id) : null
  if (el && !bindings.has(el) && !served.has(el)) {
    served.set(el, [...el.childNodes])
    el.replaceChildren()
  }
}

const boundTo = new WeakMap<Part, HTMLElement>()

function bindTo(part: Part, el: HTMLElement, settlesText = false) {
  boundTo.set(part, el)
  const input = el as HTMLInputElement
  const typed = settlesText && input.value !== input.defaultValue
  ref(part, host)(el)
  if (typed) {
    settledText.set(el, input.value)
  }
}

function unbindFrom(part: Part, el: HTMLElement) {
  if (boundTo.get(part) === el) {
    boundTo.delete(part)
    ref(part, host)(null)
  }
}

const placements = new WeakMap<Element, () => void>()

const PlacePart = Mount.make(
  "PlacePart",
  { args: { target: Schema.Any }, beforeCommit: true },
  (home: unknown, { target }) =>
    Effect.sync(() => {
      const el = (home as HTMLElement).firstElementChild
      const unplace =
        el?.isConnected && !served.has(el)
          ? placeIn(el, target as PopupTarget)
          : undefined
      if (el && unplace) {
        placements.set(el, unplace)
      }
      return Component.noop
    })
)

const BindPart = Mount.makeStream(
  "BindPart",
  { args: BindArgs },
  (node: unknown, args, changes) => {
    const state = { release: () => {} }
    return Stream.callback<never>(() =>
      Effect.acquireRelease(
        Effect.sync(() => {
          const el = node as HTMLElement
          let current = args.part
          let unlisten = listen(args.part, el)
          const attrs = keepAttrs(el, args.part, args.shown)
          const unguard = guardDisabled(el)
          caretAtEnd(el)
          const kept = served.get(el)
          served.delete(el)
          bindings.add(el)
          if (kept) {
            el.replaceChildren(...kept)
          }
          let placed = false
          let released = false
          let waiting = 0
          const { target } = args
          let unplace: (() => void) | undefined
          const place = () => {
            waiting = 0
            if (released) {
              return
            }
            if (el.isConnected) {
              placed = true
              unplace = placements.get(el) ?? (target && placeIn(el, target))
              placements.delete(el)
              bindTo(current, el, args.shown.settlesText)
            } else {
              waiting = requestAnimationFrame(place)
            }
          }
          if (el.isConnected && !kept) {
            place()
          } else {
            queueMicrotask(place)
          }
          state.release = () => {
            released = true
            cancelAnimationFrame(waiting)
            unlisten()
            unguard()
            attrs.release()
            if (placed) {
              unbindFrom(current, el)
            }
            unplace?.()
          }
          return (next: Part, shown: Shown) => {
            attrs.rendered(next, shown)
            if (next !== current) {
              unlisten()
              if (placed) {
                unbindFrom(current, el)
              }
              current = next
              unlisten = listen(next, el)
              if (placed) {
                bindTo(current, el)
              }
            }
          }
        }).pipe(
          Effect.tap((rebind) =>
            Effect.forkScoped(
              Stream.runForEach(changes, ({ part, shown }) =>
                Effect.sync(() => rebind(part, shown))
              )
            )
          )
        ),
        () => Effect.sync(() => state.release())
      ).pipe(Effect.andThen(Effect.never))
    )
  }
)

const kindOf = (spec: PropSpec) =>
  typeof spec === "string"
    ? spec
    : typeof spec === "object"
      ? spec.kind
      : "value"

const pascal = (name: string) =>
  name.replace(/(^|-)(\w)/g, (_, _dash, char: string) => char.toUpperCase())
const camel = (name: string) =>
  name.replace(/-(\w)/g, (_, char: string) => char.toUpperCase())

type ListApi = { internal: { keyOf: (value: unknown) => string } }

function joined(name: string, author: string, own: string) {
  if (name === "class") {
    return `${author} ${own}`
  }
  if (name === "style") {
    return `${own.replace(/;?\s*$/, ";")}${author}`
  }
  return own
}

function renderedKey(slot: string, props?: Record<string, unknown>) {
  const item = props?.id ?? props?.value
  return item === undefined ? slot : `${slot}\u0000${String(item)}`
}

function mergeAttrs(
  author: Readonly<Record<string, string>>,
  attrs: Attrs,
  yielded?: ReadonlyArray<string>
) {
  const own = yieldToAuthor(attrs, (name) => author[name] != null)
  const result: Record<string, string | undefined> = {}
  for (const name in own) {
    const value = own[name]
    if (
      value === undefined ||
      (author[name] != null && (name === "id" || yielded?.includes(name)))
    ) {
      continue
    }
    const given = author[name]
    result[name] =
      given != null && (name === "class" || name === "style")
        ? joined(name, given, value)
        : value
  }
  return result
}

const controlAttrs = (props: Record<string, unknown>) => ({
  disabled: props.disabled ? "" : undefined,
  readonly: props.readOnly ? "" : undefined,
  required: props.required ? "" : undefined,
})

function nativeAttrs(
  author: Readonly<Record<string, string>>,
  attrs: Record<string, string | undefined>
) {
  const result: Record<string, string> = {}
  for (const name in attrs) {
    const value = attrs[name]
    if (value !== undefined && author[name] == null) {
      result[name] = value
    }
  }
  return result
}

const callbacksOf = (schema: Record<string, PropSpec>) =>
  Object.keys(schema).filter((key) =>
    ["callback", "action"].includes(kindOf(schema[key]!))
  )

const eventOf = (key: string) =>
  /^on[A-Z]/.test(key) ? key.slice(2) : pascal(key)

const isAction = (spec: PropSpec) => kindOf(spec) === "action"

const none = {}

type Pascal<Name extends string> = Name extends `${infer Head}-${infer Tail}`
  ? `${Capitalize<Head>}${Pascal<Tail>}`
  : Capitalize<Name>
type Camel<Name extends string> = Uncapitalize<Pascal<Name>>

type CallbackKeys<Options> = {
  [Key in keyof Options & (`on${string}` | "action")]-?: NonNullable<
    Options[Key]
  > extends (...args: never[]) => unknown
    ? Key
    : never
}[keyof Options & (`on${string}` | "action")]
type CallbackArgs<Options, Key extends keyof Options> = Parameters<
  Extract<NonNullable<Options[Key]>, (...args: never[]) => unknown>
>

type PartsEvents<Options> = {
  [Key in CallbackKeys<Options>]: {
    readonly _tag: Key extends `on${infer Name}` ? Name : "Action"
    readonly args: Readonly<CallbackArgs<Options, Key>>
  }
}[CallbackKeys<Options>]

type SlotEvents<P extends Primitive> = {
  [S in SlotName<P>]: PartsEvents<PropsOf<P, S>> extends infer Event
    ? Event extends { readonly _tag: infer Name extends string }
      ? Omit<Event, "_tag"> & {
          readonly _tag: `${Pascal<S & string>}${Name}`
        } & ("value" extends keyof PropsOf<P, S>
            ? { readonly value?: PropsOf<P, S>["value"] }
            : {})
      : never
    : never
}[SlotName<P>]

type PartArgs<Props> = {} extends Props ? [props?: Props] : [props: Props]

type Parts<
  P extends Primitive,
  Tags extends { [S in SlotName<P>]?: string },
> = {
  readonly instance: ReturnType<P>
  readonly api: TypesOf<P>["api"]
  readonly state: TypesOf<P>["state"]
  present: <S extends SlotName<P>>(slot: S, props?: PropsOf<P, S>) => boolean
  stateOf: <S extends SlotName<P>>(
    slot: S,
    props?: PropsOf<P, S>
  ) => StateOf<P, S>
  lazy: <H, A extends ReadonlyArray<unknown>, Msg>(
    h: H,
    fn: (h: H, parts: Parts<P, Tags>, ...args: A) => View.Content<Msg, never>,
    ...args: A
  ) => View.Node<Msg, never>
} & {
  readonly [S in keyof Tags & SlotName<P> as Camel<S & string>]: View.Part<
    string,
    PartArgs<PropsOf<P, S>>
  >
}

type PartsOf<C> =
  C extends PartsComponent<infer P, infer Tags> ? Parts<P, Tags> : never

type PartsComponent<
  P extends Primitive,
  Tags extends { [S in SlotName<P>]?: string },
> = ([GenericOf<P>] extends [never]
  ? unknown
  : [Extract<GenericOf<P>["options"], { multiple: true }>] extends [never]
    ? GenericCall<P, Tags, unknown, false>
    : ListedCalls<P, Tags> &
        GenericCall<P, Tags, { multiple?: false }, false> &
        GenericCall<P, Tags, { multiple: true }, false>) &
  Component.Headless<
    OptionsOf<P>,
    PartsEvents<OptionsOf<P>> | SlotEvents<P>,
    Parts<P, Tags>,
    never,
    never,
    never
  >

type GenericOf<P> = P extends {
  generic?: infer G extends PrimitiveGeneric
}
  ? G
  : never
type Applied<G, T, U> = G & { T: T; U: U }
type DefaultOf<G extends PrimitiveGeneric, K extends "T" | "U"> = G extends {
  defaults: Record<K, infer D>
}
  ? D & G[K]
  : G[K]

type GenericOptions<P extends Primitive, A, B, Shape> = WithoutInference<
  ShapeOf<Applied<GenericOf<P>, A, B>["options"], Shape>,
  ListKeys<ShapeOf<Applied<GenericOf<P>, unknown, unknown>["options"], Shape>>
> &
  Omit<
    OptionsOf<P>,
    keyof Applied<
      GenericOf<P>,
      DefaultOf<GenericOf<P>, "T">,
      DefaultOf<GenericOf<P>, "U">
    >["options"]
  >
type ShapeOf<Options, Shape> = unknown extends Shape
  ? Options
  : Extract<Options, Shape>
type WithoutInference<O, ListKey> = O extends unknown
  ? {
      [Key in keyof O as Key extends "defaultValue"
        ? never
        : Key]: Key extends ListKey ? ListOf<O[Key]> : O[Key]
    } & {
      defaultValue?: NoInfer<O[keyof O & "defaultValue"]>
    }
  : never

type ListKeys<Unknown> = Unknown extends unknown
  ? {
      [Key in keyof Unknown]-?: IsList<
        Exclude<Unknown[Key], undefined>
      > extends true
        ? Key
        : never
    }[keyof Unknown]
  : never
type IsList<Value> = [Value] extends [ListData<unknown>]
  ? [ListData<unknown>] extends [Value]
    ? 0 extends 1 & (Value & ReadonlyArray<unknown>)[number]
      ? false
      : true
    : false
  : false
type ListOf<List> = ReadonlyArray<
  (NonNullable<List> & ReadonlyArray<unknown>)[number]
>
type ListedCalls<
  P extends Primitive,
  Tags extends { [S in SlotName<P>]?: string },
> = "items" extends ListKeys<Applied<GenericOf<P>, unknown, unknown>["options"]>
  ? GenericCall<P, Tags, { multiple?: false }, true> &
      GenericCall<P, Tags, { multiple: true }, true>
  : unknown

type GenericCall<
  P extends Primitive,
  Tags extends { [S in SlotName<P>]?: string },
  Shape,
  Listed extends boolean,
> = <
  A extends GenericOf<P>["T"] = DefaultOf<GenericOf<P>, "T">,
  B extends GenericOf<P>["U"] = DefaultOf<GenericOf<P>, "U">,
  Msg = never,
  RV = never,
  RF = never,
>(
  h: View.HelperBase<Msg, unknown>,
  options: View.Child.Options<
    {},
    | PartsEvents<
        Listed extends true
          ? GenericOptions<P, NoInfer<A>, NoInfer<B>, Shape>
          : OptionsOf<P>
      >
    | SlotEvents<P>,
    NoInfer<Msg>
  > & {
    readonly props: GenericOptions<P, A, B, Shape> &
      (Listed extends true
        ? { readonly items: ReadonlyArray<unknown> }
        : unknown)
    readonly fallback?:
      | ((
          result: AsyncResult.Failure<never, unknown>
        ) => View.Content<NoInfer<Msg>, RF>)
      | undefined
    readonly view: (parts: Parts<P, Tags>) => View.Content<NoInfer<Msg>, RV>
    readonly slots?: never
  }
) => View.Child<Msg, RV | NoInfer<RF>>

type FeatureSlot<F> =
  F extends Feature<any, infer Slots>
    ? string extends keyof Slots
      ? never
      : keyof Slots & string
    : never

type PartsComponentWith<
  P extends Primitive,
  Tags extends { [S in SlotName<P>]?: string },
  Optional extends { [S in SlotName<P>]?: string },
> = PartsComponent<P, Tags> & {
  with: <const F extends ReadonlyArray<Feature<TypesOf<P>["api"]>>>(
    ...features: F
  ) => PartsComponentWith<
    P,
    Tags & Pick<Optional, FeatureSlot<F[number]> & keyof Optional>,
    Optional
  >
}

type WithOptions<P extends Primitive, Extra extends object> = ((
  options: any
) => Omit<ReturnType<P>, "types"> & {
  types: Omit<TypesOf<P>, "options"> & {
    options: TypesOf<P>["options"] & Extra
  }
}) & { [K in keyof P]: P[K] }

type PartsOptions = {
  readonly name?: string
  readonly features?: ReadonlyArray<Feature>
  readonly optional?: { readonly [slot: string]: string }
  readonly given?: ReadonlyArray<string>
  readonly textValue?: ReadonlyArray<string>
  readonly settlesText?: ReadonlyArray<string>
  readonly numbered?: ReadonlyArray<string>
  readonly madeValue?: ReadonlyArray<string>
  readonly ownKey?: ReadonlyArray<string>
  readonly claimsInPageOrder?: boolean
  readonly itemLabels?: {
    readonly item: string
    readonly besides: ReadonlyArray<string>
  }
  readonly native?: {
    readonly [slot: string]: (
      props: Record<string, unknown>,
      options: Record<string, unknown>,
      tag: string
    ) => Record<string, string | undefined>
  }
  readonly keyBy?: {
    readonly [slot: string]:
      | string
      | ((
          props: Record<string, unknown>,
          instance: PrimitiveInstance
        ) => string | undefined)
  }
  readonly yieldTo?: {
    readonly [slot: string]: ReadonlyArray<string>
  }
  readonly startsWithValue?: ReadonlyArray<string>
  readonly ownsControl?: string
  readonly joinsField?: ReadonlyArray<string>
  readonly ownParts?: {
    readonly [slot: string]: OwnPartsRule
  }
  readonly serverContent?: {
    readonly [slot: string]: (
      instance: PrimitiveInstance
    ) => View.Content<never>
  }
}

function createParts<
  P extends Primitive,
  const Tags extends { [S in SlotName<P>]?: string },
  const Optional extends { [S in SlotName<P>]?: string } = {},
>(
  primitive: P,
  tags: Tags,
  options: PartsOptions & { readonly optional?: Optional } = {}
): PartsComponentWith<P, Tags, Optional> {
  const features = options.features ?? []
  const base = schemaOf(primitive)
  const schema = {
    options: base.options,
    slots: Object.assign(
      {},
      base.slots,
      ...features.map((feature) =>
        Object.fromEntries(
          Object.entries(feature.slots).map(([slot, definition]) => [
            slot,
            (definition as { props?: Record<string, PropSpec> }).props ?? {},
          ])
        )
      )
    ) as Record<string, Record<string, PropSpec>>,
  }
  const name = options.name ?? pascal(primitive.name)
  const featureOf = new Map<string, Feature>(
    features.flatMap((feature) =>
      Object.keys(feature.slots).map((slot) => [slot, feature] as const)
    )
  )
  const callbacks = callbacksOf(schema.options)
  const madeValue = new Set(options.madeValue ?? [])
  const ownKey = new Set(options.ownKey ?? [])
  const onlyGiven = new Set(options.given ?? [])
  const slotCallbacks = Object.fromEntries(
    Object.entries(schema.slots).map(([slot, props]) => [
      slot,
      callbacksOf(props),
    ])
  )
  const slotEventOf = (slot: string, key: string) =>
    `${pascal(slot)}${eventOf(key)}`
  const eventNames = [
    ...callbacks.map(eventOf),
    ...Object.entries(slotCallbacks).flatMap(([slot, keys]) =>
      keys.map((key) => slotEventOf(slot, key))
    ),
  ]
  const keyed = new Set(
    Object.entries(schema.slots).flatMap(([slot, props]) =>
      Object.values(props).some((spec) => kindOf(spec) === "key") ? [slot] : []
    )
  )
  const ids = Object.fromEntries(
    Object.entries(schema.slots).map(([slot, props]) => [
      slot,
      Object.keys(props).filter((prop) => kindOf(props[prop]!) === "id"),
    ])
  )

  const Events: Schema.Codec<any, any> =
    eventNames.length === 0
      ? Schema.Never
      : UiSchema.TaggedEnum(
          Object.fromEntries(
            eventNames.map((event) => [
              event,
              { args: Schema.Array(Schema.Unknown) },
            ])
          )
        )

  function optionsOf(core: Core) {
    const options: Record<string, unknown> = {
      ...core.props,
      ...inField(core),
      id: core.id,
    }
    for (const key of callbacks) {
      if (onlyGiven.has(key) && typeof core.props?.[key] !== "function") {
        delete options[key]
        continue
      }
      options[key] = core.callbacks[key] ??= (...args: unknown[]) => {
        const result = (core.props?.[key] as Function | undefined)?.(...args)
        if (!(args[1] as { canceled?: boolean } | undefined)?.canceled) {
          core.emit?.(CoreMessage.Called({ name: eventOf(key), args }))
        }
        return result
      }
    }
    return options as OptionsOf<P>
  }

  function inField({ props, field }: Core): FieldProps {
    return {
      ...(props?.name === undefined && field?.name !== undefined && !props?.group
        ? { name: field.name }
        : {}),
      ...(field?.disabled ? { disabled: true } : {}),
    }
  }

  function applyOptions(core: Core, options: OptionsOf<P>) {
    core.applying = true
    try {
      core.instance?.setOptions(options)
    } finally {
      core.applying = false
    }
  }

  function instanceOf(core: Core, props: object, id: string) {
    if (!core.instance) {
      core.props = props as Record<string, unknown>
      core.id = id
      noteEarlyText()
      const options = optionsOf(core)
      const made = unwatched(() => primitive(options))
      core.instance = made
      if (made.derives && made.preview(options)) {
        applyOptions(core, options)
      }
    } else if (core.props !== props) {
      core.props = props as Record<string, unknown>
      applyOptions(core, optionsOf(core))
    }
    return core.instance as ReturnType<P>
  }

  function slotProps(
    instance: PrimitiveInstance,
    slot: string,
    given: Record<string, unknown> | undefined,
    unique: (prop: string, key: string | undefined) => string,
    core: Core,
    nth?: string
  ) {
    const props: Record<string, unknown> = { ...given }
    for (const prop of slotCallbacks[slot] ?? []) {
      const own = props[prop]
      const spec = schema.slots[slot]![prop]!
      if (typeof own !== "function" && (isAction(spec) || own != null)) {
        continue
      }
      const name = `${slot}\u0000${prop}`
      let wrapped = core.slotCallbacks.get(name)
      if (!wrapped) {
        core.slotCallbacks.set(name, (wrapped = new WeakMap()))
      }
      const fn = (own as ((...args: unknown[]) => unknown) | undefined) ?? none
      let byValue = wrapped.get(fn)
      if (!byValue) {
        wrapped.set(fn, (byValue = new Map()))
      }
      const value = props.value
      let callback = byValue.get(value)
      if (!callback) {
        const event = slotEventOf(slot, prop)
        callback = (...args: unknown[]) => {
          const result =
            fn === none
              ? undefined
              : (fn as (...a: unknown[]) => unknown)(...args)
          if (!(args[1] as { canceled?: boolean } | undefined)?.canceled) {
            core.emit?.(
              CoreMessage.Called({
                name: event,
                args,
                ...(value !== undefined && { value }),
              })
            )
          }
          return result
        }
        byValue.set(value, callback)
      }
      props[prop] = callback
    }
    if (keyed.has(slot) && "value" in props) {
      props.id = (instance.api as ListApi).internal.keyOf(props.value)
    }
    if (madeValue.has(slot)) {
      if (props.value == null && nth !== undefined) {
        props.value = nth
      }
      return props
    }
    const key =
      (props.id as string | undefined) ??
      (props.value == null ? nth : String(props.value))
    if (nth !== undefined && options.numbered?.includes(slot)) {
      props.id = nth
    }
    for (const prop of ids[slot] ?? []) {
      if (props[prop] === undefined) {
        props[prop] = unique(slot, key)
      }
    }
    return props
  }

  const made = (options as { made?: Array<[Set<Feature>, unknown]> }).made ?? []
  const withFeatures = (...more: ReadonlyArray<Feature>) => {
    const optional: Record<string, string> = options.optional ?? {}
    for (const feature of more) {
      if (!Object.keys(feature.slots).every((slot) => slot in optional)) {
        throw new Error(
          `${name}.with() got a feature whose parts aren't ${name}'s optional parts.`
        )
      }
    }
    const all = new Set([...features, ...more])
    if (all.size === features.length) {
      return called
    }
    const found = made.find(
      ([set]) => set.size === all.size && [...all].every((f) => set.has(f))
    )
    if (found) {
      return found[1]
    }
    const added = Object.fromEntries(
      Object.entries(optional).filter(([slot]) =>
        [...all].some((feature) => slot in feature.slots)
      )
    )
    const next = createParts(
      primitive,
      { ...tags, ...added } as Tags,
      {
        ...options,
        features: [...all],
        made,
      } as typeof options
    )
    made.push([all, next])
    return next
  }

  const component = Html.component({
    name,
    props: Opaque,
    model: CoreModel,
    message: CoreMessage,
    events: Events,
  }).make({
    init: () => ({ version: 0, core: new Core() }),
    update: ($, message) =>
      CoreMessage.match(message, {
        Rendered: ({ version }) =>
          version === $.model.version ? $.model : $.evolve({ version }),
        Called: ({ name, args, value }) =>
          $.emit({
            _tag: name,
            args,
            ...(value !== undefined && { value }),
          } as never) as never,
      }),
    subscriptions: ({ model, props }) => [
      Subscription.direct<Core, CoreMessage>(
        "ui-sdk",
        undefined,
        model.core,
        (_context, { emit }) => {
          const core = model.core
          const instance = core.instance
          if (!instance) {
            return () => {}
          }
          core.emit = (message) => emit(message)
          keep(instance)
          for (const [part, found] of core.watched) {
            follow(core, part, found)
          }
          if (core.whole === true) {
            core.whole = listenWhole(core, instance)
          }
          return () => {
            for (const found of core.watched.values()) {
              found.unsubscribe?.()
              found.unsubscribe = undefined
            }
            if (typeof core.whole === "function") {
              core.whole()
              core.whole = true
            }
            core.emit = undefined
            instance.destroy()
          }
        }
      ),
      Subscription.direct<Core, CoreMessage>(
        "ui-sdk-controller",
        keyOf(props.controller),
        model.core,
        () =>
          model.core.instance
            ? register(props.controller, model.core.instance)
            : () => {}
      ),
    ],
    parts: (p, model) => {
      startRender(model.core)
      rendering = passFor(model.core)
      const instance = instanceOf(
        model.core,
        p.props,
        `ui-sdk-${p.id("root")}`
      ) as unknown as PrimitiveInstance
      const unique = (slot: string, key: string | undefined) => p.id(slot, key)
      const partOf = (
        slot: string,
        props?: Record<string, unknown>,
        nth?: string
      ) => {
        const feature = featureOf.get(slot)
        if (feature) {
          instance.use(feature)
        }
        return instance.part(
          slot,
          slotProps(instance, slot, props, unique, model.core, nth) as never
        )
      }
      const highest = new Map<string, number>()
      const passes = new WeakMap<Pass, Placed>()
      const placedNow = () => {
        const pass = rendering ?? passFor(model.core)
        let found = passes.get(pass)
        if (!found) {
          passes.set(
            pass,
            (found = { run: pass.run, first: new Map(), next: new Map() })
          )
        } else if (found.run !== pass.run) {
          found.run = pass.run
          found.next = new Map(found.first)
        }
        return found
      }
      const place = (slot: string, by: number) => {
        const placed = placedNow()
        let before = placed.next.get(slot)
        if (before === undefined) {
          before = highest.get(slot) ?? 0
          placed.first.set(slot, before)
        }
        placed.next.set(slot, before + by)
        highest.set(slot, Math.max(highest.get(slot) ?? 0, before + by))
        return before
      }
      const placeOf = (slot: string, props?: Record<string, unknown>) => {
        if (
          (!ids[slot]?.length &&
            !madeValue.has(slot) &&
            !options.numbered?.includes(slot)) ||
          props?.id != null ||
          props?.value != null
        ) {
          return undefined
        }
        const before = place(slot, 1)
        model.core.recording?.placed.push(slot)
        return before === 0 ? undefined : `~${before}`
      }

      const rendered = new Map<string, Record<string, unknown> | undefined>()
      const asked = (slot: string, props?: Record<string, unknown>) => {
        const before = rendered.get(renderedKey(slot, props))
        return before ? { ...before, ...props } : props
      }

      type OwnElement = Parameters<Drawn["draw"]>[1]
      const drawnNow = (...drawn: ReadonlyArray<Drawn>) => {
        ;(rendering ?? passFor(model.core)).drawn.push(...drawn)
      }
      const ownPartsIn = new Map<string, object>()
      let drawsOwnParts = false
      const keyOfPart = ({ slot, props }: Pick<OwnPart, "slot" | "props">) =>
        renderedKey(slot, keyed(slot, props))
      const ownKeyOf = (part: OwnPart) =>
        `${model.core.id}:${keyOfPart(part)}`
      const ownPartsOf = (
        mount: unknown,
        rule: OwnPartsRule,
        props: Record<string, unknown>
      ): Drawn => ({
        mount,
        rule,
        claim: (view, claimed) =>
          rule
            .parts(props, {
              options: { ...p.props, ...inField(model.core) },
              get state() {
                return (parts as { readonly state: unknown }).state
              },
              get api() {
                return instance.api
              },
            })
            .filter((part) => {
              const key = keyOfPart(part)
              const inOtherView = (ownPartsIn.get(key) ?? view) !== view
              if (
                (mount === undefined && rendered.size > 0) ||
                inOtherView ||
                claimed.has(ownKeyOf(part)) ||
                rendered.has(key) ||
                (part.unless && rendered.has(keyOfPart(part.unless)))
              ) {
                return false
              }
              claimed.add(ownKeyOf(part))
              ownPartsIn.set(key, view)
              return true
            }),
        draw: (part, element) => {
          const place = parts[camel(part.slot)] as (
            element: OwnElement,
            props?: unknown
          ) => OwnElement
          drawsOwnParts = true
          try {
            return View.toNode(
              View.withFields(place(element, part.props), {
                elementKey: ownKeyOf(part),
              })
            )
          } finally {
            drawsOwnParts = false
          }
        },
      })

      const { joinsField } = options
      const join = (field: FieldProps | undefined) => {
        const before = inField(model.core)
        model.core.field = field
        const now = inField(model.core)
        if (before.name === now.name && before.disabled === now.disabled) {
          return false
        }
        applyOptions(model.core, optionsOf(model.core))
        return true
      }
      let viewDone = false
      let controlDrawn = false
      let fieldAround: FieldProps | undefined
      const controlIn = (field: FieldProps | undefined) => {
        if (viewDone) {
          if (field) {
            join(field)
          }
          return
        }
        controlDrawn = true
        fieldAround = field ?? fieldAround
      }
      if (joinsField) {
        ;(rendering ?? passFor(model.core)).joinField = () => {
          viewDone = true
          const joined = controlDrawn && join(fieldAround)
          if (joined) {
            model.core.lazies.clear()
          }
          return joined
        }
      }

      const wholeRule = options.ownParts?.[wholeView]
      if (wholeRule) {
        drawnNow(ownPartsOf(undefined, wholeRule, {}))
      }

      const keyed = (slot: string, props?: Record<string, unknown>) => {
        const by = options.keyBy?.[slot]
        if (!by || props?.id != null) {
          return props
        }
        const id =
          typeof by === "function"
            ? by(props ?? {}, instance)
            : props?.[by] == null
              ? undefined
              : String(props[by])
        return id === undefined ? props : { ...props, id }
      }

      const read =
        (present: boolean) =>
        (slot: string, given?: Record<string, unknown>) => {
          const props = keyed(slot, given)
          const part = partOf(slot, asked(slot, props))
          const answer = present ? isPresent(part) : partState(part)
          const ask: Ask = { props: part.props, present, last: answer }
          const watch = watchPart(model.core, part)
          watch.asks.push(ask)
          record(model.core, part, watch, { ask })
          return present ? answer : tracked(ask, answer)
        }
      const lazyNode = (
        core: Core,
        key: unknown,
        h: unknown,
        fn: (h: unknown, parts: unknown, ...args: unknown[]) => unknown,
        args: ReadonlyArray<unknown>
      ) => {
        const before = core.lazies.get(key)
        let refreshing = false
        if (
          before &&
          before.round !== core.round &&
          before.fn === fn &&
          before.args.length === args.length &&
          before.args.every((arg, index) => arg === args[index]) &&
          (before.used.version === undefined ||
            before.used.version === renderVersion(instance)) &&
          [...before.used.parts].every(
            ([part, use]) =>
              core.watched.get(part) === use.watch &&
              use.watch.stamp === use.stamp
          )
        ) {
          const used = before.used
          for (const [part, use] of used.parts) {
            const watch = watchPart(core, part)
            watch.rendered ||= use.rendered
            watch.asks.push(...use.asks)
          }
          for (const [renderKey, props] of used.rendered) {
            rendered.set(renderKey, props)
          }
          for (const slot of used.placed) {
            place(slot, 1)
          }
          drawnNow(...used.drawn)
          before.round = core.round
          const outer = core.recording
          const inner: Recording["inner"] = []
          core.recording = { ...used, inner }
          try {
            for (const piece of used.inner) {
              inner.push({
                ...piece,
                node: lazyNode(
                  core,
                  piece.args.length === 0 ? piece.fn : piece.args[0],
                  h,
                  piece.fn as never,
                  piece.args
                ),
              })
            }
          } finally {
            core.recording = outer
          }
          let node = before.node
          for (let index = 0; index < inner.length; index++) {
            const was = used.inner[index]!.node
            const now = inner[index]!.node
            if (was !== now) {
              node = node === undefined ? undefined : swapNode(node, was, now)
            }
          }
          if (node !== undefined) {
            before.node = node
            before.used = { ...used, inner }
            return node
          }
          for (const slot of used.placed) {
            place(slot, -1)
          }
          refreshing = true
        }
        const outer = core.recording
        const used: Recording = {
          parts: new Map(),
          rendered: [],
          placed: [],
          drawn: [],
          version: undefined,
          inner: [],
        }
        core.recording = used
        let node: unknown
        try {
          node = View.toNode(fn(h, parts, ...args) as View.Content<never>)
        } finally {
          core.recording = outer
        }
        if (!before || before.round !== core.round || refreshing) {
          core.lazies.set(key, { fn, args, node, round: core.round, used })
        }
        return node
      }
      const parts: Record<string, unknown> = {
        instance,
        get api() {
          return instance.api
        },
        get state() {
          const core = model.core
          if (!core.whole) {
            core.whole = core.emit ? listenWhole(core, instance) : true
          }
          if (core.recording) {
            core.recording.version = renderVersion(instance)
          }
          return instance.get()
        },
        present: read(true),
        stateOf: read(false),
        lazy: (
          h: unknown,
          fn: (h: unknown, parts: unknown, ...args: unknown[]) => unknown,
          ...args: unknown[]
        ) => {
          const core = model.core
          const key = args.length === 0 ? fn : args[0]
          const outer = core.recording
          const node = lazyNode(core, key, h, fn, args)
          outer?.inner.push({ fn, args, node })
          return node
        },
      }
      const labels = options.itemLabels
      const labelsAhead = (view: AuthorView, keys: ReadonlySet<string>) => {
        const items: Array<Record<string, unknown>> = []
        const later: Array<Ahead> = []
        let forcing = 0
        const force = (entry: Ahead) => {
          forcing++
          try {
            entry.node = entry.run()
          } catch {
            entry.node = undefined
          } finally {
            forcing--
          }
          entry.done = true
        }
        const ahead: Record<string, unknown> = {
          instance,
          get api() {
            return instance.api
          },
          get state() {
            return instance.get()
          },
          present: () => true,
          stateOf: (_slot: string, props?: Record<string, unknown>) => ({
            ...props,
            segments: [
              {
                text: typeof props?.text === "string" ? props.text : "",
                match: false,
              },
            ],
          }),
          lazy: (
            h: unknown,
            fn: (h: unknown, parts: unknown, ...args: unknown[]) => unknown,
            ...args: unknown[]
          ) => {
            const run = () =>
              View.toNode(fn(h, ahead, ...args) as View.Content<never>)
            if (forcing > 0) {
              return run()
            }
            later.push({ run, node: undefined, done: false, read: false })
            return View.text(`${aheadMark}${later.length - 1}${aheadMark}`)
          },
        }
        type Marked = { attr: (name: string, value: string) => Marked }
        for (const slot in tags) {
          ahead[camel(slot)] = (
            builder: Marked,
            props?: Record<string, unknown>
          ) => {
            if (slot === labels?.item) {
              items.push(props ?? {})
              return builder.attr(readAhead, String(items.length))
            }
            return labels?.besides.includes(slot)
              ? builder.attr(readAhead, "")
              : builder
          }
        }
        const texts = new Map<string, string>()
        const laterText = (index: string, inItem: boolean) => {
          const entry = later[Number(index)]
          if (!entry) {
            return ""
          }
          if (!entry.done && inItem) {
            force(entry)
          }
          entry.read = true
          return entry.done ? textOf(entry.node, inItem) : ""
        }
        const textOf = (node: unknown, inItem: boolean): string => {
          if (!node || typeof node !== "object") {
            return ""
          }
          const { _tag, text, attrs, children } = node as {
            _tag?: string
            text?: string
            attrs?: Readonly<Record<string, string>>
            children?: ReadonlyArray<unknown>
          }
          if (_tag === "Text") {
            return (text ?? "")
              .split(aheadMark)
              .map((piece, index) =>
                index % 2 === 1 ? laterText(piece, inItem) : piece
              )
              .join("")
          }
          if (_tag !== "Element") {
            return ""
          }
          const mark = attrs?.[readAhead]
          const inside = (children ?? [])
            .map((child) => textOf(child, inItem || !!mark))
            .join("")
          if (mark) {
            texts.set(mark, inside)
          }
          const hidden = attrs?.["aria-hidden"]
          return mark === "" || (hidden !== undefined && hidden !== "false")
            ? ""
            : inside
        }
        let root: unknown
        try {
          root = View.toNode(view(ahead) as View.Content<never>)
        } catch {
          root = undefined
        }
        const keyOfItem = (instance.api as ListApi).internal.keyOf
        const found = () => {
          texts.clear()
          for (const entry of later) {
            entry.read = false
          }
          textOf(root, false)
          for (const entry of [...later]) {
            if (entry.done && !entry.read) {
              textOf(entry.node, false)
            }
          }
          return items.flatMap(({ value, label }, index) => {
            if (value === undefined || !keys.has(keyOfItem(value))) {
              return []
            }
            const shown =
              typeof label === "string"
                ? label
                : (texts.get(String(index + 1)) ?? "")
                    .replace(/\s+/g, " ")
                    .trim()
            return shown ? [{ value, label: shown }] : []
          })
        }
        let labelled = found()
        for (const entry of later) {
          if (
            [...keys].every((key) =>
              labelled.some(({ value }) => keyOfItem(value) === key)
            )
          ) {
            break
          }
          if (!entry.done) {
            force(entry)
            labelled = found()
          }
        }
        return labelled
      }
      if (labels) {
        ;(parts as Learner)[learn] = (view) => {
          const internal = (instance.api as LabelApi).internal
          if (
            !internal?.learnLabels ||
            (p.props as { items?: unknown }).items != null
          ) {
            return
          }
          const core = model.core
          const applying = core.applying
          core.applying = true
          try {
            internal.learnLabels((keys) => {
              let known = learned.get(instance)
              if (known?.view !== view) {
                learned.set(instance, (known = { view, keys: new Set() }))
              }
              const { keys: read } = known
              if (
                typeof document !== "undefined" &&
                [...keys].every((key) => read.has(key))
              ) {
                return []
              }
              const found = labelsAhead(view, keys)
              for (const { value } of found) {
                read.add(internal.keyOf(value))
              }
              return found
            })
          } finally {
            core.applying = applying
          }
        }
      }
      for (const slot in tags) {
        parts[camel(slot)] = p.part(
          (builder, given?: Record<string, unknown>) => {
            const props = keyed(slot, given)
            if (!drawsOwnParts) {
              rendered.set(renderedKey(slot, props), props)
              model.core.recording?.rendered.push([
                renderedKey(slot, props),
                props,
              ])
            }
            const part = partOf(slot, props, placeOf(slot, props))
            const watch = watchPart(model.core, part)
            watch.rendered = true
            record(model.core, part, watch, { rendered: true })
            const own = part.props
            const native = options.native?.[slot]
            const yielded = options.yieldTo?.[slot]
            const content = options.serverContent?.[slot]
            const text = options.textValue?.includes(slot)
            const shown = {
              settlesText: options.settlesText?.includes(slot) ?? false,
              value: options.startsWithValue?.includes(slot)
                ? "first"
                : slot === "form-input"
                  ? "default"
                  : undefined,
            } as Shown
            const target = targetOf(
              slot,
              own,
              p.props as Record<string, unknown>
            )
            const mount = BindPart({ part, shown, target })
            const joins = joinsField?.includes(slot)
            if (joins) {
              namedByComponent.add(mount)
            }
            if (options.ownsControl === slot) {
              fieldOf.set(mount, p.props)
            }
            const rule = options.ownParts?.[slot]
            if (rule) {
              const drawn = ownPartsOf(mount, rule, props ?? {})
              drawnNow(drawn)
              model.core.recording?.drawn.push(drawn)
            }
            const bound = builder
              .forward((node) => {
                const author = node.elementAttrs
                takeOwnId(part, author.id)
                if (joins) {
                  controlIn(
                    ownedBy(node)
                      .map((layer) => fieldOf.get(layer))
                      .find((field) => field !== undefined)
                  )
                }
                if (
                  options.claimsInPageOrder &&
                  typeof document === "undefined" &&
                  node.hooks === undefined
                ) {
                  return attrsWhenPlaced(View.build(node, []), () =>
                    mergeAttrs(author, partAttrs(part, own), yielded)
                  )
                }
                const namesItself =
                  options.ownsControl === slot &&
                  ownedBy(node).some((layer) => namedByComponent.has(layer))
                const given =
                  native && !namesItself
                    ? nativeAttrs(author, native(own, p.props, node.tag))
                    : undefined
                const attrs: Record<string, string | undefined> = {
                  ...given,
                  ...mergeAttrs(author, partAttrs(part, own), yielded),
                }
                const value = text ? p.props.value : undefined
                const start =
                  text && value === undefined && author.value == null
                    ? (p.props.defaultValue as string | undefined)
                    : undefined
                if (start !== undefined) {
                  attrs.value = start
                }
                if (shown.value === "first" && attrs.value !== undefined) {
                  const key = renderedKey(slot, props)
                  const { firstValues } = model.core
                  firstValues.set(key, firstValues.get(key) ?? attrs.value)
                  attrs.value = firstValues.get(key)
                }
                shown.author = author
                shown.native =
                  start === undefined ? given : { ...given, value: start }
                shown.props = own
                shown.yielded = yielded
                shown.attrs = { ...author, ...attrs }
                if (!content) {
                  const filled = withText(node, attrs)
                  if (value === undefined) {
                    return filled
                  }
                  return typeof document === "undefined"
                    ? filled.prop("value", value)
                    : filled.prop("defaultValue", value).prop("value", value)
                }
                if (typeof document === "undefined") {
                  const filled = node.attrs(attrs) as unknown as {
                    children: (content: View.Content<never>) => typeof node
                  }
                  return filled.children(content(instance))
                }
                keepServed(attrs.id)
                return node.attrs(attrs)
              })
              .forward((node) => (ownKey.has(slot) ? node.key(slot) : node))
              .onMount(mount)
            return target
              ? bound.forward((node) =>
                  builder
                    .attrs({ [homeAttr]: slot, hidden: "" })
                    .key(
                      `${homeAttr}:${model.core.id}:${slot}:${keyOf(target)}`
                    )
                    .on(relayed, () => undefined)
                    .onMount(PlacePart({ target }))
                    .children(node)
                )
              : bound
          }
        )
      }
      return parts as Parts<P, Tags>
    },
  })
  const called = new Proxy(component, {
    apply: (target, self, args: [unknown, { view: AuthorView }]) => {
      const [h, given] = args
      const view = withOwnParts(h, given.view)
      return Reflect.apply(target, self, [
        h,
        {
          ...given,
          view: options.itemLabels
            ? (parts: Learner) => {
                parts[learn]?.(given.view)
                return view(parts)
              }
            : view,
        },
      ])
    },
  })
  return Object.assign(called, {
    with: withFeatures,
  }) as unknown as PartsComponentWith<P, Tags, Optional>
}

class Connection {
  version = 0
  round = 0
  controller: object | undefined = undefined
  mounted = false
}

const ConnectionSlot = Schema.Null.pipe(
  Schema.decodeTo(
    Schema.declare(
      (value): value is Connection => value instanceof Connection,
      {
        identifier: "UiSdk.Connection",
      }
    ),
    SchemaTransformation.transform({
      decode: () => new Connection(),
      encode: () => null,
    })
  )
)

const ConnectionModel = Schema.Struct({
  version: Schema.Number,
  connection: ConnectionSlot,
})

const ConnectionMessage = UiSchema.TaggedEnum({
  Rendered: { version: Schema.Number },
})
type ConnectionMessage = typeof ConnectionMessage.Type

type ConnectedParts<
  P extends Primitive,
  Tags extends { [S in SlotName<P>]?: Readonly<Record<string, string>> },
> = {
  readonly instance: ReturnType<P> | undefined
  stateOf: <S extends SlotName<P>>(
    slot: S,
    props?: PropsOf<P, S>
  ) => StateOf<P, S> | undefined
} & {
  readonly [S in keyof Tags & SlotName<P> as Camel<S & string>]: View.Part<
    string,
    PartArgs<PropsOf<P, S>>
  >
}

type ConnectedComponent<
  P extends Primitive,
  Tags extends { [S in SlotName<P>]?: Readonly<Record<string, string>> },
> = Component.Headless<
  { readonly controller: object },
  never,
  ConnectedParts<P, Tags>,
  never,
  never,
  never
>

function createConnected<
  P extends Primitive,
  const Tags extends {
    [S in SlotName<P>]?: Readonly<Record<string, string>>
  },
>(
  primitive: P,
  tags: Tags,
  features: {
    readonly [S in keyof Tags & string]?: Feature<TypesOf<P>["api"]>
  } = {}
) {
  const schema = schemaOf(primitive)
  const ids = Object.fromEntries(
    Object.entries({
      ...schema.slots,
      ...Object.assign(
        {},
        ...Object.values(features as Record<string, Feature<any>>).map(
          (feature) =>
            Object.fromEntries(
              Object.entries(feature.slots).map(([slot, spec]) => [
                slot,
                (spec as { props?: object }).props ?? {},
              ])
            )
        )
      ),
    } as typeof schema.slots).map(([slot, props]) => [
      slot,
      Object.keys(props).filter((prop) => kindOf(props[prop]!) === "id"),
    ])
  )
  return Html.component({
    name: `${pascal(primitive.name)}Connected`,
    props: Opaque,
    model: ConnectionModel,
    message: ConnectionMessage,
  }).make({
    init: () => ({ version: 0, connection: new Connection() }),
    update: ($, message) =>
      message.version === $.model.version
        ? $.model
        : $.evolve({ version: message.version }),
    subscriptions: ({ model, props }) => [
      Subscription.direct<Connection, ConnectionMessage>(
        "ui-sdk-connected",
        [keyOf(props.controller), keyOf(props.instance)],
        model.connection,
        (_context, { emit }) => {
          const connection = model.connection
          const given = props.instance as PrimitiveInstance | undefined
          if (given) {
            connection.mounted = true
            const unsubscribe = given.subscribe(() =>
              emit(
                ConnectionMessage.Rendered({ version: ++connection.version })
              )
            )
            emit(ConnectionMessage.Rendered({ version: ++connection.version }))
            return () => {
              connection.mounted = false
              unsubscribe()
            }
          }
          const controller = props.controller as object | undefined
          if (!controller) {
            return () => {}
          }
          const entry = entryOf(controller)
          let unsubscribe: (() => void) | undefined
          const rendered = () =>
            emit(ConnectionMessage.Rendered({ version: ++connection.version }))
          const watch = () => {
            unsubscribe?.()
            unsubscribe = entry.instance?.subscribe(rendered)
            rendered()
          }
          connection.mounted = true
          entry.watchers.add(watch)
          watch()
          return () => {
            connection.mounted = false
            entry.watchers.delete(watch)
            unsubscribe?.()
          }
        }
      ),
    ],
    parts: (p, model) => {
      const connection = model.connection
      connection.round++
      rendering = passFor(connection)
      const given = p.props as {
        controller?: object
        instance?: PrimitiveInstance
      }
      connection.controller = given.controller
      const instance = !connection.mounted
        ? undefined
        : (given.instance ??
          (connection.controller
            ? controlled.get(connection.controller)?.instance
            : undefined))
      const partOf = (slot: string, given?: Record<string, unknown>) => {
        const props: Record<string, unknown> = { ...given }
        for (const prop of ids[slot] ?? []) {
          if (props[prop] === undefined) {
            props[prop] = p.id(slot)
          }
        }
        const feature = (features as Record<string, Feature<any> | undefined>)[
          slot
        ]
        if (feature) {
          instance!.use(feature)
        }
        return instance!.part(slot, props as never)
      }
      const rendered = new Map<string, Record<string, unknown> | undefined>()
      const asked = (slot: string, props?: Record<string, unknown>) => {
        const before = rendered.get(renderedKey(slot, props))
        return before ? { ...before, ...props } : props
      }

      const parts: Record<string, unknown> = {
        instance,
        stateOf: (slot: string, props?: Record<string, unknown>) =>
          instance ? partState(partOf(slot, asked(slot, props))) : undefined,
      }
      for (const slot in tags) {
        const fallback = tags[slot] as Record<string, string>
        parts[camel(slot)] = p.part(
          (builder, props?: Record<string, unknown>) => {
            if (!instance) {
              return builder.forward((node) =>
                node.attrs(
                  Object.fromEntries(
                    Object.entries(fallback).filter(
                      ([name]) => node.elementAttrs[name] == null
                    )
                  )
                )
              )
            }
            rendered.set(renderedKey(slot, props), props)
            const part = partOf(slot, props)
            const own = part.props
            const shown = {} as Shown
            return builder
              .forward((node) => {
                const author = node.elementAttrs
                takeOwnId(part, author.id)
                const attrs = mergeAttrs(author, partAttrs(part, own))
                shown.author = author
                shown.native = undefined
                shown.props = own
                shown.attrs = { ...author, ...attrs }
                return node.attrs(attrs)
              })
              .onMount(BindPart({ part, shown, target: undefined }))
          }
        )
      }
      return parts as ConnectedParts<P, Tags>
    },
  }) as unknown as ConnectedComponent<P, Tags>
}

function contents<
  Div extends { style(style: { readonly display: string }): Div },
>(h: {
  readonly div: {
    attrs(attributes: Readonly<Record<string, string | undefined>>): Div
  }
}) {
  return h.div.attrs({ role: "none" }).style({ display: "contents" })
}

export {
  type ConnectedComponent,
  type ConnectedParts,
  contents,
  controlAttrs,
  createConnected,
  createParts,
  type Parts,
  type PartsOf,
  type PartsComponent,
  type PartsComponentWith,
  type PartsEvents,
  type PartsOptions,
  type WithOptions,
  pascal,
}
