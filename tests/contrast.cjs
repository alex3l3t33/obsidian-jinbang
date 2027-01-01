const css = require("fs").readFileSync(require("node:path").join(__dirname, "..", "theme.css"), "utf8");
const { strict: assert } = require("assert");
const lum = (h) =>
  h.substring(1).match(/../g).reduce((a, c, i) => {
    const v = parseInt(c, 16) / 255;
    return a +
      (v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)) * [0.2126, 0.7152, 0.0722][i];
  }, 0);
const ratio = (x, y) => (Math.max(x, y) + .05) / (Math.min(x, y) + .05);
let blocks = [...css.matchAll(/body\.theme-(light|dark)(?:\:where\(\.sw-\w+\))? \{([^}]*)\}/g)];
assert.equal(blocks.length, 4);
for (const [i, b] of blocks.entries()) {
  const colors = Object.fromEntries(
    [...b[2].matchAll(/--sw-(\w+): (#[a-f0-9]{6})/gi)].map((m) => [m[1], lum(m[2])]),
  );
  let values = ["ink", "muted", "accent", "link"].flatMap((label) =>
    ["page", "panel", "card"].map((bg) => ratio(colors[label], colors[bg]))
  );
  values.push(ratio(colors.onbutton, colors.button));
  console.log(
    ["Daybreak", "Bloom", "Nightfall", "Aurora"][i],
    values.map((n) => n.toFixed(2)).join(" "),
    "minimum",
    Math.min(...values).toFixed(2),
  );
  assert(values.every((v) => v >= 4.5));
}
console.log("PASS 52 foreground and background pairs");
