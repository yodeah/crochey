import { sitting } from "./sitting.js";
import { frog } from "./frog.js";
import { compile } from "./actions.js";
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
  ["Béci, a béka", 3, "Középhaladó", "4–5 óra", "#a4b779", "béka|béká"],
  ["Konyhai törlőkendő", 1, "Kezdő", "1 óra", "#87a586", "kendő|rongy"],
  ["Puha sál", 2, "Kezdő", "4 óra", "#d6734b", "sál"],
  ["Kerek poháralátét", 1, "Kezdő", "25 perc", "#729cb1", "alátét|korong"],
  [
    "Pihe, a nyuszi",
    3,
    "Középhaladó",
    "4–5 óra",
    "#efdac2",
    "nyúl|nyuszi|nyúlfi",
  ],
  ["Morzsi, a cica", 3, "Haladó", "5 óra", "#d88946", "macska|cica|cicus"],
  ["Bambusz, a panda", 3, "Haladó", "5–6 óra", "#f4e7d2", "panda|medve"],
  [
    "Szikra, a sárkány",
    3,
    "Haladó",
    "6–8 óra",
    "#59b5a8",
    "sárkány|dragon|dínó",
  ],
  [
    "Mézi, a méhecske",
    3,
    "Középhaladó",
    "2–3 óra",
    "#edb544",
    "méh|méhecske|bee|mézi",
  ],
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
export const norm = (s) =>
  s.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
// Each step stores its instruction and a range of stitches in the assembled model.
export function build({ id, size, color, compact }) {
  if (id === 4 || id >= 8)
    return (compact ? frog : sitting)({ color, size, id });
  const rows = [],
    points = [],
    extras = [];
  const d = size - 1,
    tau = 2 * Math.PI;
  function row(name, count, info, place, tint = color, kind = "round") {
    rows.push({ kind, name, count, info, start: points.length });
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
    kind = n === 6 ? "circle" : "round",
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
      kind,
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
        i ? "round" : "circle",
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
          0,
          0,
          color,
          0,
          1,
          i === 1 ? "back" : "round",
        );
    }
    if (id === 1) {
      tools =
        "Sárga és krémszínű pamutfonal, 4 mm-es tű, szemjelölő és varrótű.";
      const n = 2 * r;
      for (let i = 0; i < n; i++) {
        const a = (tau * (i + 1 / 3)) / n;
        row(
          "Szirom · " + (i + 1),
          6,
          (i === 0
            ? "Az utolsó rövidpálca utolsó áthúzásánál válts krémszínre. "
            : "") +
            "A következő szembe 1 kúszószem, a másodikba 4 egyráhajtásos pálca, a harmadikba 1 kúszószem.",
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
          "petal",
        );
      }
    }
    const target =
      id === 1 ? rows.find((r) => r.kind === "petal").start : rows.at(-1).start;
    const [x, y, z, a, b, w, h, roll, c] = points[target];
    row(
      "Körzárás",
      1,
      "Zárd a kört egy kúszószemmel.",
      () => [x, y + 0.16, z, a, b, w, h * 0.55, roll],
      c,
      "join",
    );
    rows.at(-1).target = target;
    finish = " Vágd el a fonalat, húzd át és dolgozd el a szálvégeket.";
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
        -Math.PI / 2,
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
      color,
      "chain",
    );
    for (let i = 0; i < h; i++) {
      if (i) {
        const edge = i % 2 ? w - 1 : 0;
        row(
          "Fordulás · " + (i + 1) + ". sor",
          1,
          "A magasító láncszem nem számít bele a sor szemeibe.",
          () =>
            hat
              ? hatPoint(edge, i - 0.5)
              : [
                  edge - w / 2 + (i % 2 ? 0.54 : -0.54),
                  (i - 0.5) * 0.85,
                  0,
                  0,
                  0,
                  0.62,
                  0.7,
                ],
          color,
          "turn",
        );
      }
      row(
        i + 1 + ". sor",
        w,
        (i === 0
          ? "A kezdőláncon a tűtől a második szembe ölts először. "
          : "Fordulás után kezdj az első szemben. ") +
          "Minden szembe 1 rövidpálca." +
          (hat && i ? " Csak a hátsó szálba ölts." : ""),
        (j) => {
          const k = i % 2 ? w - 1 - j : j;
          return hat ? hatPoint(k, i) : [k - w / 2, i * 0.85, 0, 0, 0, 1, 1];
        },
        color,
        hat && i ? "rib" : "flat",
      );
    }
    finish = hat
      ? "Varrd össze az első és az utolsó sort. A felső szélbe fűzz fonalat, húzd szorosra, rögzítsd. Az alját hajtsd fel."
      : "Húzd át az elvágott szálat az utolsó hurkon, majd varrótűvel bújtasd a szélső szemek közé.";
  } else {
    const r = 5 + d,
      up = (n) => Array.from({ length: n }, (_, i) => (i + 1) * 6);
    const ball = (label, n, y, x, z, tint, extra = 0) => {
      const first = points.length,
        firstRow = rows.length;
      rounds(
        label,
        [...up(n), ...Array(n + extra).fill(n * 6), ...up(n - 1).reverse()],
        y,
        x,
        z,
        tint,
      );
      for (const entry of rows.slice(firstRow)) entry.piece = first;
      rows[firstRow].info =
        (label === "Pofi"
          ? "Krémszínű fonallal kezdd. "
          : "Barna fonallal kezdd. ") + rows[firstRow].info;
      rows.at(-1).info +=
        " Húzd össze az utolsó hat szemet, hagyj hosszú szálvéget.";
      if (!first) return;
      const site =
        label === "Fej"
          ? "a test tetejére"
          : label === "Pofi"
            ? "a fej elejére, a szemek alá"
            : label.endsWith("fül")
              ? "a fej tetejére"
              : label.endsWith("kar")
                ? "a test oldalára, a nyak alá"
                : "a test alsó részére, kissé előre";
      row(
        label + " · rögzítés",
        1,
        "A kész darabot tűzd " +
          site +
          ". A meghagyott szálvéggel varrd körbe az érintkezési vonal mentén.",
        () => [x, y + 1, z, 0, 0, 1, 1],
        tint,
        "seam",
      );
    };
    ball("Test", r - 1, -(3 * r - 5) * 0.84, 0, 0);
    ball("Fej", r, 0, 0, 0, color, 0);
    const top = (3 * r - 2) * 0.84;
    for (const side of [-1, 1]) {
      const label = side < 0 ? "Bal " : "Jobb ";
      ball(label + "fül", 2, top - 2, side * r * 0.57, 0);
      extras.push([side * r * 0.55, top * 0.59, r * 0.81, 0.61, "#31221f"]);
      ball(label + "láb", 2, -2 * r, side * r * 0.6, r * 0.6);
      ball(label + "kar", 2, -r, side * r * 0.78, r * 0.28, color, 2);
    }
    ball("Pofi", 2, top * 0.4 - 1.6, 0, r * 0.8, "#ffe7c0");
    extras.push([0, top * 0.44, r * 0.8 + 2.25, 0.5, "#422927"]);
    tools =
      "Barna és krémszínű pamutfonal, 3 mm-es tű, tömőanyag, szemjelölő, fekete hímzőfonal és varrótű.";
    finish =
      "Minden darabot külön zárj le az utolsó hat szem összehúzásával. Hagyj hosszú végeket a felvarráshoz. " +
      "Varrd a fejet a testre, a füleket felülre, a karokat oldalra és a lábakat előre. A világos pofit középre rögzítsd, hímezd ki az arcot.";
  }
  if (id === 6) {
    // Lay the scarf over two rounded folds, preserving arc length along the rows.
    const length = Math.max(...points.map((p) => p[1]));
    const radius = 1.5,
      arc = Math.PI * radius,
      straight = (length - 2 * arc) / 3;
    for (const p of points) {
      const t = p[1],
        end = straight + arc,
        back = end + straight;
      if (t < straight) continue;
      if (t < end) {
        const u = (t - straight) / radius;
        p[1] = straight + radius * Math.sin(u);
        p[2] = radius * (1 - Math.cos(u));
        p[4] = u;
      } else if (t < back) {
        p[1] = back - t;
        p[2] = 2 * radius;
        p[4] = Math.PI;
      } else if (t < back + arc) {
        const u = (t - back) / radius;
        p[1] = -radius * Math.sin(u);
        p[2] = radius * (3 - Math.cos(u));
        p[4] = Math.PI - u;
      } else {
        p[1] = t - back - arc;
        p[2] = 4 * radius;
      }
    }
    finish += " A 3D nézetben a sál háromrét hajtva látszik.";
  }
  if (id === 5 || id === 6)
    tools =
      id === 6
        ? "Puha, vastag fonal, 7 mm-es tű és varrótű. Mérd meg a szélességet az első két sor után. Ha hosszabb sálat szeretnél, ismételd a sorokat a kívánt hosszig."
        : "Nedvszívó pamutfonal, 4 mm-es tű és varrótű.";
  const stitches = compile(rows);
  return {
    flat: [1, 7].includes(id),
    rows,
    points,
    tools,
    finish,
    extras,
    stitches,
    actions: stitches.map((s) => s.label),
  };
}
