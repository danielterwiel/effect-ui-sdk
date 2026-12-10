# Gap check: mutants against the laws

Written by `bun run gap` with @tanstack/oracles 0.0.1 (`oracle-gaps`), seed 1. A mutant is one small change to an owned source file; it is killed when a law rejects it and is a gap when no law does.

GATE 3: laws 4, models 4, mutants 52/109 = 47.7%; @tanstack/oracles 0.0.1; bun run gap

| Measure | Value |
| --- | --- |
| Source files mutated | `src/portal.ts` |
| Mutants | 109 |
| Killed by a law | 52 |
| Gaps | 57 |
| Score | 47.7% |
| Gaps: survived | 40 |
| Gaps: timeout | 1 |
| Gaps: unreached | 16 |

## Baseline

| Oracle file | Passed | Failed | Skipped |
| --- | --- | --- | --- |
| `laws/container.oracle.test.ts` | 26 | 0 | 0 |
| `laws/controlled.oracle.test.ts` | 14 | 0 | 0 |

## Gaps

| Mutant | Where | Class | Change | Detail |
| --- | --- | --- | --- | --- |
| `portal.ts:M5` | `src/portal.ts:99` in `ancestorsOf` | survived | `?.` to `.` (optional-chain) |  |
| `portal.ts:M6` | `src/portal.ts:100` in `ancestorsOf` | survived | `view` to `true` (if-true) |  |
| `portal.ts:M7` | `src/portal.ts:100` in `ancestorsOf` | survived | `view` to `false` (if-false) |  |
| `portal.ts:M8` | `src/portal.ts:101` in `ancestorsOf` | survived | `out.push(view)` to `;` (delete-call) |  |
| `portal.ts:M11` | `src/portal.ts:114` in `copyOf` | unreached | `new Event(relayed)` to `undefined` (return-undefined) |  |
| `portal.ts:M12` | `src/portal.ts:120` in `forward` | survived | `relays.get(event)` to `undefined` (value-undefined) |  |
| `portal.ts:M20` | `src/portal.ts:124` in `forward` | survived | `at === -1` to `false` (if-false) |  |
| `portal.ts:M26` | `src/portal.ts:129` in `forward` | survived | `relays.set(copy, { from, trail })` to `;` (delete-call) |  |
| `portal.ts:M27` | `src/portal.ts:129` in `forward` | survived | `from` to `(nothing)` (field-drop) |  |
| `portal.ts:M28` | `src/portal.ts:129` in `forward` | survived | `trail` to `(nothing)` (field-drop) |  |
| `portal.ts:M32` | `src/portal.ts:132` in `forward` | survived | `target: { value: path[0] ?? from.target }` to `(nothing)` (field-drop) |  |
| `portal.ts:M33` | `src/portal.ts:132` in `forward` | survived | `value: path[0] ?? from.target` to `(nothing)` (field-drop) |  |
| `portal.ts:M34` | `src/portal.ts:132` in `forward` | survived | `??` to `&&` (binary-swap) |  |
| `portal.ts:M35` | `src/portal.ts:133` in `forward` | survived | `bubbles: { value: from.bubbles }` to `(nothing)` (field-drop) |  |
| `portal.ts:M36` | `src/portal.ts:133` in `forward` | survived | `value: from.bubbles` to `(nothing)` (field-drop) |  |
| `portal.ts:M39` | `src/portal.ts:135` in `forward` | survived | `defaultPrevented: { get: () => from.defaultPrevented }` to `(nothing)` (field-drop) |  |
| `portal.ts:M40` | `src/portal.ts:135` in `get` | survived | `get: () => from.defaultPrevented` to `(nothing)` (field-drop) |  |
| `portal.ts:M41` | `src/portal.ts:136` in `forward` | survived | `preventDefault: { value: () => from.preventDefault() }` to `(nothing)` (field-drop) |  |
| `portal.ts:M42` | `src/portal.ts:136` in `value` | survived | `value: () => from.preventDefault()` to `(nothing)` (field-drop) |  |
| `portal.ts:M43` | `src/portal.ts:136` in `value` | unreached | `from.preventDefault()` to `undefined` (value-undefined) |  |
| `portal.ts:M44` | `src/portal.ts:137` in `forward` | survived | `stopPropagation: { value: () => from.stopPropagation() }` to `(nothing)` (field-drop) |  |
| `portal.ts:M45` | `src/portal.ts:137` in `value` | survived | `value: () => from.stopPropagation()` to `(nothing)` (field-drop) |  |
| `portal.ts:M46` | `src/portal.ts:137` in `value` | unreached | `from.stopPropagation()` to `undefined` (value-undefined) |  |
| `portal.ts:M47` | `src/portal.ts:138` in `forward` | survived | `stopImmediatePropagation: { value: () => from.stopImmediatePropagation(), }` to `(nothing)` (field-drop) |  |
| `portal.ts:M48` | `src/portal.ts:139` in `value` | survived | `value: () => from.stopImmediatePropagation()` to `(nothing)` (field-drop) |  |
| `portal.ts:M49` | `src/portal.ts:139` in `value` | unreached | `from.stopImmediatePropagation()` to `undefined` (value-undefined) |  |
| `portal.ts:M52` | `src/portal.ts:145` in `relayFrom` | survived | `true` to `false` (bool-flip) |  |
| `portal.ts:M53` | `src/portal.ts:147` in `relayFrom` | timeout | `() => { for (const name of relayNames) { el.removeEventListener(name, forward...` to `undefined` (return-undefined) | backstop |
| `portal.ts:M54` | `src/portal.ts:149` in `relayFrom` | survived | `el.removeEventListener(name, forward, true)` to `;` (delete-call) |  |
| `portal.ts:M55` | `src/portal.ts:149` in `relayFrom` | survived | `true` to `false` (bool-flip) |  |
| `portal.ts:M56` | `src/portal.ts:157` in `besideItsPlace` | unreached | `home.after(el)` to `;` (delete-call) |  |
| `portal.ts:M57` | `src/portal.ts:158` in `besideItsPlace` | unreached | `() => { if (el.parentNode !== viewport) { return } if (home.isConnected) { ho...` to `undefined` (return-undefined) |  |
| `portal.ts:M58` | `src/portal.ts:159` in `besideItsPlace` | unreached | `el.parentNode !== viewport` to `true` (if-true) |  |
| `portal.ts:M59` | `src/portal.ts:159` in `besideItsPlace` | unreached | `el.parentNode !== viewport` to `false` (if-false) |  |
| `portal.ts:M60` | `src/portal.ts:159` in `besideItsPlace` | unreached | `!==` to `===` (binary-swap) |  |
| `portal.ts:M61` | `src/portal.ts:162` in `besideItsPlace` | unreached | `home.isConnected` to `true` (if-true) |  |
| `portal.ts:M62` | `src/portal.ts:162` in `besideItsPlace` | unreached | `home.isConnected` to `false` (if-false) |  |
| `portal.ts:M63` | `src/portal.ts:163` in `besideItsPlace` | unreached | `home.append(el)` to `;` (delete-call) |  |
| `portal.ts:M64` | `src/portal.ts:165` in `besideItsPlace` | unreached | `el.remove()` to `;` (delete-call) |  |
| `portal.ts:M66` | `src/portal.ts:173` in `shownInPlace` | survived | `() => { home.hidden = true home.style.display = "" }` to `undefined` (return-undefined) |  |
| `portal.ts:M67` | `src/portal.ts:174` in `shownInPlace` | survived | `true` to `false` (bool-flip) |  |
| `portal.ts:M69` | `src/portal.ts:181` in `placeIn` | survived | `!home?.hasAttribute(homeAttr)` to `false` (if-false) |  |
| `portal.ts:M72` | `src/portal.ts:181` in `placeIn` | survived | `?.` to `.` (optional-chain) |  |
| `portal.ts:M74` | `src/portal.ts:185` in `placeIn` | survived | `around?.matches(viewportPart)` to `false` (if-false) |  |
| `portal.ts:M75` | `src/portal.ts:185` in `placeIn` | survived | `around?.matches(viewportPart)` to `undefined` (value-undefined) |  |
| `portal.ts:M76` | `src/portal.ts:185` in `placeIn` | survived | `?.` to `.` (optional-chain) |  |
| `portal.ts:M77` | `src/portal.ts:186` in `placeIn` | unreached | `besideItsPlace(el, home, around)` to `undefined` (return-undefined) |  |
| `portal.ts:M78` | `src/portal.ts:186` in `placeIn` | unreached | `besideItsPlace(el, home, around)` to `undefined` (value-undefined) |  |
| `portal.ts:M83` | `src/portal.ts:188` in `placeIn` | survived | `around?.closest('[${homeAttr}]')` to `undefined` (value-undefined) |  |
| `portal.ts:M84` | `src/portal.ts:188` in `placeIn` | survived | `?.` to `.` (optional-chain) |  |
| `portal.ts:M85` | `src/portal.ts:189` in `placeIn` | survived | `shownInPlace(home)` to `undefined` (return-undefined) |  |
| `portal.ts:M90` | `src/portal.ts:194` in `placeIn` | survived | `unrelay()` to `;` (delete-call) |  |
| `portal.ts:M92` | `src/portal.ts:195` in `placeIn` | survived | `el.parentNode !== target` to `false` (if-false) |  |
| `portal.ts:M94` | `src/portal.ts:198` in `placeIn` | survived | `home.isConnected` to `true` (if-true) |  |
| `portal.ts:M95` | `src/portal.ts:198` in `placeIn` | survived | `home.isConnected` to `false` (if-false) |  |
| `portal.ts:M97` | `src/portal.ts:201` in `placeIn` | unreached | `el.remove()` to `;` (delete-call) |  |
| `portal.ts:M107` | `src/portal.ts:219` in `targetOf` | survived | `&&` to `\|\|` (binary-swap) |  |
