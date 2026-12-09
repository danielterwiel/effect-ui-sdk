import type { OracleSuite, Step } from "./kit/types.ts"

const click = (id: string): Step => ({ type: "click", target: `[data-testid=${id}]` })

export const suite: OracleSuite = {
  scenarios: [
    { name: "collapsible opens and closes", subject: "collapsible", steps: [click("trigger"), click("trigger")] },
    {
      name: "collapsible by keyboard",
      subject: "collapsible",
      steps: [{ type: "focus", target: "[data-testid=trigger]" }, { type: "key", key: "Enter" }, { type: "key", key: "Space" }]
    }
  ],
  generated: [
    {
      name: "collapsible, random clicks and keys",
      subject: "collapsible",
      alphabet: [click("trigger"), { type: "key", key: "Tab" }, { type: "key", key: "Enter" }, { type: "key", key: "Space" }],
      sequences: 10,
      maxLength: 8
    }
  ],
  ignore: []
}
