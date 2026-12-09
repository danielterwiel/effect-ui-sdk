import { existsSync, readdirSync, readFileSync } from "node:fs"
import path from "node:path"
import { describe, expect, test } from "vitest"

// The package has no root entry, so a module without an `exports` entry can't
// be imported at all. Modules other modules import are internal and need none.
const packageDir = path.join(import.meta.dirname, "..")
const sourceDir = path.join(packageDir, "src")
const manifest = JSON.parse(
  readFileSync(path.join(packageDir, "package.json"), "utf8")
)
const original = JSON.parse(
  readFileSync(
    path.join(packageDir, "node_modules/@ui-sdk/react/package.json"),
    "utf8"
  )
)
const modules = readdirSync(sourceDir).filter((file) => /\.tsx?$/.test(file))
const nameOf = (file: string) => file.replace(/\.tsx?$/, "")
const moduleOf = (key: string) => (key === "." ? "index" : key.slice(2))

function importedByOthers() {
  const imported = new Set<string>()
  for (const file of modules) {
    const code = readFileSync(path.join(sourceDir, file), "utf8")
    for (const [, specifier] of code.matchAll(/from "\.\/([\w-]+)\.ts"/g)) {
      imported.add(specifier!)
    }
  }
  return imported
}

describe("package exports", () => {
  test("every module is exported or used by another module", () => {
    const exported = new Set(Object.keys(manifest.exports).map(moduleOf))
    const internal = importedByOthers()
    const unreachable = modules
      .map(nameOf)
      .filter((name) => !exported.has(name) && !internal.has(name))
    expect(
      unreachable,
      "modules with no exports entry that nothing imports"
    ).toEqual([])
  })

  test("every export points at a module, and the published map lists the same ones", () => {
    for (const [key, target] of Object.entries<
      string | { types: string; import: string }
    >(manifest.exports)) {
      if (typeof target === "string") {
        expect(existsSync(path.join(packageDir, target)), target).toBe(true)
        continue
      }
      expect(existsSync(path.join(packageDir, target.types)), target.types).toBe(
        true
      )
      expect(
        existsSync(path.join(packageDir, target.import)),
        target.import
      ).toBe(true)
      expect(
        existsSync(path.join(sourceDir, `${moduleOf(key)}.ts`)),
        `${key} has a source module`
      ).toBe(true)
    }
    expect(
      Object.keys(manifest.exports).filter(
        (key) => key !== "./package.json" && key !== "."
      )
    ).toEqual(
      Object.keys(original.exports).filter((key) => key !== "./package.json")
    )
  })
})
