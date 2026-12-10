import { definePrimitive } from "@ui-sdk/core"
import { Schema } from "effect"
import { Html } from "effect/ui/html"
import { mountProduction } from "effect-ui-harness/production.ts"
import { expect, test } from "vitest"
import { createParts } from "../src/primitive.ts"

type Card = { id: string; column: string }

const board = definePrimitive({
  name: "derived-state",
  state: (_options: {}) => ({ cards: [] as Card[], title: "" }),
  api: ({ store }) => ({
    add: (card: Card) => store.set({ cards: [...store.get().cards, card] }),
    rename: (title: string) => store.set({ title }),
  }),
  slots: (slot) => ({
    column: slot<{ value: string }, { cards: Card[] }>({
      props: { value: "string" },
      state: (state, { key }) => ({
        cards: state.cards.filter((card) => card.column === key),
      }),
    }),
  }),
})

const Board = createParts(board, { column: "div" })

const pageOf = (view: (h: Html.H<never>) => never) =>
  Html.component({ name: "Page", model: Schema.Null, message: Schema.Never }).make({
    init: () => null,
    update: ($) => $.model,
    view,
  })

const settled = () => new Promise<void>((resolve) => setTimeout(resolve, 20))

test("state derived as a new array renders once per change to its items", async () => {
  let handle: ReturnType<typeof board> | undefined
  let renders = 0
  const { container, unmount } = await mountProduction(
    pageOf(
      (h) =>
        Board(h, {
          view: (parts) => {
            handle = parts.instance
            renders++
            return parts
              .column(h.div, { value: "todo" })
              .children(parts.stateOf("column", { value: "todo" }).cards.map((card) => card.id).join(","))
          },
        }) as never
    ),
    {}
  )
  expect(renders).toBe(1)

  handle!.api.add({ id: "a", column: "todo" })
  await settled()
  expect(container.textContent).toBe("a")
  expect(renders).toBe(2)

  handle!.api.add({ id: "b", column: "done" })
  await settled()
  handle!.api.rename("Sprint")
  await settled()
  expect(renders).toBe(2)
  await unmount()
})

type Point = { x: number }

const plot = definePrimitive({
  name: "derived-objects",
  state: (_options: {}) => ({ x: 0, title: "" }),
  api: ({ store }) => ({
    move: (x: number) => store.set({ x }),
    rename: (title: string) => store.set({ title }),
  }),
  slots: (slot) => ({
    marker: slot<{}, { point: Point; points: Point[] }>({
      state: (state) => ({ point: { x: state.x }, points: [{ x: state.x }] }),
    }),
  }),
})

const Plot = createParts(plot, { marker: "div" })

test("state derived as new objects renders once per change to their values", async () => {
  let plotHandle: ReturnType<typeof plot> | undefined
  let markerRenders = 0
  const { container, unmount } = await mountProduction(
    pageOf(
      (h) =>
        Plot(h, {
          view: (parts) => {
            plotHandle = parts.instance
            markerRenders++
            const state = parts.stateOf("marker")
            return parts.marker(h.div).children(`${state.point.x},${state.points[0]!.x}`)
          },
        }) as never
    ),
    {}
  )
  expect(container.textContent).toBe("0,0")
  expect(markerRenders).toBe(1)

  plotHandle!.api.move(4)
  await settled()
  expect(container.textContent).toBe("4,4")
  expect(markerRenders).toBe(2)

  plotHandle!.api.rename("Sprint")
  await settled()
  expect(markerRenders).toBe(2)
  await unmount()
})

type GraphNode = { x: number; self?: GraphNode }

const graph = definePrimitive({
  name: "derived-cycles",
  state: (_options: {}) => ({ x: 0, title: "" }),
  api: ({ store }) => ({
    move: (x: number) => store.set({ x }),
    rename: (title: string) => store.set({ title }),
  }),
  slots: (slot) => ({
    node: slot<{}, { node: GraphNode }>({
      state: (state) => {
        const node: GraphNode = { x: state.x }
        node.self = node
        return { node }
      },
    }),
  }),
})

const Graph = createParts(graph, { node: "div" })

test("state derived as new cyclic objects renders once per change, without overflowing", async () => {
  let graphHandle: ReturnType<typeof graph> | undefined
  let nodeRenders = 0
  const { container, unmount } = await mountProduction(
    pageOf(
      (h) =>
        Graph(h, {
          view: (parts) => {
            graphHandle = parts.instance
            nodeRenders++
            return parts.node(h.div).children(String(parts.stateOf("node").node.self!.x))
          },
        }) as never
    ),
    {}
  )
  expect(container.textContent).toBe("0")
  expect(nodeRenders).toBe(1)

  graphHandle!.api.move(3)
  await settled()
  expect(container.textContent).toBe("3")
  expect(nodeRenders).toBe(2)

  graphHandle!.api.rename("Sprint")
  await settled()
  expect(nodeRenders).toBe(2)
  await unmount()
})
