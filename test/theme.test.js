import assert from "node:assert/strict";
import { test } from "node:test";
import { fromPalette, selectsThemectl } from "../theme.js";

const palette = {
  background: "#101010",
  foreground: "#f0f0f0",
  accent: "#aa00ff",
  accent_foreground: "#000000",
  surface: "#202020",
  border: "#303030",
  red: "#ff0000",
  green: "#00ff00",
  yellow: "#ffff00",
  magenta: "#ff00ff",
  cyan: "#00ffff",
};

test("fromPalette writes the core tables", () => {
  const flavor = fromPalette(palette);
  for (const table of ["mgr", "tabs", "mode", "status"]) {
    assert.match(flavor, new RegExp(`^\\[${table}\\]$`, "m"));
  }
});

test("fromPalette uses the accent for the active tab and normal mode", () => {
  const flavor = fromPalette(palette);
  assert.match(flavor, /^active = \{ fg = "#000000", bg = "#aa00ff", bold = true \}$/m);
  assert.match(flavor, /^normal_main = \{ fg = "#000000", bg = "#aa00ff", bold = true \}$/m);
});

test("fromPalette uses only colors the palette has", () => {
  assert.doesNotMatch(fromPalette(palette), /undefined/);
});

test("fromPalette drops the alpha of a color", () => {
  const flavor = fromPalette({ ...palette, border: "#30303080" });
  assert.match(flavor, /^border_style = \{ fg = "#303030" \}$/m);
  assert.doesNotMatch(flavor, /#30303080/);
});

test("fromPalette ends with one newline", () => {
  assert.match(fromPalette(palette), /[^\n]\n$/);
});

test("selectsThemectl needs dark and light", () => {
  assert.equal(selectsThemectl('[flavor]\ndark = "themectl"\nlight = "themectl"\n'), true);
  assert.equal(selectsThemectl('[flavor]\ndark = "themectl"\n'), false);
  assert.equal(selectsThemectl('[flavor]\ndark = "themectl"\nlight = "nord"\n'), false);
});

test("selectsThemectl ignores comments and empty files", () => {
  assert.equal(selectsThemectl('[flavor]\n# dark = "themectl"\n# light = "themectl"\n'), false);
  assert.equal(selectsThemectl(""), false);
});
