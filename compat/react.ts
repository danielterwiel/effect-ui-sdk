export interface Tree {
  readonly type: any
  readonly props: Record<string, any>
  readonly key: string | undefined
}

export const isTree = (value: unknown): value is Tree => value instanceof Made

class Made implements Tree {
  constructor(
    readonly type: any,
    readonly props: Record<string, any>,
    readonly key: string | undefined
  ) {}
}

export const Fragment = Symbol("Fragment")
export const StrictMode = Fragment

export const jsx = (type: unknown, props: Record<string, any> | null, key?: unknown): Tree =>
  new Made(type, props ?? {}, key === undefined ? undefined : String(key))

export const createElement = (type: unknown, given: Record<string, any> | null, ...children: Array<unknown>): Tree => {
  const { key, ...props } = given ?? {}
  return jsx(type, children.length === 0 ? props : { ...props, children: children.length === 1 ? children[0] : children }, key)
}

export const isValidElement = isTree

type Effected = { deps: ReadonlyArray<unknown> | undefined; clean: (() => void) | undefined }

export class Hooks {
  cells: Array<any> = []
  at = 0
  render: () => void = () => {}
  queued: Array<() => void> = []
  layout: Array<() => void> = []
  closed = false
  ids = 0
  close() {
    this.closed = true
    for (const cell of this.cells) (cell as Effected | undefined)?.clean?.()
  }
}

let current: Hooks | undefined
const waiting = new Set<Hooks>()

export const withHooks = <A>(hooks: Hooks, run: () => A): A => {
  const outer = current
  current = hooks
  hooks.at = 0
  try {
    return run()
  } finally {
    current = outer
    if (hooks.queued.length > 0) waiting.add(hooks)
    if (hooks.layout.length > 0) queueMicrotask(() => runLayoutEffects(hooks))
  }
}

const runLayoutEffects = (hooks: Hooks) => {
  for (const run of hooks.layout.splice(0)) if (!hooks.closed) run()
}

export const runEffects = (): boolean => {
  const due = [...waiting]
  waiting.clear()
  for (const hooks of due) {
    for (const run of hooks.queued.splice(0)) if (!hooks.closed) run()
  }
  return due.length > 0
}

const cell = <A>(make: (hooks: Hooks) => A): A => {
  const hooks = current
  if (hooks === undefined) throw new Error("A hook was called outside a component.")
  const index = hooks.at++
  return (hooks.cells[index] ??= make(hooks)) as A
}

const sameDeps = (a: ReadonlyArray<unknown> | undefined, b: ReadonlyArray<unknown> | undefined) =>
  a !== undefined && b !== undefined && a.length === b.length && a.every((value, index) => Object.is(value, b[index]))

export const useState = (initial: unknown) => {
  const state = cell((hooks) => {
    const made = {
      value: typeof initial === "function" ? initial() : initial,
      set: (next: unknown) => {
        const value = typeof next === "function" ? next(made.value) : next
        if (Object.is(value, made.value)) return
        made.value = value
        hooks.render()
      }
    }
    return made
  })
  return [state.value, state.set]
}

export const useRef = (initial: unknown) => cell(() => ({ current: initial }))

export const useMemo = (make: () => unknown, deps?: ReadonlyArray<unknown>) => {
  const memo = cell(() => ({ value: make(), deps }))
  if (!sameDeps(memo.deps, deps)) {
    memo.value = make()
    memo.deps = deps
  }
  return memo.value
}

export const useCallback = (fn: unknown, deps?: ReadonlyArray<unknown>) => useMemo(() => fn, deps)

const effectIn = (queue: "queued" | "layout") => (run: () => void | (() => void), deps?: ReadonlyArray<unknown>) => {
  const hooks = current!
  const effect = cell((): Effected & { ran: boolean } => ({ deps: undefined, clean: undefined, ran: false }))
  if (effect.ran && sameDeps(effect.deps, deps)) return
  effect.ran = true
  effect.deps = deps
  hooks[queue].push(() => {
    effect.clean?.()
    effect.clean = run() ?? undefined
  })
}

export const useEffect = effectIn("queued")

export const useLayoutEffect = effectIn("layout")

const pause = () => new Promise<void>((resolve) => setTimeout(resolve, 0))

export const flush = async () => {
  for (let quiet = 0; quiet < 4; ) {
    await pause()
    quiet = runEffects() ? 0 : quiet + 1
  }
}

export const act = async (run: () => unknown) => {
  const result = await run()
  await flush()
  return result
}

export default {
  Fragment, StrictMode, createElement, isValidElement, useState, useRef, useMemo, useCallback, useEffect, useLayoutEffect, act
}
