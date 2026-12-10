import { View } from "effect/ui"

type OwnPart = {
  readonly slot: string
  readonly tag?: "input" | "textarea" | "button"
  readonly props?: Readonly<Record<string, unknown>>
  readonly takes?: ReadonlyArray<string>
  readonly unless?: Pick<OwnPart, "slot" | "props">
}

type OwnPartsRule = {
  readonly at: "after" | "inside" | "end"
  readonly parts: (
    props: Readonly<Record<string, unknown>>,
    component: {
      readonly options: Readonly<Record<string, unknown>>
      readonly state: unknown
      readonly api: unknown
    }
  ) => ReadonlyArray<OwnPart>
}

const wholeView = "*"

type Builder = View.ElementBuilder<any, any, any, any>
type Node = View.Node<any, any>
type Element = View.Element<any, any>
type Helpers = Readonly<
  Record<
    "input" | "textarea" | "button" | "span",
    Builder & {
      attrs(attributes: Readonly<Record<string, string>>): Builder
    }
  >
>

type Drawn = {
  readonly mount: unknown
  readonly rule: OwnPartsRule
  readonly claim: (
    view: object,
    claimed: Set<string>
  ) => ReadonlyArray<OwnPart>
  readonly draw: (part: OwnPart, element: Builder) => Node
}

type ByMount = ReadonlyMap<unknown, Drawn>

const byMountOf = (drawn: Iterable<Drawn>): ByMount =>
  new Map([...drawn].map((each) => [each.mount, each]))

const heldBy = (node: Element, byMount: ByMount) =>
  (node.owned ?? []).flatMap((layer) => {
    const each = layer.mount && byMount.get(layer.mount)
    return each ? [each] : []
  })

const byPlace = (a: Drawn, b: Drawn) =>
  order.indexOf(a.rule.at) - order.indexOf(b.rule.at)

const around = (h: Helpers, nodes: ReadonlyArray<Node>): Element =>
  View.build(
    h.span.attrs({ role: "none", style: "display: contents" }),
    nodes as ReadonlyArray<never>
  )

const after = (
  slot: string,
  takes: ReadonlyArray<string> = []
): OwnPartsRule => ({
  at: "after",
  parts: (props) => [
    {
      slot,
      props: Object.fromEntries(
        takes.flatMap((name) =>
          props[name] === undefined ? [] : [[name, props[name]]]
        )
      ),
    },
  ],
})

const inside = (slot: string): OwnPartsRule => ({
  at: "inside",
  parts: () => [{ slot }],
})

const formParts: OwnPartsRule = {
  at: "end",
  parts: (_props, component) => [
    { slot: "form-input", tag: "textarea" },
    ...(component.options.multiple && component.state
      ? (
          component.api as {
            internal: { serialized: () => ReadonlyArray<string> }
          }
        ).internal
          .serialized()
          .map((value) => ({
            slot: "value-input",
            props: { id: value, value },
            unless: { slot: "form-input" },
          }))
      : []),
  ],
}

const pickerParts: Readonly<Record<string, OwnPartsRule>> = {
  [wholeView]: {
    ...formParts,
    parts: (props, component) =>
      component.options.name ? formParts.parts(props, component) : [],
  },
  label: formParts,
  trigger: formParts,
  input: formParts,
  value: formParts,
  content: formParts,
}

function placedIn(root: Node, drawn: ReadonlyArray<Drawn>) {
  const placed = new Set<Drawn>()
  const byMount = byMountOf(drawn)
  let holdsComponents = false
  const visit = (node: Node) => {
    if (placed.size === drawn.length) {
      return
    }
    if (node._tag === "Child") {
      holdsComponents = true
      for (const name in node.slots) {
        View.children([node.slots[name]]).forEach(visit)
      }
    } else if (node._tag === "Element") {
      heldBy(node, byMount).forEach((each) => placed.add(each))
      node.children.forEach(visit)
    }
  }
  visit(root)
  if (placed.size === 0 && !holdsComponents) {
    return new Set(drawn.filter((each) => each.mount === undefined))
  }
  return placed
}

const order = ["inside", "after", "end"]

function addOwnParts(
  view: object,
  drawn: ReadonlyArray<Drawn>,
  h: Helpers,
  content: View.Content<any, any>
): Node {
  const root = View.toNode(content)
  const placed = placedIn(root, drawn)
  const claimed = new Set<string>()
  const wanted = new Map<Drawn, ReadonlyArray<OwnPart>>()
  for (const each of [...placed].sort(byPlace)) {
    const parts = each.claim(view, claimed)
    if (parts.length > 0) {
      wanted.set(each, parts)
    }
  }
  if (wanted.size === 0) {
    return root
  }

  const draw = (each: Drawn, from: Element | undefined) => {
    const taken = new Set<string>()
    const nodes = wanted.get(each)!.map((part) => {
      const given = (part.takes ?? []).filter(
        (name) => from?.attrs[name] !== undefined
      )
      given.forEach((name) => taken.add(name))
      return each.draw(
        part,
        h[part.tag ?? "input"].attrs(
          Object.fromEntries(given.map((name) => [name, from!.attrs[name]!]))
        )
      )
    })
    return { nodes, taken }
  }

  const atEnd: Array<Node> = []
  if (
    root._tag === "Element" &&
    heldBy(root, byMountOf(drawn)).length === 0
  ) {
    for (const each of [...wanted.keys()]) {
      if (each.rule.at === "end") {
        atEnd.push(...draw(each, undefined).nodes)
        wanted.delete(each)
      }
    }
  }

  const wantedByMount = byMountOf(wanted.keys())

  const beside = (node: Node): ReadonlyArray<Node> => {
    if (node._tag === "Child") {
      return [inSlots(node)]
    }
    if (node._tag !== "Element") {
      return [node]
    }
    const after: Array<Node> = []
    let element = inChildren(node)
    for (const each of heldBy(node, wantedByMount).sort(byPlace)) {
      const { nodes, taken } = draw(each, element)
      if (taken.size > 0) {
        element = {
          ...element,
          attrs: Object.fromEntries(
            Object.entries(element.attrs).filter(([name]) => !taken.has(name))
          ),
        }
      }
      if (each.rule.at === "inside") {
        element = { ...element, children: [...element.children, ...nodes] }
      } else {
        after.push(...nodes)
      }
    }
    return [element, ...after]
  }

  const changed = (before: ReadonlyArray<Node>) => {
    const now = before.flatMap(beside)
    return now.length === before.length &&
      now.every((node, index) => node === before[index])
      ? undefined
      : now
  }

  const inChildren = (node: Element): Element => {
    const children = changed(node.children)
    return children ? { ...node, children } : node
  }

  const inSlots = (node: View.Child<any, any>): Node => {
    const slots = Object.entries(node.slots ?? {}).map(
      ([name, input]) =>
        [name, changed(View.children([input])) ?? input] as const
    )
    return slots.some(([name, input]) => input !== node.slots![name])
      ? { ...node, slots: Object.fromEntries(slots) }
      : node
  }

  const nodes = [
    ...beside(root),
    ...[...wanted.keys()]
      .filter((each) => each.mount === undefined)
      .flatMap((each) => draw(each, undefined).nodes),
  ]
  if (nodes.length > 1) {
    return around(h, nodes)
  }
  const only = nodes[0]!
  return atEnd.length > 0 && only._tag === "Element"
    ? { ...only, children: [...only.children, ...atEnd] }
    : only
}

export {
  addOwnParts,
  after,
  type Drawn,
  formParts,
  type Helpers,
  inside,
  type OwnPart,
  type OwnPartsRule,
  pickerParts,
  wholeView,
}
