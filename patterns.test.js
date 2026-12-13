import test from "node:test";
import assert from "node:assert/strict";
import { build, catalog } from "./src/patterns.js";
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
test("Stitch graph consumes each round in order", () => {
  for (const item of catalog)
    for (const size of [0, 1, 2]) {
      const { stitches, rows, points } = build({ ...item, size });
      assert.equal(stitches.length, points.length);
      for (const [i, s] of stitches.entries())
        for (const parent of s.parents) assert.ok(parent >= 0 && parent < i);
      rows.forEach((row, i) => {
        if (!["round", "back"].includes(row.kind)) return;
        const prev = rows[i - 1];
        assert.deepEqual(
          [
            ...new Set(
              stitches
                .slice(row.start, row.start + row.count)
                .flatMap((s) => s.parents),
            ),
          ],
          Array.from({ length: prev.count }, (_, j) => prev.start + j),
        );
      });
    }
});
test("Petals and increases share insertion points", () => {
  const { stitches: s } = build(catalog[1]);
  assert.deepEqual(s[6].parents, s[7].parents);
  assert.deepEqual(
    s.slice(60, 66).map((x) => x.parents[0]),
    [36, 37, 37, 37, 37, 38],
  );
  assert.equal(s.at(-1).type, "slip");
  assert.ok(
    build(catalog[0]).stitches.some(
      (s) => s.type === "dec" && s.parents.length === 2,
    ),
  );
});
test("Frog feet branch and return to the same body loop", () => {
  const { rows, stitches } = build({...catalog[4],compact:true});
  const legs = rows.filter((r) => r.footAngle !== undefined);
  assert.equal(legs.length, 4);
  assert.equal(stitches.filter((s) => s.from === null).length, 1);
  const next = rows.find((r) => r.name === "11. kör");
  const inputs = stitches
    .slice(next.start, next.start + 12)
    .flatMap((s) => s.parents);
  assert.equal(new Set(inputs).size, 18);
  for (const { start } of legs) {
    const leg = stitches.slice(start, start + 7);
    assert.deepEqual(
      leg.map((s) => s.type),
      ["slip", "chain", "chain", "chain", "bobble", "slip", "slip"],
    );
    assert.deepEqual(leg[4].parents, [start + 2]);
    assert.deepEqual(leg[5].parents, [start + 1]);
    assert.deepEqual(leg[6].parents, leg[0].parents);
    assert.deepEqual(
      inputs.filter((i) => i >= start && i < start + 7),
      [start + 6],
    );
  }
});
test("Bear parts are worked independently before attachment", () => {
  const { rows, stitches } = build(catalog[0]);
  assert.equal(stitches.filter((s) => s.type === "seam").length, 8);
  assert.equal(rows.filter((r) => r.kind === "circle").length, 9);
});
