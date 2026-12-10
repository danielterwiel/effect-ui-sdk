// @vitest-environment jsdom
import * as React from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, expect, test } from "vitest"
import { Tree, TreeGroup, TreeItem, TreeItemLabel } from "../src/tree"

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })
Element.prototype.getAnimations ??= () => []

let root: Root | undefined
afterEach(async () => {
  await React.act(async () => root?.unmount())
  root = undefined
  document.body.replaceChildren()
})

function StyledGroup(props: React.ComponentProps<typeof TreeGroup>) {
  return <TreeGroup {...props} className="styled-group" />
}

async function render(expanded: string[], show = true) {
  root ??= createRoot(document.body.appendChild(document.createElement("div")))
  await React.act(async () =>
    root!.render(
      <Tree aria-label="Files" defaultExpanded={expanded}>
        <TreeItem value="src">
          <TreeItemLabel>src</TreeItemLabel>
          {show && (
            <StyledGroup>
              <TreeItem value="index">
                <TreeItemLabel>index.ts</TreeItemLabel>
              </TreeItem>
            </StyledGroup>
          )}
        </TreeItem>
      </Tree>
    )
  )
  return document.querySelector('[role="treeitem"]')!
}


test("an item whose wrapped group goes away is a leaf again", async () => {
  await render(["src"])
  const item = await render(["src"], false)
  expect(item.hasAttribute("aria-expanded")).toBe(false)
})
