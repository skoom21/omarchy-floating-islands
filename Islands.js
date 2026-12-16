// Pure geometry and settings for the floating islands, kept apart from
// Bar.qml so the part that differs from upstream stays small and testable
// (tests/islands.test.js).

// What shell.json's bar.islands may set, with the range each is held to.
// Lengths are in the shell's own units, scaled by Style.space() in Bar.qml.
var LIMITS = {
  gap: { fallback: 7, min: 0, max: 40 },
  padding: { fallback: 12, min: 0, max: 40 },
  scale: { fallback: 1.1, min: 1, max: 2 },
  // Negative for a full capsule.
  radius: { fallback: -1, min: -1, max: 60 }
}

function number(value, limits) {
  if (typeof value !== "number" || !isFinite(value)) return limits.fallback
  return Math.max(limits.min, Math.min(limits.max, value))
}

// The bar config's `islands` object with every value present and in range.
// Anything missing or malformed falls back to the default.
function settings(barConfig) {
  var given = barConfig && typeof barConfig === "object" ? barConfig.islands : null
  if (!given || typeof given !== "object" || Array.isArray(given)) given = {}
  var out = {}
  for (var key in LIMITS) out[key] = number(given[key], LIMITS[key])
  return out
}

// How thick an island is across the bar.
function islandThickness(barSize, scale) {
  return Math.round(barSize * scale)
}

// How much of the screen edge the bar takes: the island and the gap on both
// sides of it. Popups, toasts, tiled windows and drag and drop clear the bar
// by this.
function reservedThickness(barSize, scale, gap) {
  return islandThickness(barSize, scale) + gap * 2
}

// Corner radius for an island, never more than a full capsule.
function cornerRadius(radius, width, height) {
  var capsule = Math.min(width, height) / 2
  return radius < 0 ? capsule : Math.min(radius, capsule)
}
