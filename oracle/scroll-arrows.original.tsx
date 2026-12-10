import {
  Select,
  SelectContent,
  SelectItem,
  SelectList,
  SelectScrollDownArrow,
  SelectScrollUpArrow,
  SelectTrigger,
  SelectValue
} from "@ui-sdk/react/select"
import { flushSync } from "react-dom"
import { createRoot } from "react-dom/client"
import type { Subject } from "./kit/types.ts"
import { commands, numbers, styled } from "./scroll-arrows.ts"

export const scrollArrows: Subject = ({ root }) => {
  const unstyled = styled()
  const reactRoot = createRoot(root)
  flushSync(() => {
    reactRoot.render(
      <div>
        <Select defaultValue="Item 1">
          <SelectTrigger aria-label="Number" data-testid="trigger">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectScrollUpArrow data-testid="up">Up</SelectScrollUpArrow>
            <SelectList>
              {numbers.map((value) => (
                <SelectItem key={value} value={value}>
                  {value}
                </SelectItem>
              ))}
            </SelectList>
            <SelectScrollDownArrow data-testid="down">Down</SelectScrollDownArrow>
          </SelectContent>
        </Select>
      </div>
    )
  })
  return {
    commands,
    unmount: () => {
      reactRoot.unmount()
      unstyled()
    }
  }
}
