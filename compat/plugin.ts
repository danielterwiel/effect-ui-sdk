import { existsSync, readFileSync } from "node:fs"
import path from "node:path"
import type { Plugin } from "vite"
import { aliases } from "./families.ts"

const modules: Readonly<Record<string, string>> = {
  react: "react.ts",
  "react-dom": "react-dom.ts",
  "react-dom/client": "react-dom.ts",
  "react-dom/server": "react-dom.ts",
  "react/jsx-runtime": "jsx-runtime.ts",
  "react/jsx-dev-runtime": "jsx-runtime.ts",
  "../../core/test/after-mount": "../test/base/core/after-mount.ts",
  "../../core/test/fake-editor": "../test/base/core/fake-editor.ts"
}

const virtual = "\0react-names:"

interface Made {
  readonly name: string
  readonly primitive: string
  readonly from: string
  readonly tags: Readonly<Record<string, string>>
}

const closing = (text: string, from: number): number => {
  let depth = 1
  let at = from
  while (depth > 0 && at < text.length) {
    if ("([{".includes(text[at]!)) depth++
    if (")]}".includes(text[at]!)) depth--
    at++
  }
  return at
}

export const componentsIn = (source: string): ReadonlyArray<Made> =>
  [...source.matchAll(/const (\w+)(?::[^=]+)? = (?:\/\* @__PURE__ \*\/ )?createParts\(/g)].map((match) => {
    const start = match.index + match[0].length
    const body = source.slice(start, closing(source, start))
    const given = /^\s*(\w+)/.exec(body)![1]!
    const primitive = new RegExp(`const ${given} = (\\w+) as `).exec(source)?.[1] ?? given
    const imported = [...source.matchAll(/import \{([^}]*)\} from "([^"]+)"/g)].find(([, names]) =>
      names!.split(",").some((name) => name.trim().split(" as ").pop() === primitive)
    )
    const original = imported?.[1]!.split(",").map((name) => name.trim()).find((name) => name.split(" as ").pop() === primitive)
    return {
      name: match[1]!,
      primitive: original?.split(" as ")[0] ?? primitive,
      from: imported?.[2] ?? "@ui-sdk/core",
      tags: Object.fromEntries([...body.matchAll(/^\s*"?([\w-]+)"?:\s*"([a-z][a-z0-9]*)"/gm)].reverse().map(([, slot, tag]) => [slot, tag]))
    }
  })

export const reactNames = (declarations: string): ReadonlyArray<string> =>
  [...declarations.matchAll(/^export \{([^}]*)\}/gm)]
    .flatMap(([, names]) => names!.split(","))
    .map((name) => name.trim())
    .filter((name) => /^[A-Z]\w*$/.test(name))

const moduleFor = (root: string, name: string): string => {
  const source = readFileSync(path.join(root, "src", `${name}.ts`), "utf8")
  const declarations = path.join(root, "node_modules/@ui-sdk/react/dist", `${name}.d.ts`)
  const components = componentsIn(source)
  const own = JSON.stringify(path.join(root, "src", `${name}.ts`))
  if (components.length === 0 || !existsSync(declarations)) return `export * from ${own}`
  const familyOf = (exported: string) =>
    components.find((made) => made.name === aliases[exported]?.[0]) ??
    components.filter((made) => exported.startsWith(made.name)).sort((a, b) => b.name.length - a.name.length)[0]
  const names = reactNames(readFileSync(declarations, "utf8")).filter((exported) => familyOf(exported) !== undefined)
  return [
    `export * from ${own}`,
    `import * as adapter from ${own}`,
    ...components.map((made, index) => `import { ${made.primitive} as primitive${index} } from "${made.from}"`),
    `import { partOf, rootOf } from ${JSON.stringify(path.join(root, "compat/render.ts"))}`,
    `const features = Object.values(adapter).filter((value) => value && typeof value === "object" && value.slots && typeof value.slots === "object")`,
    ...components.map(
      (made, index) =>
        `const family${made.name} = { name: "${made.name}", component: adapter.${made.name}, connected: adapter.Connected${made.name}, primitive: primitive${index}, features: "with" in adapter.${made.name} ? features : [], tags: ${JSON.stringify(made.tags)} }`
    ),
    ...names.map((exported) => {
      const family = familyOf(exported)!
      const make = exported === family.name ? "rootOf" : "partOf"
      return `export const ${exported} = ${make}("${exported}", family${family.name})`
    })
  ].join("\n")
}

export const reactNamesPlugin = (root: string): Plugin => ({
  name: "react-names",
  enforce: "pre",
  resolveId(id, importer) {
    if (importer === undefined || !/\/test\/[^/]+\.test\.tsx$/.test(importer.split("?")[0]!)) return undefined
    const replaced = modules[id]
    if (replaced !== undefined) return path.join(root, "compat", replaced)
    if (id === "../../core/src/testing/input") return this.resolve("@ui-sdk/core/testing", importer)
    const source = /^\.\.\/src\/([\w-]+)$/.exec(id)
    return source === null ? undefined : `${virtual}${source[1]}`
  },
  load(id) {
    return id.startsWith(virtual) ? moduleFor(root, id.slice(virtual.length)) : undefined
  }
})
