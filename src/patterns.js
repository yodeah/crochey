export const cats = ["Összes", "Használati tárgyak", "Ruházat", "Plüssik"];
export const catalog = [
  ["Mackó Misi", 3, "Haladó", "4–5 óra", "#c98e58", "mackó|medve|maci"],
  [
    "Margaréta poháralátét",
    1,
    "Középhaladó",
    "45 perc",
    "#efa924",
    "virág|margaréta|szirm",
  ],
  ["Bordás sapka", 2, "Középhaladó", "3 óra", "#de8497", "sapk|beanie"],
  ["Tárolókosár", 1, "Kezdő", "1 óra", "#b09ac9", "kosár|kosar|tároló"],
  ["Béci, a béka", 3, "Középhaladó", "2 óra", "#95ae59", "béka|béká"],
  ["Konyhai törlőkendő", 1, "Kezdő", "1 óra", "#87a586", "kendő|rongy"],
  ["Puha sál", 2, "Kezdő", "4 óra", "#d6734b", "sál"],
  ["Kerek poháralátét", 1, "Kezdő", "25 perc", "#729cb1", "alátét|korong"],
].map(([name, cat, level, time, color, keywords], id) => ({
  name,
  cat,
  level,
  time,
  color,
  keywords,
  id,
  size: 1,
}));
export const colors = {
  piros: "#ce403d",
  rózsaszín: "#eb8ca5",
  sárga: "#edb125",
  zöld: "#84aa65",
  kék: "#548ec8",
  lila: "#ae84d5",
  barna: "#a57249",
  narancs: "#ea7834",
  fehér: "#fff8e9",
  fekete: "#444047",
};
export const norm = (s) =>
  s.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
export function design(input) {
  const q = norm(input);
  const base = catalog.find((b) => new RegExp(norm(b.keywords)).test(q));
  if (!base) return null;
  const shade = Object.keys(colors).find((k) => q.includes(norm(k)));
  const size = /nagy|orias/.test(q)
    ? 2
    : /kicsi|kis\b|mini|apro/.test(q)
      ? 0
      : 1;
  return {
    ...base,
    size,
    color: colors[shade] || base.color,
    name: input.trim(),
    key: [base.id, size, shade || "base"].join("-"),
  };
}
// Each step stores its instruction and a range of stitches in the assembled model.
export function build({ id, size, color }) {
  const rows = [],
    points = [],
    extras = [];
  const d = size - 1,
    tau = 2 * Math.PI;
  function row(name, count, info, place, tint = color) {
    rows.push({ name, count, info, start: points.length });
    for (let j = 0; j < count; j++) {
      const [x, y, z, yaw, pitch, width, height, roll = 0] = place(j);
      points.push([x, y, z, yaw, pitch, width, height, roll, tint]);
    }
  }
  function ring(
    name,
    n,
    y,
    r,
    info,
    x = 0,
    z = 0,
    tint = color,
    tilt = 0,
    height = 1,
  ) {
    row(
      name,
      n,
      info,
      (j) => {
        const a = (tau * j) / n;
        return [
          x + r * Math.sin(a),
          y,
          z + r * Math.cos(a),
          a,
          tilt,
          (r * tau) / n,
          height,
        ];
      },
      tint,
    );
  }
  function rounds(label, counts, y, x = 0, z = 0, tint = color) {
    counts.forEach((n, i) => {
      const prev = counts[i - 1],
        k = Math.min(n, prev) / 6;
      const action = !i
        ? "6 rövidpálca varázskörbe. Húzd szorosra."
        : prev === n
          ? "Minden szembe 1 rövidpálca."
          : "Ismételd 6-szor ⟶ " +
            (k > 1 ? k - 1 + " rövidpálca, " : "") +
            (n > prev ? "1 szaporítás." : "1 fogyasztás.");
      const mid = (counts.length - 1) / 2,
        phi = (Math.PI * (i - mid)) / counts.length;
      const radius = Math.max(...counts) / tau;
      ring(
        label + " · " + (i + 1) + ". kör",
        n,
        y + mid * 0.84 * (1 + Math.sin(phi)),
        radius * Math.cos(phi),
        action +
          (i === counts.length - 2 && n === 12
            ? " Tömés most, még a zárás előtt."
            : ""),
        x,
        z,
        tint,
        -phi,
        1.15,
      );
    });
  }
  let finish = "",
    tools = "Közepes pamutfonal, 4 mm-es tű, szemjelölő és varrótű.";
  if ([1, 3, 7].includes(id)) {
    const r = (id === 3 ? 6 : 4) + d;
    for (let i = 1; i <= r; i++)
      ring(
        "Korong · " + i + ". kör",
        6 * i,
        0,
        i - 0.42,
        i === 1
          ? "6 rövidpálca varázskörbe."
          : "Ismételd 6-szor ⟶ " +
              (i > 2 ? i - 2 + " rövidpálca, " : "") +
              "1 szaporítás.",
        0,
        0,
        color,
        Math.PI / 2,
      );
    if (id === 3) {
      tools = "Vastag pólófonal, 7 mm-es tű, szemjelölő és varrótű.";
      for (let i = 1; i <= r + 2; i++)
        ring(
          "Oldal · " + i + ". kör",
          6 * r,
          i * 0.84,
          r - 0.42,
          "Minden szembe 1 rövidpálca." +
            (i === 1 ? " Csak a hátsó szálba ölts." : ""),
        );
    }
    if (id === 1) {
      const n = 2 * r;
      for (let i = 0; i < n; i++) {
        const a = (tau * i) / n;
        row(
          "Szirom · " + (i + 1),
          6,
          "Krém fonallal a következő szembe 1 kúszószem, a másodikba 4 egyráhajtásos pálca, a harmadikba 1 kúszószem.",
          (j) => {
            const b = (j - 2.5) * 0.48,
              l = j === 0 || j === 5 ? 0.67 : 1.12;
            return [
              (r - 0.3) * Math.sin(a) + l * Math.sin(a + b),
              0,
              (r - 0.3) * Math.cos(a) + l * Math.cos(a + b),
              a + b,
              Math.PI / 2,
              1.03,
              l * 1.73,
            ];
          },
          "#fff2d6",
        );
      }
    }
    finish =
      "Az első szembe öltött kúszószemmel zárd a kört. Vágd el a fonalat, húzd át és dolgozd el a szálvégeket.";
  } else if ([5, 6, 2].includes(id)) {
    const hat = id === 2,
      w = (hat ? 30 : id === 5 ? 18 : 12) + d * 4,
      h = (hat ? 54 : id === 5 ? w : 100) + (id === 5 ? 0 : d * 10);
    tools = hat
      ? "Vastag fonal, 6 mm-es tű, varrótű. Közepes méretnél 10 szem és 10 sor legyen 10 cm."
      : tools;
    function hatPoint(k, i) {
      const a = (i * tau) / h,
        phi = (Math.max(0, 1 - (w - k - 0.5) / 10) * Math.PI) / 2;
      const r = (h / tau + (k < 6 ? 1 : 0) + (i % 2) * 0.3) * Math.cos(phi);
      const y =
        k < 6
          ? (5 - k) * 0.86
          : k < w - 10
            ? (k - 6) * 0.86
            : (w - 16) * 0.86 + 6 * Math.sin(phi);
      return [
        r * Math.sin(a),
        y,
        r * Math.cos(a),
        a,
        -phi,
        1.13,
        Math.max(0.15, (r * tau) / h),
        Math.PI / 2,
      ];
    }
    row(
      "Kezdőlánc",
      w + 1,
      "Készíts kezdőhurkot, majd " +
        (w + 1) +
        " láncszemet. A tűn lévő hurok nem számít.",
      (j) => {
        const k = w - j;
        return hat
          ? hatPoint(Math.min(w - 1, k), -0.5)
          : [k - w / 2, -0.8, 0, 0, 0, 0.94, 0.64];
      },
    );
    for (let i = 0; i < h; i++)
      row(
        i + 1 + ". sor",
        w,
        (i === 0
          ? "A kezdőláncon a tűtől a második szembe ölts először. "
          : "1 magasító láncszem, fordulj. ") +
          "Minden szembe 1 rövidpálca." +
          (hat && i ? " Csak a hátsó szálba ölts." : ""),
        (j) => {
          const k = i % 2 ? w - 1 - j : j;
          return hat ? hatPoint(k, i) : [k - w / 2, i * 0.85, 0, 0, 0, 1, 1];
        },
      );
    finish = hat
      ? "Varrd össze az első és az utolsó sort. A felső szélbe fűzz fonalat, húzd szorosra, rögzítsd. Az alját hajtsd fel."
      : "Húzd át az elvágott szálat az utolsó hurkon, majd varrótűvel bújtasd a szélső szemek közé.";
  } else {
    const frog = id === 4,
      r = 5 + d,
      up = (n) => Array.from({ length: n }, (_, i) => (i + 1) * 6);
    const ball = (label, n, y, x, z, tint, extra = 0) =>
      rounds(
        label,
        [...up(n), ...Array(n + extra).fill(n * 6), ...up(n - 1).reverse()],
        y,
        x,
        z,
        tint,
      );
    if (!frog) ball("Test", r - 1, -(3 * r - 5) * 0.84, 0, 0);
    ball(frog ? "Test" : "Fej", r, 0, 0, 0, color, frog ? 1 : 0);
    const top = (3 * r - 2) * 0.84;
    for (const side of [-1, 1]) {
      const label = side < 0 ? "Bal " : "Jobb ";
      ball(
        label + (frog ? "szem" : "fül"),
        2,
        top - 2,
        side * r * 0.57,
        frog ? r * 0.28 : 0,
      );
      extras.push([
        side * r * 0.55,
        frog ? top - 0.35 : top * 0.59,
        frog ? r * 0.28 + 1.9 : r * 0.81,
        0.61,
        "#31221f",
      ]);
      ball(label + "láb", 2, frog ? -0.3 : -2 * r, side * r * 0.6, r * 0.6);
      if (!frog)
        ball(label + "kar", 2, -r, side * r * 0.78, r * 0.28, color, 2);
    }
    if (!frog) ball("Pofi", 2, top * 0.4 - 1.6, 0, r * 0.8, "#ffe7c0");
    if (frog) {
      for (let i = -6; i <= 6; i++)
        extras.push([
          i * 0.16,
          top * 0.61 + i * i * 0.012,
          r * 0.97 + 0.52 - 0.015 * i * i,
          0.16,
          "#422927",
        ]);
    } else extras.push([0, top * 0.44, r * 0.8 + 2.25, 0.5, "#422927"]);
    tools =
      "Pamutfonal, 3 mm-es tű, tömőanyag, szemjelölő, hímzőfonal és varrótű.";
    finish =
      "Minden darabot külön zárj le az utolsó hat szem összehúzásával. Hagyj hosszú végeket a felvarráshoz. " +
      (frog
        ? "A két szem a test tetejére, a lábak alulra kerüljenek. Hímezz pupillákat és mosolyt."
        : "Varrd a fejet a testre, a füleket felülre, a karokat oldalra és a lábakat előre. A világos pofit középre rögzítsd, hímezd ki az arcot.");
  }
  const actions = rows.flatMap((row, i) =>
    Array.from({ length: row.count }, (_, j) => {
      if (row.name === "Kezdőlánc") return "Láncszem";
      if (row.name.startsWith("Szirom"))
        return j === 0 || j === 5
          ? "Kúszószem"
          : "Egyráhajtásos pálca a szirom középső szemébe";
      if (row.info.includes("varázskörbe")) return "Rövidpálca a gyűrűbe";
      if (row.info.includes("szaporítás")) {
        const period = row.count / 6,
          pos = j % period;
        if (pos === period - 1) return "Második rövidpálca ugyanabba a szembe";
        if (pos === period - 2) return "Szaporítás kezdete – egy rövidpálca";
      }
      if (row.info.includes("fogyasztás") && (j + 1) % (row.count / 6) === 0)
        return "A következő két szemet horgold össze";
      if (row.info.includes("hátsó")) return "Rövidpálca a hátsó szálba";
      return "Rövidpálca a következő szembe";
    }),
  );
  return { rows, points, tools, finish, extras, actions };
}
