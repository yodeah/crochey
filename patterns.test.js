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
  const { rows, stitches } = build({ ...catalog[4], compact: true });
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
import { yarn } from "./src/yarn.js";
for (const item of catalog) {
  test(item.name + " – 3D geometria és léptetés", () => {
    const data = build(item);
    const { mesh, show } = yarn(data);
    const g = mesh.geometry;
    for (const key of ["position", "normal", "uv"])
      assert.ok(g.attributes[key].array.every(Number.isFinite));
    g.computeBoundingBox();
    assert.ok(!g.boundingBox.isEmpty());
    const stride = g.index.count / data.points.length;
    for (const r of data.rows) {
      const first = r.piece ?? 0;
      show(r.start, first);
      assert.equal(g.drawRange.start, first * stride);
      assert.equal(g.drawRange.count, (r.start - first + 1) * stride);
    }
    show(-1);
    assert.equal(g.drawRange.count, g.index.count);
    mesh.material.bumpMap.dispose();
    mesh.material.dispose();
    g.dispose();
  });
}
for (const item of catalog.slice(8)) {
  test(item.name + " – különálló darabok és illesztés", () => {
    const { rows, stitches } = build(item);
    const parts = rows.filter((r) => r.kind === "circle");
    assert.equal(parts.length, { 8: 8, 9: 10, 10: 11, 11: 12, 12: 3 }[item.id]);
    assert.equal(
      rows.filter((r) => r.kind === "seam").length,
      parts.length - 1,
    );
    for (const [k, r] of parts.entries()) {
      assert.equal(stitches[r.start].from, null);
      const end = parts[k + 1]?.start ?? stitches.length;
      for (const s of stitches.slice(r.start, end))
        assert.ok(s.parents.every((p) => p >= r.start));
      if (k) assert.equal(stitches[end - 1].type, "seam");
    }
  });
}
test("Dragon and bee counts, colors and closing steps", () => {
  const d = build(catalog[11]),
    b = build(catalog[12]);
  assert.equal(d.points.length, 1727);
  assert.equal(b.points.length, 770);
  for (const [i, row] of b.rows.slice(0, 20).entries()) {
    const stripe = [7, 8, 12, 13].includes(i);
    const colors = new Set(
      b.points.slice(row.start, row.start + row.count).map((p) => p[8]),
    );
    assert.deepEqual([...colors], [stripe ? "#463d43" : catalog[12].color]);
  }
  for (const pattern of [d, b]) {
    assert.equal(
      pattern.rows.filter((r) => r.name.endsWith("szárny · rögzítés")).length,
      2,
    );
    assert.ok(pattern.rows.every((r) => !r.info.includes("undefined")));
    assert.equal(pattern.stitches.at(-1).type, "seam");
  }
  assert.equal(
    d.rows.filter((r) => r.name.endsWith("szarv · rögzítés")).length,
    2,
  );
});
test("Foundation, turns and joins use the correct insertion", () => {
  for (const id of [2, 5, 6]) {
    const { rows, stitches } = build(catalog[id]);
    for (const [j, row] of rows.entries()) {
      if (!["flat", "rib"].includes(row.kind)) continue;
      const base = rows[j === 1 ? 0 : j - 2];
      assert.equal(row.count, rows[0].count - 1);
      assert.deepEqual(
        stitches
          .slice(row.start, row.start + row.count)
          .flatMap((s) => s.parents),
        Array.from(
          { length: row.count },
          (_, k) => base.start + row.count - 1 - k,
        ),
      );
    }
  }
  for (const id of [1, 3, 7]) {
    const { rows, stitches } = build(catalog[id]);
    const target =
      id === 1 ? rows.find((r) => r.kind === "petal") : rows.at(-2);
    assert.deepEqual(stitches.at(-1).parents, [target.start]);
  }
});
import { compile } from "./src/actions.js";
test("Reject unimplemented round schedules", () => {
  assert.throws(
    () =>
      compile([
        { kind: "circle", start: 0, count: 6 },
        { kind: "round", start: 6, count: 14 },
      ]),
    /körismétlés/,
  );
});
test("All documented default step totals and instructions agree", () => {
  const counts = [
    884, 109, 1704, 415, 1509, 360, 1312, 61, 1429, 1491, 1408, 1727, 770, 234,
  ];
  for (const [i, p] of [
    ...catalog,
    { ...catalog[4], compact: true },
  ].entries()) {
    const d = build(p);
    assert.equal(d.points.length, counts[i]);
    assert.ok(d.rows.every((r) => r.info && !/undefined|NaN/.test(r.info)));
    assert.ok(d.actions.every((a) => a.length > 0));
  }
});
