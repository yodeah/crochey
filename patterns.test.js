import test from "node:test";
import assert from "node:assert/strict";
import { build, design, catalog } from "./src/patterns.js";
for (const item of catalog)
  for (const size of [0, 1, 2]) {
    test(item.name + " " + size, () => {
      const { points, rows, actions } = build({ ...item, size });
      let sum = 0;
      for (const row of rows) {
        assert.equal(row.start, sum);
        sum += row.count;
      }
      assert.equal(sum, points.length);
      assert.equal(actions.length, sum);
      assert.ok(
        points.every(
          (v) => v.slice(0, 8).every(Number.isFinite) && v[5] > 0 && v[6] > 0,
        ),
      );
    });
  }
test("Egyedi minta és szaporítás", () => {
  const p = design("Nagy kék kosár");
  assert.equal(p.size, 2);
  assert.equal(p.id, 3);
  assert.equal(build(p).actions[7], "Második rövidpálca ugyanabba a szembe");
  assert.equal(design("Repülő"), null);
});
