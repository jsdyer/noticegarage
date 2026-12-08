import test from "node:test";
import assert from "node:assert/strict";
import { matches, comparison } from "../web/model.mjs";
test("exact model and year, deduplicate and count shared notices", () => {
  const x = {
    number: "123",
    variants: [
      ["Model S", "2021"],
      ["X", 2020],
    ],
  };
  assert.equal(matches([x, x], " model s ", 2021).length, 1);
  assert.equal(matches([x], "Model", 2021).length, 0);
  assert.equal(matches([x], "X", 2021).length, 0);
  assert.equal(comparison([[x, x], [x]]).get("123"), 2);
});
