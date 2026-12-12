// ha-* charter: no filled button. The popup's buttons are outlines on a see-through face; Save has an accent outline
// and accent text, Clear the same in red.
import assert from "node:assert/strict";
import { test } from "node:test";
import { NOW } from "./hass.mjs";
import { load } from "./load.mjs";

const { cards } = load({ now: NOW });
const css = cards["meal-card"].styles;
const rule = (sel) => css.match(new RegExp(`(?:^|[}\\s])${sel.replace(/[.()]/g, "\\$&")} \\{([^}]*)\\}`))?.[1] ?? "";

test("charter: no filled button in the popup", () => {
  for (const sel of [".eb", ".chip", ".act"]) {
    assert.match(rule(sel), /background: transparent/, sel);
    assert.match(rule(sel), /border: 1px solid color-mix\(in srgb, var\(--primary-text-color, #212121\) 18%, transparent\)/, sel);
  }
  for (const sel of [".chip", ".act"]) assert.match(rule(sel), /border-radius: 18px;\s+font-size: 13px; font-weight: 500/, sel);
  for (const sel of [".act.acc", ".act.danger"]) {
    assert.doesNotMatch(rule(sel), /background/, sel);
    assert.match(rule(sel), /60%, transparent\)/, sel);
  }
});
