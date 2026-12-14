#!/usr/bin/env node
/**
 * WCAG contrast check for the SDC restyle tokens.
 *
 * Reads the token values straight out of src/app/globals.css so the check
 * cannot drift from the stylesheet. Covers normal text, hover fills, active
 * (pressed) opacity, the focus ring, muted text on surface-2 and secondary
 * colours on every surface. Body text needs 4.5:1, large text/focus 3:1.
 * Run with: node scripts/check-contrast.mjs
 */
import { readFileSync } from "node:fs";

const css = readFileSync(new URL("../src/app/globals.css", import.meta.url), "utf8");

function declarations(block) {
  const out = {};
  for (const line of block.replace(/\/\*[\s\S]*?\*\//g, "").split(";")) {
    const match = line.match(/(--[\w-]+)\s*:\s*([^;]+)/);
    if (match) out[match[1]] = match[2].trim();
  }
  return out;
}

function blockFor(selector) {
  const match = css.match(new RegExp(`${selector}\\s*\\{([^{}]*)\\}`, "m"));
  if (!match) throw new Error(`Could not find CSS block for ${selector}`);
  return declarations(match[1]);
}

const raw = declarations(css.match(/@theme\s*\{([\s\S]*?)\n\}/)[1]);
const light = { ...raw, ...blockFor(":root,\\s*\\.theme-light") };
const dark = { ...raw, ...blockFor("\\.dark") };

function resolve(name, tokens, seen = new Set()) {
  const value = tokens[name];
  if (value === undefined) throw new Error(`Missing token ${name}`);
  const nested = value.match(/var\((--[\w-]+)\)/);
  if (!nested) return value;
  if (seen.has(nested[1])) throw new Error(`Cyclic token ${name}`);
  return resolve(nested[1], tokens, new Set([...seen, name]));
}

function channel(hex) {
  const value = hex.replace("#", "");
  if (!/^[\da-f]{6}$/i.test(value)) throw new Error(`Not a hex colour: ${hex}`);
  return value.match(/../g).map((part) => parseInt(part, 16) / 255);
}

function toHex(channels) {
  return `#${channels.map((c) => Math.round(c * 255).toString(16).padStart(2, "0")).join("")}`;
}

function luminance(hex) {
  const [r, g, b] = channel(hex).map((c) =>
    c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4,
  );
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a, b) {
  const x = luminance(a);
  const y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

/** Composite a translucent foreground over a backdrop (e.g. active:opacity-90). */
function over(fg, backdrop, alpha) {
  const front = channel(fg);
  const back = channel(backdrop);
  return toHex(front.map((c, i) => c * alpha + back[i] * (1 - alpha)));
}

// Normal body/large-text pairs.
const pairs = [
  ["text", "bg", 4.5],
  ["text", "surface", 4.5],
  ["text", "surface-2", 4.5],
  ["text-muted", "bg", 4.5],
  ["text-muted", "surface", 4.5],
  ["text-muted", "surface-2", 4.5], // muted copy on raised cards
  ["on-primary", "primary", 4.5],
  ["on-primary", "primary-hover", 4.5], // hover keeps white text legible
  ["primary-text", "bg", 4.5],
  ["primary-text", "surface", 4.5],
  ["primary-text", "surface-2", 4.5],
  ["primary-text", "primary-soft", 4.5],
  ["secondary", "bg", 4.5], // secondary on both neutral surfaces
  ["secondary", "surface", 4.5],
  ["secondary", "surface-2", 4.5],
  ["secondary", "secondary-soft", 4.5],
  ["text", "primary-soft", 4.5],
  ["text", "secondary-soft", 4.5],
  ...["open", "closing", "concluded", "cancelled"].flatMap((status) => [
    [`status-${status}`, `status-${status}-soft`, 4.5],
    [`status-${status}`, "surface", 4.5],
    [`status-${status}`, "bg", 4.5],
  ]),
];

let failures = 0;
function check(label, fg, bg, minimum) {
  const actual = contrast(fg, bg);
  const pass = actual >= minimum;
  if (!pass) failures += 1;
  console.log(`  ${pass ? "PASS" : "FAIL"}  ${label}: ${actual.toFixed(2)}:1 (need ${minimum}:1)`);
}

for (const [themeName, tokens] of [
  ["light", light],
  ["dark", dark],
]) {
  console.log(`\n${themeName}`);
  for (const [fgName, bgName, minimum] of pairs) {
    check(
      `${fgName} on ${bgName}`,
      resolve(`--${fgName}`, tokens),
      resolve(`--${bgName}`, tokens),
      minimum,
    );
  }

  // Pressed primary button: the whole control drops to 90% opacity over --bg.
  const page = resolve("--bg", tokens);
  const alpha = 0.9;
  const onPrimary = resolve("--on-primary", tokens);
  for (const fill of ["primary", "primary-hover"]) {
    check(
      `active:opacity-90 (${fill} fill, white text)`,
      over(onPrimary, page, alpha),
      over(resolve(`--${fill}`, tokens), page, alpha),
      4.5,
    );
  }

  // Focus ring is a non-text UI affordance: 3:1 against both neutral surfaces.
  for (const surface of ["bg", "surface"]) {
    check(
      `focus ring (${surface})`,
      resolve("--primary-text", tokens),
      resolve(`--${surface}`, tokens),
      3,
    );
  }

  // Large display headings keep the relaxed 3:1 threshold.
  check("large text (text on bg)", resolve("--text", tokens), page, 3);
}

console.log(
  failures ? `\n${failures} failing pair(s). Adjust tokens before shipping.` : "\nAll pairs pass.",
);
process.exitCode = failures ? 1 : 0;
