import { differs, oracleProperty, pass } from "@tanstack/oracles"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { mountProduction } from "effect-ui-harness/production.ts"
import fc from "fast-check"
import { createDialogController, Dialog } from "../src/dialog.ts"
import { contents } from "../src/primitive.ts"

const withoutAnimations = (): Array<Animation> => []
Element.prototype.getAnimations ??= withoutAnimations

const settled = () => new Promise<void>((resolve) => setTimeout(resolve, 40))

const Message = UiSchema.TaggedEnum({ Counted: {}, Surrounded: {}, Hidden: {} })
const Model = Schema.Struct({ count: Schema.Number, around: Schema.Number, shown: Schema.Boolean })

interface Place {
  readonly container: boolean
  readonly inline: boolean
}

const mounted = async (place: Place) => {
  const target = document.body.appendChild(document.createElement("div"))
  const controller = createDialogController()
  const App = Html.component({ name: "ContainerLaw", model: Model, message: Message }).make({
    init: () => ({ count: 0, around: 0, shown: true }),
    update: ($, message) =>
      Message.match(message, {
        Counted: () => ({ ...$.model, count: $.model.count + 1 }),
        Surrounded: () => ({ ...$.model, around: $.model.around + 1 }),
        Hidden: () => ({ ...$.model, shown: false })
      }),
    view: (h, model) =>
      h.section
        .on("click", () => Message.Surrounded())
        .children(
          h.output.class("count").children(String(model.count)),
          h.output.class("around").children(String(model.around)),
          h.button
            .class("hide")
            .on("click", () => Message.Hidden())
            .children("Hide"),
          model.shown
            ? Dialog(h, {
                props: { controller, container: place.container ? target : null },
                view: (dialog) =>
                  contents(h).children(
                    dialog.trigger(h.button).children("Open"),
                    dialog.present("backdrop") ? dialog.backdrop(h.div) : null,
                    dialog.present("content")
                      ? dialog.content(h.div, place.inline ? { inline: true } : {}).children(
                          dialog.title(h.h2).children("Title"),
                          h.button
                            .class("handled")
                            .on("click", () => Message.Counted())
                            .children("Count"),
                          dialog.close(h.button).children("Close")
                        )
                      : null
                  )
              })
            : null
        )
  })
  const app = await mountProduction(App, {})
  await settled()
  return { target, controller, app }
}

const slots = (elements: Iterable<Element>): ReadonlyArray<string> =>
  Array.from(elements, (element) => element.getAttribute("data-slot") ?? element.localName).sort()

const recorded = async (observe: (checkpoint: string, value: unknown) => void, checkpoint: string, run: () => Promise<unknown>): Promise<void> => {
  let value: unknown
  try {
    value = await run()
  } catch (error) {
    value = `threw ${error instanceof Error ? error.message : String(error)}`
  }
  document.body.replaceChildren()
  observe(checkpoint, value)
}

interface Opening extends Place {
  readonly actions: ReadonlyArray<"open" | "close">
  readonly hiddenAtTheEnd: boolean
}

interface Where {
  readonly inContainer: ReadonlyArray<string>
  readonly inPlace: ReadonlyArray<string>
  readonly holders: ReadonlyArray<string>
}

const nowhere: Where = { inContainer: [], inPlace: [], holders: [] }

oracleProperty<Opening, ReadonlyArray<Where>>({
  id: "container.placement",
  law: {
    statement:
      "For every dialog, with or without a container, with content that is inline or not, and every sequence of opening and closing it: while it is open its backdrop and content are children of the container when there is one (the content only when it is not inline) and stay in the view otherwise; every part in the container has one hidden, empty element in the view that holds its place; closed, or no longer rendered, it leaves nothing in the container and no such element in the view.",
    authority:
      "@ui-sdk/react's popup parts, which render the backdrop and the content with createPortal into the container: the same parts are children of the container, for as long as the dialog is open.",
    limits:
      "One dialog, opened and closed through its controller, in jsdom without animations. Nothing about a popup inside a moved popup, a container that changes, or focus."
  },
  owns: ["src/portal.ts"],
  histories: {
    arbitrary: fc.record({
      container: fc.boolean(),
      inline: fc.boolean(),
      actions: fc.array(fc.constantFrom<"open" | "close">("open", "close"), { minLength: 1, maxLength: 5 }),
      hiddenAtTheEnd: fc.boolean()
    }),
    runs: 8,
    fixedSeeds: [1],
    fixed: [
      {
        name: "into a container, closed, opened again, then no longer rendered",
        history: { container: true, inline: false, actions: ["open", "close", "open"], hiddenAtTheEnd: true }
      },
      { name: "inline content with a container", history: { container: true, inline: true, actions: ["open"], hiddenAtTheEnd: false } }
    ]
  },
  model: (plan) => {
    const all = ["dialog-backdrop", "dialog-content"]
    const moved = plan.container ? (plan.inline ? ["dialog-backdrop"] : all) : []
    const open: Where = {
      inContainer: moved,
      inPlace: all.filter((slot) => !moved.includes(slot)),
      holders: moved.map((slot) => `${slot.slice("dialog-".length)}: hidden and empty`)
    }
    const seen = plan.actions.map((action) => (action === "open" ? open : nowhere))
    return plan.hiddenAtTheEnd ? [...seen, nowhere] : seen
  },
  driver: (plan, observe) =>
    recorded(observe, "after every step", async () => {
      const { target, controller, app } = await mounted(plan)
      const seen: Array<Where> = []
      const look = async () => {
        await settled()
        seen.push({
          inContainer: slots(target.children),
          inPlace: slots(app.container.querySelectorAll("[data-slot=dialog-backdrop], [data-slot=dialog-content]")),
          holders: Array.from(
            app.container.querySelectorAll<HTMLElement>("[data-ui-sdk-home]"),
            (holder) =>
              `${holder.getAttribute("data-ui-sdk-home")}: ${holder.hidden && holder.childNodes.length === 0 ? "hidden and empty" : "shown or filled"}`
          ).sort()
        })
      }
      for (const action of plan.actions) {
        void (action === "open" ? controller.open() : controller.close())
        await look()
      }
      if (plan.hiddenAtTheEnd) {
        app.container.querySelector<HTMLElement>(".hide")?.click()
        await look()
      }
      await app.unmount()
      return seen
    }),
  check: (_plan, observations, expected) => differs("after every step", "where the parts are", observations[0]?.value, expected) ?? pass,
  calibrations: [
    {
      name: "the content never left the view",
      law: "where the parts are",
      history: { fixed: "inline content with a container" },
      corrupt: (trace) => trace.map((each) => ({ ...each, value: [{ inContainer: [], inPlace: ["dialog-backdrop", "dialog-content"], holders: [] }] }))
    }
  ]
})

type Click = "handled inside" | "unhandled inside" | "outside"

interface Clicks extends Place {
  readonly clicks: ReadonlyArray<Click>
}

oracleProperty<Clicks, ReadonlyArray<string>>({
  id: "container.events",
  law: {
    statement:
      "For every open dialog, in a container or in place, and every sequence of clicks: a click on an element of the content that has a handler in the view runs that handler once and no other; a click inside the content that no element there handles, like a click in the view outside the dialog, runs the nearest handler around the dialog once.",
    authority:
      "React, whose events bubble from a portal through the component tree, and Effect UI, which gives an event to the nearest element with a handler for it: the same view behaves the same wherever its content is.",
    limits: "Clicks only, one dialog, jsdom. Nothing about events that do not bubble, or about preventDefault."
  },
  owns: ["src/portal.ts"],
  histories: {
    arbitrary: fc.record({
      container: fc.boolean(),
      inline: fc.constant(false),
      clicks: fc.array(fc.constantFrom<Click>("handled inside", "unhandled inside", "outside"), { minLength: 1, maxLength: 6 })
    }),
    runs: 8,
    fixedSeeds: [1],
    fixed: [
      {
        name: "each kind of click, into a container",
        history: { container: true, inline: false, clicks: ["handled inside", "unhandled inside", "outside", "handled inside"] }
      }
    ]
  },
  model: (plan) => {
    let handled = 0
    let around = 0
    return plan.clicks.map((click) => {
      if (click === "handled inside") {
        handled++
      } else {
        around++
      }
      return `handled ${handled}, around ${around}`
    })
  },
  driver: (plan, observe) =>
    recorded(observe, "after every click", async () => {
      const { target, controller, app } = await mounted(plan)
      void controller.open()
      await settled()
      const content = (plan.container ? target : app.container).querySelector("[data-slot=dialog-content]")
      const seen: Array<string> = []
      for (const click of plan.clicks) {
        const element =
          click === "handled inside"
            ? content?.querySelector<HTMLElement>(".handled")
            : click === "unhandled inside"
              ? content?.querySelector<HTMLElement>("h2")
              : app.container.querySelector<HTMLElement>(".count")
        if (!element) {
          throw new Error(`nothing to click for ${click}`)
        }
        element.click()
        await settled()
        seen.push(
          `handled ${app.container.querySelector(".count")?.textContent}, around ${app.container.querySelector(".around")?.textContent}`
        )
      }
      await app.unmount()
      return seen
    }),
  check: (_plan, observations, expected) => differs("after every click", "handlers run", observations[0]?.value, expected) ?? pass
})

type NestedClick = "handled in the inner dialog" | "unhandled in the inner dialog" | "handled in the outer dialog"

interface Nested {
  readonly innerContainer: "the same" | "its own" | "none"
  readonly clicks: ReadonlyArray<NestedClick>
}

interface NestedSeen {
  readonly inner: string
  readonly counts: ReadonlyArray<string>
}

const NestedMessage = UiSchema.TaggedEnum({ Inner: {}, Outer: {}, Surrounded: {} })
const NestedModel = Schema.Struct({ inner: Schema.Number, outer: Schema.Number, around: Schema.Number })

const nestedMounted = async (plan: Nested) => {
  const target = document.body.appendChild(document.createElement("div"))
  const own = document.body.appendChild(document.createElement("div"))
  const outer = createDialogController()
  const inner = createDialogController()
  const innerContainer = plan.innerContainer === "the same" ? target : plan.innerContainer === "its own" ? own : null
  const App = Html.component({ name: "NestedContainerLaw", model: NestedModel, message: NestedMessage }).make({
    init: () => ({ inner: 0, outer: 0, around: 0 }),
    update: ($, message) =>
      NestedMessage.match(message, {
        Inner: () => ({ ...$.model, inner: $.model.inner + 1 }),
        Outer: () => ({ ...$.model, outer: $.model.outer + 1 }),
        Surrounded: () => ({ ...$.model, around: $.model.around + 1 })
      }),
    view: (h, model) =>
      h.section
        .on("click", () => NestedMessage.Surrounded())
        .children(
          h.output.class("counts").children(`inner ${model.inner}, outer ${model.outer}, around ${model.around}`),
          Dialog(h, {
            key: "outer",
            props: { controller: outer, container: target },
            view: (dialog) =>
              contents(h).children(
                dialog.trigger(h.button).children("Open"),
                dialog.present("content")
                  ? dialog
                      .content(h.div)
                      .class("outer")
                      .children(
                        dialog.title(h.h2).children("Outer"),
                        h.button
                          .class("outer-handled")
                          .on("click", () => NestedMessage.Outer())
                          .children("Count"),
                        Dialog(h, {
                          key: "inner",
                          props: { controller: inner, container: innerContainer },
                          view: (nested) =>
                            contents(h).children(
                              nested.trigger(h.button).children("More"),
                              nested.present("content")
                                ? nested
                                    .content(h.div)
                                    .class("inner")
                                    .children(
                                      nested.title(h.h3).children("Inner"),
                                      h.button
                                        .class("inner-handled")
                                        .on("click", () => NestedMessage.Inner())
                                        .children("Count")
                                    )
                                : null
                            )
                        })
                      )
                  : null
              )
          })
        )
  })
  const app = await mountProduction(App, {})
  await settled()
  void outer.open()
  await settled()
  void inner.open()
  await settled()
  return { target, own, app }
}

oracleProperty<Nested, NestedSeen>({
  id: "container.nested",
  law: {
    statement:
      "For every dialog in a container that holds a second dialog, and every sequence of clicks: the inner dialog's content is a child of its own container when it names another one, and stays inside the outer dialog's content, and is shown there, when it names the same container or none; wherever it is, a click on an element with a handler in the view runs that handler once and no other, and a click that no element of the dialogs handles runs the nearest handler around the outer dialog once.",
    authority:
      "React, whose events bubble from a portal inside a portal through the component tree. Where the inner content is when it names the outer dialog's container differs from @ui-sdk/react, which makes it a child of that container (see the README's known differences).",
    limits: "Two levels, both dialogs open, clicks only, jsdom."
  },
  owns: ["src/portal.ts"],
  histories: {
    arbitrary: fc.record({
      innerContainer: fc.constantFrom<Nested["innerContainer"]>("the same", "its own", "none"),
      clicks: fc.array(
        fc.constantFrom<NestedClick>("handled in the inner dialog", "unhandled in the inner dialog", "handled in the outer dialog"),
        { minLength: 1, maxLength: 5 }
      )
    }),
    runs: 8,
    fixedSeeds: [1],
    fixed: [
      {
        name: "an inner dialog in its own container",
        history: {
          innerContainer: "its own",
          clicks: ["handled in the inner dialog", "unhandled in the inner dialog", "handled in the outer dialog"]
        }
      },
      {
        name: "an inner dialog that names the same container",
        history: { innerContainer: "the same", clicks: ["handled in the inner dialog", "unhandled in the inner dialog"] }
      }
    ]
  },
  model: (plan) => {
    const counts = { inner: 0, outer: 0, around: 0 }
    return {
      inner: plan.innerContainer === "its own" ? "a child of its own container" : "inside the outer content, in the outer container, shown",
      counts: plan.clicks.map((click) => {
        counts[click === "handled in the inner dialog" ? "inner" : click === "handled in the outer dialog" ? "outer" : "around"]++
        return `inner ${counts.inner}, outer ${counts.outer}, around ${counts.around}`
      })
    }
  },
  driver: (plan, observe) =>
    recorded(observe, "after every click", async () => {
      const { target, own, app } = await nestedMounted(plan)
      const outerContent = target.querySelector(":scope > .outer")
      const innerContent = document.querySelector(".inner")
      const inner =
        innerContent?.parentElement === own
          ? "a child of its own container"
          : innerContent && outerContent?.contains(innerContent)
            ? `inside the outer content, in the outer container, ${innerContent.closest("[hidden]") ? "hidden" : "shown"}`
            : `elsewhere: ${innerContent?.parentElement?.localName ?? "not in the page"}`
      const counts: Array<string> = []
      for (const click of plan.clicks) {
        const element =
          click === "handled in the inner dialog"
            ? innerContent?.querySelector<HTMLElement>(".inner-handled")
            : click === "unhandled in the inner dialog"
              ? innerContent?.querySelector<HTMLElement>("h3")
              : outerContent?.querySelector<HTMLElement>(".outer-handled")
        if (!element) {
          throw new Error(`nothing to click for ${click}`)
        }
        element.click()
        await settled()
        counts.push(app.container.querySelector(".counts")?.textContent ?? "no counts")
      }
      await app.unmount()
      return { inner, counts }
    }),
  check: (_plan, observations, expected) => differs("after every click", "nested dialogs", observations[0]?.value, expected) ?? pass
})
