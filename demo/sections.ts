export const sectionFor = (root: HTMLElement, name: string): HTMLElement => {
  const section = document.createElement("section")
  section.dataset.demo = name
  section.style.cssText = "margin: 0 0 12px; padding: 8px; border: 1px solid #ccc; font: 14px/1.4 sans-serif"
  root.append(section)
  return section
}
