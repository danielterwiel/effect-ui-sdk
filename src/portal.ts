type PopupTarget = Element | DocumentFragment

const relayed = "ui-sdk-relay"
const homeAttr = "data-ui-sdk-home"
const portaledSlots: ReadonlySet<string> = new Set([
  "backdrop",
  "content",
  "viewport",
  "region",
])

const relayNames = [
  relayed,
  "animationcancel",
  "animationend",
  "animationiteration",
  "animationstart",
  "auxclick",
  "beforeinput",
  "beforetoggle",
  "blur",
  "cancel",
  "change",
  "click",
  "close",
  "compositionend",
  "compositionstart",
  "compositionupdate",
  "contextmenu",
  "copy",
  "cut",
  "dblclick",
  "drag",
  "dragend",
  "dragenter",
  "dragleave",
  "dragover",
  "dragstart",
  "drop",
  "error",
  "focus",
  "focusin",
  "focusout",
  "gotpointercapture",
  "input",
  "invalid",
  "keydown",
  "keypress",
  "keyup",
  "load",
  "lostpointercapture",
  "mousedown",
  "mouseenter",
  "mouseleave",
  "mousemove",
  "mouseout",
  "mouseover",
  "mouseup",
  "paste",
  "pointercancel",
  "pointerdown",
  "pointerenter",
  "pointerleave",
  "pointermove",
  "pointerout",
  "pointerover",
  "pointerup",
  "reset",
  "scroll",
  "scrollend",
  "select",
  "submit",
  "toggle",
  "touchcancel",
  "touchend",
  "touchmove",
  "touchstart",
  "transitioncancel",
  "transitionend",
  "transitionrun",
  "transitionstart",
  "wheel",
] as const

type Relay = {
  readonly from: Event
  readonly trail: ReadonlyArray<EventTarget>
}

const relays = new WeakMap<Event, Relay>()

function ancestorsOf(node: Node) {
  const out: Array<EventTarget> = []
  let at: Node | null = node
  while (at) {
    out.push(at)
    at = at.parentNode ?? (at as Partial<ShadowRoot>).host ?? null
  }
  const view = node.ownerDocument?.defaultView
  if (view) {
    out.push(view)
  }
  return out
}

function copyOf(event: Event) {
  const Kind = event.constructor as new (
    type: string,
    init?: EventInit
  ) => Event
  try {
    return new Kind(relayed, event)
  } catch {
    return new Event(relayed)
  }
}

function relayFrom(el: Element, home: Element) {
  const forward = (event: Event) => {
    const inner = relays.get(event)
    const from = inner?.from ?? event
    const path = inner?.trail ?? event.composedPath()
    const at = path.indexOf(el)
    if (at === -1) {
      return
    }
    const trail = [...path.slice(0, at + 1), ...ancestorsOf(home)]
    const copy = copyOf(from)
    relays.set(copy, { from, trail })
    Object.defineProperties(copy, {
      type: { value: from.type },
      target: { value: path[0] ?? from.target },
      bubbles: { value: from.bubbles },
      composedPath: { value: () => trail },
      defaultPrevented: { get: () => from.defaultPrevented },
      preventDefault: { value: () => from.preventDefault() },
      stopPropagation: { value: () => from.stopPropagation() },
      stopImmediatePropagation: {
        value: () => from.stopImmediatePropagation(),
      },
    })
    home.dispatchEvent(copy)
  }
  for (const name of relayNames) {
    el.addEventListener(name, forward, true)
  }
  return () => {
    for (const name of relayNames) {
      el.removeEventListener(name, forward, true)
    }
  }
}

const viewportPart = '[data-slot$="-viewport"]'

function besideItsPlace(el: Element, home: HTMLElement, viewport: Element) {
  home.after(el)
  return () => {
    if (el.parentNode !== viewport) {
      return
    }
    if (home.isConnected) {
      home.append(el)
    } else {
      el.remove()
    }
  }
}

function shownInPlace(home: HTMLElement) {
  home.hidden = false
  home.style.display = "contents"
  return () => {
    home.hidden = true
    home.style.display = ""
  }
}

function placeIn(el: Element, target: PopupTarget) {
  const home = el.parentElement
  if (!home?.hasAttribute(homeAttr)) {
    return undefined
  }
  const around = home.parentElement
  if (around?.matches(viewportPart)) {
    return besideItsPlace(el, home, around)
  }
  if (target.contains(el) || around?.closest(`[${homeAttr}]`)) {
    return shownInPlace(home)
  }
  target.append(el)
  const unrelay = relayFrom(el, home)
  return () => {
    unrelay()
    if (el.parentNode !== target) {
      return
    }
    if (home.isConnected) {
      home.append(el)
    } else {
      el.remove()
    }
  }
}

function targetOf(
  slot: string,
  own: Record<string, unknown>,
  options: Record<string, unknown>
) {
  if (
    typeof document === "undefined" ||
    !portaledSlots.has(slot) ||
    own.inline
  ) {
    return undefined
  }
  const container = own.container ?? options.container
  return typeof container === "object" && container !== null
    ? (container as PopupTarget)
    : undefined
}

export { homeAttr, placeIn, type PopupTarget, relayed, targetOf }
