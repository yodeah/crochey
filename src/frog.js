import { compile } from "./actions.js";
const source =
  "https://yarntoystudio.com/free-patterns/3-free-no-sew-amigurumi-frog-pattern.html";
const bobble =
  "Bogyóhoz ugyanabba a szembe készíts 5 befejezetlen egyráhajtásos pálcát. Egy ráhajtással húzd át a fonalat mind a 6 hurkon, majd nyomd kifelé a bogyót.";
// Top-down spiral. Only the return slip stitch of a foot remains on the
// working edge. Its chain, toe and outward slip must not enter round 11.
export function frog({ color, size }) {
  const points = [],
    rows = [],
    stitches = [],
    extras = [];
  const counts = [6, 12, 18, 24, 24, 24, 24, 24, 18, 18, 12, 6];
  let start = 0;
  const body = counts.map((count, i) => {
    const row = { count, start, kind: i ? "round" : "circle" };
    start += count;
    return row;
  });
  const core = compile(body),
    edge = [];
  const footSites = [1, 6, 10, 15];
  const push = (point, type, parents, label) => {
    const i = points.length;
    points.push([...point, color]);
    stitches.push({ type, parents, label, from: i ? i - 1 : null });
    return i;
  };
  const info = [
    "A fejtetőtől indulj. Horgolj 6 rövidpálcát a varázskörbe. Spirálban haladj, jelöld minden kör elejét.",
    "Minden szembe két rövidpálca.",
    "Felváltva egy rövidpálca és egy szaporítás, hatszor.",
    "Két rövidpálca után szaporíts. Ismételd hatszor.",
    "Minden szembe egy rövidpálca.",
    "A 6. és 17. szembe bogyó kerül, a többibe rövidpálca. " +
      bobble +
      " Hímezd a pupillákat a két dudorra.",
    "Minden szembe egy rövidpálca, a bogyók tetejébe is.",
    "Körben rövidpálcák. Töltsd ki a szemek mögötti részt.",
    "Két rövidpálca és egy fogyasztás, hatszor. Töltsd ki a testet.",
    "A 2., 7., 11. és 16. testszemből indul egy-egy láb. A többi szembe egy rövidpálca kerül. A láb visszaöltése lesz a következő kör alapja. Összesen 18 testszem marad.",
    "Egy rövidpálca, majd egy fogyasztás, hatszor. A lábak láncait hagyd ki. Pótold a tömést.",
    "Párosával horgold össze a szemeket.",
  ];
  function step(name, text, count) {
    rows.push({ name, info: text, count, start: points.length });
  }
  for (const [i, row] of body.entries()) {
    const round = i + 1;
    const phi = Math.PI * (0.5 - (i + 0.5) / 12);
    const radius = 3.78 * Math.cos(phi),
      y = 3.68 * Math.sin(phi);
    if (round !== 10)
      step(
        round + ". kör" + (round === 6 ? " · Szemek" : ""),
        info[i],
        row.count,
      );
    let foot = 0;
    for (let j = 0; j < row.count; j++) {
      const a = 2 * Math.PI * ((j + 0.5) / row.count - 11.5 / 24);
      const frame = [
        radius * Math.sin(a),
        y,
        radius * Math.cos(a),
        a + Math.PI,
        phi - Math.PI,
        (2 * Math.PI * radius) / row.count,
        1,
        0,
      ];
      const index = row.start + j;
      const action = core[index],
        parents = action.parents.map((k) => edge[k]);
      if (round === 6 && (j === 5 || j === 16)) {
        frame[0] *= 0.81;
        frame[1] += 1.45;
        frame[2] += 1.9;
        frame[5] = 1.7;
        frame[6] = 1.55;
        edge[index] = push(
          frame,
          "bobble",
          parents,
          "Szemdudor · 5 pálca közös zárással",
        );
        extras.push([
          frame[0],
          frame[1] + 0.28,
          frame[2] + 0.83,
          0.48,
          "#30231b",
          row.start + row.count - 1,
        ]);
      } else if (round === 10 && footSites.includes(j)) {
        foot++;
        step("10. kör · " + foot + ". láb", info[i] + " " + bobble, 7);
        rows.at(-1).footAngle = a;
        const anchor = push(
          frame,
          "slip",
          parents,
          "Kúszószem a 9. kör " +
            (j + 1) +
            ". szemébe. Jelöld meg ezt a testszemet.",
        );
        const out = (l, w = 0.7, h = 0.76) => [
          (radius + l) * Math.sin(a),
          y - 0.32 * l,
          (radius + l) * Math.cos(a),
          a,
          1.9,
          w,
          h,
          0,
        ];
        const chain = [];
        for (let k = 1; k <= 3; k++)
          chain.push(
            push(out(k * 0.67), "chain", [], k + ". láncszem a testtől kifelé"),
          );
        push(
          out(1.65, 1.38, 1.15),
          "bobble",
          [chain[1]],
          "Lábfej · bogyó a tűtől a második láncszembe",
        );
        push(
          out(0.64),
          "slip",
          [chain[0]],
          "Kúszószem a testhez legközelebbi láncszembe",
        );
        edge[index] = push(
          frame,
          "slip",
          parents,
          "Ölts vissza kúszószemmel ugyanabba a megjelölt testszembe.",
        );
        stitches.at(-1).anchor = anchor;
      } else {
        if (round === 10 && (j === 0 || footSites.includes(j - 1))) {
          step(
            "10. kör · Test " + (j + 1) + "–" + (footSites[foot] ?? 18),
            info[i],
            (footSites[foot] ?? 18) - j,
          );
        }
        edge[index] = push(frame, action.type, parents, action.label);
      }
    }
  }
  for (let i = -6; i <= 6; i++)
    extras.push([
      i * 0.16,
      -0.63 + i * i * 0.012,
      4.22 - 0.011 * i * i,
      0.13,
      "#422927",
      points.length - 1,
    ]);
  return {
    source,
    rows,
    points,
    extras,
    stitches,
    actions: stitches.map((s) => s.label),
    tools:
      [
        "Vékony pamutfonal és 2,5 mm-es tű",
        "Zöld zseníliafonal és 5 mm-es tű",
        "Vastag zseníliafonal és 6 mm-es tű",
      ][size] + ", szemjelölő, tömőanyag és fekete hímzőfonal.",
    finish:
      "Fűzd át a szálvéget az utolsó hat szem elülső szálán, húzd össze, majd dolgozd el. Hímezz mosolyt a szemek alá.",
  };
}
