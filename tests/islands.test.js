// Run with: node --test tests/
const test = require("node:test")
const assert = require("node:assert")
const fs = require("node:fs")
const path = require("node:path")
const vm = require("node:vm")

const root = path.join(__dirname, "..")
const context = vm.createContext({})
vm.runInContext(fs.readFileSync(path.join(root, "Islands.js"), "utf8"), context)
const settings = config => JSON.parse(JSON.stringify(context.settings(config)))
const defaults = { gap: 7, padding: 12, scale: 1.1, radius: -1 }

test("missing or malformed settings use the defaults", () => {
  for (const config of [undefined, null, {}, { islands: null }, { islands: [] }, { islands: "big" }])
    assert.deepStrictEqual(settings(config), defaults)
  assert.deepStrictEqual(settings({ islands: { gap: "9", padding: NaN, scale: null, radius: {} } }), defaults)
})

test("settings are held to their range", () => {
  assert.deepStrictEqual(settings({ islands: { gap: -5, padding: 999, scale: 0, radius: 8 } }),
    { gap: 0, padding: 40, scale: 1, radius: 8 })
})

test("the reserved thickness covers the island and both gaps", () => {
  assert.strictEqual(context.islandThickness(26, 1.1), 29)
  assert.strictEqual(context.reservedThickness(26, 1.1, 7), 43)
  assert.strictEqual(context.reservedThickness(26, 1, 0), 26)
})

test("corners never pass a full capsule", () => {
  assert.strictEqual(context.cornerRadius(-1, 200, 30), 15)
  assert.strictEqual(context.cornerRadius(6, 200, 30), 6)
  assert.strictEqual(context.cornerRadius(60, 200, 30), 15)
  assert.strictEqual(context.cornerRadius(-1, 0, 30), 0)
})

// The shell silently falls back to the stock bar when a bar fails to load, and
// opens popups over a bar that doesn't say how thick it is.
test("Bar.qml answers what the shell asks of a bar", () => {
  const bar = fs.readFileSync(path.join(root, "Bar.qml"), "utf8")
  for (const member of ["property var screenBarSizes", "function barSizeFor(", "function cycleBackground(",
    "function drawn(", "function notePopoutCard(", "function popoutCardFor(", "function widgetSpans("])
    assert.ok(bar.includes(member), member)
})
