import { compile } from "./actions.js";

// Coordinates in stitch widths. Work each piece independently and join it
// only after closing the final round. The sole starts at the front of the foot.
export function sitting({ color, size, id }) {
  const rows = [],
    points = [],
    extras = [],
    embroidery = [];
  const palette = new Map([
    [
      color,
      {
        4: "zöld",
        8: "krémszínű",
        9: "narancssárga",
        10: "törtfehér",
        11: "mentazöld",
        12: "mézsárga",
      }[id],
    ],
    ["#463d43", "fekete"],
    ["#ffefda", "krémszínű"],
    ["#ffc65c", "aranysárga"],
    ["#b6e3d5", "világos menta"],
    ["#fff6dc", "elefántcsontszínű"],
  ]);
  function piece(name, counts, center, radii, attach, tilt = 0, tint = color) {
    const start = points.length;
    const [cx, cy, cz] = center,
      [rx, ry, rz] = radii;
    counts.forEach((count, i) => {
      const delta = count - (counts[i - 1] ?? 0);
      const singles = Math.min(count, counts[i - 1]) / 6 - 1;
      let info = !i
        ? "Új darab. Készíts 6 rövidpálcát varázskörbe, majd húzd össze."
        : !delta
          ? "Horgolj minden szembe egy rövidpálcát."
          : "Ismételd hatszor ⟶ " +
            (singles ? singles + " rövidpálca, " : "") +
            (delta > 0 ? "1 szaporítás." : "1 fogyasztás.");
      if (!i)
        info = "Fonal · " + (palette.get(tint) ?? "alapszín") + ". " + info;
      if (count === 12 && counts[i + 1] === 6 && i < counts.length - 2)
        info +=
          " Töltsd ki a szélesebb részt, a csúcsba már csak kevés tömés kerüljön.";
      if (i === counts.length - 1 && name.endsWith("fül") && id === 9)
        info += " A hegyét csípd össze és két apró öltéssel rögzítsd.";
      if (i === counts.length - 2 && /szemfolt|szárny/.test(name))
        info += " Hagyd tömetlenül és lapítsd össze.";
      if (
        i === counts.length - 2 &&
        count === 12 &&
        !/szemfolt|szárny/.test(name)
      )
        info += " Töltsd ki a darabot.";
      if (i === counts.length - 1)
        info += " Fűzd át a szálvéget az elülső szálakon és húzd össze.";
      rows.push({
        name: name + " · " + (i + 1) + ". kör",
        start: points.length,
        count,
        kind: i ? "round" : "circle",
        info,
        piece: start,
      });
      const cone = id === 9 && name.endsWith("fül");
      const b = Math.PI * ((i + 0.5) / counts.length - 0.5);
      for (let j = 0; j < count; j++) {
        const a = (2 * Math.PI * (j + 0.5)) / count;
        const profile = name.endsWith("szarv")
          ? [0.56, 1, 0.91, 0.7, 0.42, 0.18][i]
          : id === 11 && name === "Farok"
            ? [
                0.4, 0.74, 1, 1, 0.97, 0.9, 0.76, 0.68, 0.62, 0.56, 0.43, 0.32,
                0.18,
              ][i]
            : cone
              ? [0.32, 0.68, 1, 0.8, 0.55, 0.3][i]
              : Math.cos(b);
        const x = rx * profile * Math.sin(a),
          z = rz * profile * Math.cos(a),
          y = ry * (cone ? [-1, -0.9, -0.6, -0.1, 0.42, 0.9][i] : Math.sin(b));
        const width = Math.max(
          0.46,
          (2 *
            Math.PI *
            profile *
            Math.hypot(rx * Math.cos(a), rz * Math.sin(a))) /
            count,
        );
        const height =
          (Math.PI * Math.hypot(ry * Math.cos(b), rx * Math.sin(b))) /
          counts.length;
        const pt = [
          cx + x,
          cy + y * Math.cos(tilt) - z * Math.sin(tilt),
          cz + y * Math.sin(tilt) + z * Math.cos(tilt),
          a,
          -b,
          width,
          height,
          0,
          tint,
        ];
        pt.tilt = tilt;
        points.push(pt);
      }
    });
    if (attach) {
      rows.push({
        name: name + " · rögzítés",
        count: 1,
        start: points.length,
        kind: "seam",
        info:
          attach +
          " A meghagyott szálvéggel varrd körbe a két részt az érintkezés mentén.",
      });
      points.push([...center, 0, 0, 1, 1, 0, tint]);
    }
  }
  if (id === 11 || id === 12) {
    const dragon = id === 11,
      dark = "#463d43",
      cream = "#fff6dc",
      gold = "#ffc65c";
    // The local y axis runs between the starting and closing rings.
    if (dragon) {
      piece(
        "Test",
        [6, 12, 18, 24, 30, 30, 30, 30, 30, 30, 30, 24, 18, 12, 6],
        [0, -7.3, 0],
        [4.72, 5.28, 4.52],
      );
      piece(
        "Fej",
        [6, 12, 18, 24, 30, 36, 36, 36, 36, 36, 36, 30, 24, 18, 12, 6],
        [0, 0.5, 0],
        [5.8, 5.07, 5.3],
        "Az első kört igazítsd a törzs zárókörére, a két középvonal essen egybe.",
      );
    } else {
      piece(
        "Test",
        [
          6, 12, 18, 24, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 24, 18,
          12, 6,
        ],
        [0, 0, 0],
        [4.76, 7.5, 4.76],
        null,
        -Math.PI / 2,
      );
      for (const row of rows) {
        const index = rows.indexOf(row);
        if ([7, 8, 12, 13].includes(index)) {
          row.info = "Fekete fonallal dolgozz. " + row.info;
          for (let k = 0; k < row.count; k++) points[row.start + k][8] = dark;
        }
        if ([9, 14].includes(index))
          row.info = "Válts vissza mézsárgára. " + row.info;
        if ([6, 8, 11, 13].includes(index))
          row.info +=
            " Az utolsó áthúzást már a következő kör színével készítsd.";
      }
    }
    for (const sign of [-1, 1]) {
      const side = sign < 0 ? "Bal " : "Jobb ";
      if (dragon) {
        piece(
          side + "szarv",
          [6, 12, 12, 12, 6, 6],
          [sign * 2.86, 5.6, -0.44],
          [1.49, 2.4, 1.43],
          "Varrd a szélesebb végét a fej 13–15. körére, három szemnyire a középvonaltól.",
          0.25,
          gold,
        );
        piece(
          side + "kar",
          [6, 12, 12, 12, 12, 12, 12, 6],
          [sign * 4.4, -6.27, 1.92],
          [1.64, 2.79, 1.68],
          "Varrd a test 10–12. körére a fej alatt, a kézfej nézzen előre.",
          -0.53,
        );
        piece(
          side + "láb",
          [6, 12, 18, 18, 18, 12, 6],
          [sign * 3.35, -10.51, 3.54],
          [2.46, 2.8, 2.42],
          "A talp közepét fordítsd előre és a lábat a test 3–6. körére öltsd.",
          -Math.PI / 2,
        );
      }
      const first = points.length;
      piece(
        side + "szárny",
        [6, 12, 18, 18, 18, 18, 18, 18, 12, 6],
        dragon ? [sign * 6.32, -4.88, -2.61] : [sign * 1.6, 5.67, -0.65],
        [2.72, 3.73, 0.69],
        dragon
          ? "A szárny tövét a hát 9–12. körére varrd, a végét ferdén felfelé irányítsd."
          : "A szárny tövét a hát közepén a 10–12. körhöz varrd úgy, hogy a két szárny kifelé nyíljon.",
        0,
        dragon ? "#b6e3d5" : cream,
      );
      const angle = -sign * (dragon ? 0.98 : 0.56);
      const [x, y] = points.at(-1);
      for (const pt of points.slice(first)) {
        const dx = pt[0] - x,
          dy = pt[1] - y;
        pt[0] = x + dx * Math.cos(angle) - dy * Math.sin(angle);
        pt[1] = y + dx * Math.sin(angle) + dy * Math.cos(angle);
        pt.spin = angle;
      }
      extras.push([
        sign * (dragon ? 2.54 : 1.9),
        dragon ? 1.13 : 0.61,
        dragon ? 5.09 : 7.08,
        0.61,
        "#211717",
      ]);
    }
    if (dragon) {
      piece(
        "Farok",
        [6, 12, 18, 18, 18, 18, 12, 12, 12, 12, 6, 6, 6],
        [0, -9.6, -7.05],
        [2.13, 5.16, 2.24],
        "A széles végét rögzítsd a hát közepén a 4–7. körhöz.",
        -1.42,
      );
      piece(
        "Orr",
        [6, 12, 18, 18, 18, 12, 6],
        [0, -0.96, 5.04],
        [2.85, 1.85, 1.94],
        "A fej elülső középvonalán az 5–9. körhöz varrd, a szemek alatt.",
        0,
        "#b6e3d5",
      );
      for (const s of [-1, 1])
        extras.push([s * 0.95, -0.31, 7.12, 0.225, dark]);
    }
    const z = dragon ? 7.5 : 7.96,
      y = dragon ? -1.49 : -0.84;
    embroidery.push({
      path: [
        [-0.98, y, z - 0.18],
        [0, y - 0.4, z - 0.23],
        [0.98, y, z - 0.18],
      ],
      color: dark,
      r: 0.107,
    });
    const stitches = compile(rows);
    return {
      rows,
      points,
      stitches,
      extras,
      embroidery,
      actions: stitches.map((s) => s.label),
      tools:
        "Pamutfonal (" +
        (dragon
          ? "mentazöld, világos menta és aranysárga"
          : "mézsárga, fekete és elefántcsontszínű") +
        "), 3 mm-es tű, fekete hímzőfonal, szemjelölő, tömőanyag és varrótű.",
      finish: dragon
        ? "A fej 10. körénél öt szem távolságra hímezd a szemeket. Az orra két orrlyuk és alá ívelt mosoly kerül. Dolgozd el a végeket."
        : "A kezdőkör legyen elöl. Hímezz két szemet a 3. körbe négy szem távolságra, alájuk egy mosolyt. Dolgozd el a végeket.",
    };
  }
  if (id !== 4) {
    const panda = id === 10,
      cat = id === 9,
      bunny = id === 8;
    const dark = "#463d43",
      limb = panda ? dark : color;
    const small = [6, 12, 12, 12, 6],
      round = [6, 12, 18, 18, 18, 12, 6];
    piece(
      "Test",
      [6, 12, 18, 24, 30, 30, 30, 30, 30, 30, 30, 24, 18, 12, 6],
      [0, -8, 0],
      [4.75, 5, 4.4],
    );
    if (panda)
      for (const r of rows.slice(9, 13)) {
        r.info = "Fekete fonallal dolgozz. " + r.info;
        for (let i = 0; i < r.count; i++) points[r.start + i][8] = dark;
      }
    if (panda)
      for (const i of [8, 12])
        rows[i].info +=
          " Az utolsó áthúzást már a következő kör színével készítsd.";
    if (panda)
      rows[13].info = "Válts vissza a világos fonalra. " + rows[13].info;
    piece(
      "Fej",
      [6, 12, 18, 24, 30, 36, 36, 36, 36, 36, 36, 36, 30, 24, 18, 12, 6],
      [0, 0, 0],
      [5.86, 5.48, 5.33],
      "Varrd a fej alját középre a test tetejére.",
    );
    for (const sign of [-1, 1]) {
      const label = sign < 0 ? "Bal " : "Jobb ";
      const ear = bunny
        ? [6, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 6]
        : cat
          ? [6, 12, 18, 18, 12, 6]
          : small;
      piece(
        label + "fül",
        ear,
        [sign * (bunny ? 2.45 : 3.88), bunny ? 8.23 : 4.76, -0.28],
        bunny ? [1.85, 4.72, 1.34] : cat ? [2.2, 2.3, 1.36] : [2, 2, 1.7],
        "Illeszd a fej felső ívére, a két fül legyen szimmetrikus. " +
          (bunny ? "Hímezz rózsaszín csíkot a belső oldalára." : ""),
        0,
        limb,
      );
      if (bunny)
        embroidery.push({
          path: [
            [sign * 2.45, 6.1, 1.43],
            [sign * 2.45, 8.2, 1.69],
            [sign * 2.45, 10.6, 1.43],
          ],
          color: "#f0a2a3",
          r: 0.32,
          after: points.length - 1,
        });
      piece(
        label + "kar",
        [6, 12, 12, 12, 12, 12, 12, 12, 6],
        [sign * 4.29, -6.79, 1.7],
        [1.68, 3.01, 1.73],
        "Illeszd a test oldalára a 10–12. kör magasságában, a mancs nézzen előre.",
        -0.46,
        limb,
      );
      piece(
        label + "láb",
        round,
        [sign * 3.3, -10.65, 3.43],
        [2.43, 2.76, 2.43],
        "A talp közepén lévő kezdőkör nézzen előre, a lábat a test 3–6. köréhez öltsd.",
        -Math.PI / 2,
        limb,
      );
      if (panda)
        piece(
          label + "szemfolt",
          small,
          [sign * 2.4, 0.4, 4.78],
          [1.61, 1.93, 0.72],
          "Varrd a fej elejére, a középtől két és fél szemnyire. Hagyd laposan, ne tömd ki.",
          0,
          dark,
        );
      extras.push([
        sign * 2.29,
        0.34,
        panda ? 5.95 : 5.15,
        panda ? 0.68 : 0.54,
        "#18131a",
      ]);
    }
    if (cat)
      piece(
        "Farok",
        [6, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 6],
        [3.55, -8, -3.81],
        [1.39, 4.71, 1.44],
        "Varrd a test hátuljára a 4. körnél, a hegyét rögzítsd az oldalához.",
      );
    if (panda || cat)
      piece(
        "Pofa",
        [6, 12, 18, 18, 12, 6],
        [0, -1.23, 5.05],
        [2.22, 1.52, 1.17],
        "Igazítsd a szemek közé, két sorral lejjebb, és varrd fel.",
        0,
        "#ffefda",
      );
    const z = bunny ? 5.8 : 6.62;
    extras.push([0, -0.8, z, 0.41, panda ? dark : "#ac5556"]);
    for (const s of [-1, 1]) {
      embroidery.push({
        path: [
          [0, -0.89, z],
          [0, -1.4, z],
          [s * 0.54, -1.64, z - 0.08],
          [s * 0.94, -1.38, z - 0.13],
        ],
        color: dark,
        r: 0.1,
      });
      if (cat)
        for (const y of [-0.77, -1.43])
          embroidery.push({
            path: [
              [s * 2.68, y, 5.01],
              [s * 3.5, y, 4.62],
              [s * 4.34, y + (y < -1 ? -0.3 : 0.3), 3.97],
            ],
            color: "#653725",
            r: 0.08,
          });
    }
    const stitches = compile(rows);
    return {
      rows,
      points,
      extras,
      stitches,
      embroidery,
      actions: stitches.map((s) => s.label),
      tools:
        "Pamutfonal (" +
        (panda
          ? "fekete és törtfehér"
          : cat
            ? "narancs és krémszínű"
            : "krémszínű és rózsaszín") +
        "), 3 mm-es tű, tömőanyag, szemjelölő, fekete és rózsaszín hímzőfonal, varrótű.",
      finish:
        "A szemeket a fej 9. körénél, egymástól öt szemnyire hímezd ki. Az orr kerüljön középre, egy sorral lejjebb. Hímezz alá két kis ívet" +
        (cat ? " és oldalanként két bajuszszálat" : "") +
        ". Dolgozd el a végeket.",
    };
  }
  piece(
    "Test",
    [6, 12, 18, 24, 30, 36, 36, 36, 36, 36, 36, 30, 24, 18, 12, 6],
    [0, -8.25, 0],
    [5.7, 5.1, 5.05],
  );
  piece(
    "Fej",
    [6, 12, 18, 24, 30, 36, 42, 48, 48, 48, 48, 42, 36, 30, 24, 18, 12, 6],
    [0, 0, 0],
    [7.35, 5.28, 6.12],
    "Illeszd a fej alsó közepét a test tetejére.",
  );
  for (const side of [-1, 1]) {
    const label = side < 0 ? "Bal " : "Jobb ";
    piece(
      label + "szemdudor",
      [6, 12, 18, 18, 18, 12, 6],
      [side * 4.5, 4.92, 1.34],
      [2.55, 2.52, 2.52],
      "Tűzd a fej felső ívére, a középvonaltól négy és fél szemnyire. Hímezz előre fekete pupillát.",
    );
    extras.push([side * 4.5, 5.03, 3.83, 0.98, "#1b1110", points.length - 1]);
  }
  for (const side of [-1, 1]) {
    const label = side < 0 ? "Bal " : "Jobb ";
    piece(
      label + "láb",
      [6, 12, 18, 18, 18, 18, 12, 6],
      [side * 5.25, -10.84, 3.28],
      [2.76, 3.2, 2.63],
      "A talp nézzen előre. Rögzítsd a lábat a test oldalához, alulról a 4–7. körhöz.",
      -Math.PI / 2,
    );
    piece(
      label + "kar",
      [6, 12, 12, 12, 12, 12, 12, 6],
      [side * 5.17, -6.32, 2.82],
      [1.68, 2.75, 1.66],
      "A kar felső végét a test 10. körénél rögzítsd, a kézfejet fordítsd előre.",
      -0.86,
    );
  }
  for (const side of [-1, 1]) {
    const name = side < 0 ? "Bal orca" : "Jobb orca";
    const first = points.length;
    rows.push({
      name,
      count: 6,
      start: first,
      kind: "circle",
      piece: first,
      info: "Rózsaszín fonallal horgolj 6 rövidpálcát varázskörbe. Húzd össze és hagyj hosszú szálat.",
    });
    for (let j = 0; j < 6; j++) {
      const a = (j * Math.PI) / 3;
      const x = side * 4.83 + 0.72 * Math.sin(a);
      points.push([
        x,
        0.07 + 0.72 * Math.cos(a),
        6.12 * Math.sqrt(1 - (x / 7.35) ** 2) + 0.56,
        a,
        0,
        0.82,
        1,
        0,
        "#f39991",
      ]);
    }
    rows.push({
      name: name + " · rögzítés",
      count: 1,
      start: points.length,
      kind: "seam",
      info: "Varrd a kis korongot a szem alá, a fej középső körére.",
    });
    points.push([side * 4.83, 0, 4.98, 0, 0, 1, 1, 0, "#f39991"]);
  }
  const stitches = compile(rows);
  return {
    rows,
    points,
    extras,
    stitches,
    smile: true,
    tools:
      [
        "Vékony pamutfonal és 2,5 mm-es tű",
        "Pamutfonal és 3 mm-es tű",
        "Vastag fonal és 5 mm-es tű",
      ][size] + ", kevés rózsaszín és fekete fonal, tömőanyag és varrótű.",
    finish:
      "Fekete fonallal hímezz négy szem széles, ívelt mosolyt az orcák közé. Dolgozd el a végeket.",
    actions: stitches.map((s) => s.label),
  };
}
