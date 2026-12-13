// Compile the row repeats into real insertion points. Indices always refer to
// completed stitches, even when multiple actions use the same insertion.
export function compile(rows) {
  const stitches = [];
  let base, previous;
  for (const row of rows) {
    const { kind, count, start } = row;
    let cursor = 0;
    if (kind === "petal" && previous.kind !== "petal") base = previous.start;
    for (let j = 0; j < count; j++) {
      let type = "sc",
        parents = [],
        label = "Rövidpálca a következő szembe";
      if (kind === "seam") {
        type = "seam";
        label = "A külön elkészült darab felvarrása";
      } else if (kind === "circle") {
        type = "magic";
        label = "Rövidpálca a gyűrűbe";
      } else if (kind === "chain" || kind === "turn") {
        type = "chain";
        label =
          kind === "turn" ? "Magasító láncszem, majd fordulj" : "Láncszem";
      } else if (kind === "petal") {
        const slip = j === 0 || j === 5;
        type = slip ? "slip" : "dc";
        parents = [base + (j === 0 ? 0 : j === 5 ? 2 : 1)];
        label = slip
          ? "Kúszószem"
          : j + ". egyráhajtásos pálca a szirom középső szemébe";
      } else if (kind === "join") {
        parents = [row.target];
        type = "slip";
        label = "Kúszószem a kör első szemébe";
      } else if (kind === "flat" || kind === "rib") {
        const source = previous.kind === "turn" ? previous.source : previous;
        parents = [source.start + count - 1 - j];
        if (kind === "rib") {
          type = "back";
          label = "Rövidpálca a hátsó szálba";
        }
      } else {
        if (
          !previous ||
          ![0, 6, -6].includes(count - previous.count) ||
          count % 6 !== 0
        )
          throw new Error("Nem támogatott körismétlés: " + row.name);
        const delta = count - previous.count,
          period = count / 6,
          pos = j % period;
        parents = [previous.start + cursor];
        if (delta > 0 && pos === period - 2) {
          type = "inc1";
          label = "Szaporítás kezdete – egy rövidpálca";
        } else if (delta > 0 && pos === period - 1) {
          type = "inc2";
          label = "Második rövidpálca ugyanabba a szembe";
        } else if (delta < 0 && pos === period - 1) {
          type = "dec";
          parents.push(previous.start + ++cursor);
          label = "A következő két szemet horgold össze";
        } else if (kind === "back") {
          type = "back";
          label = "Rövidpálca a hátsó szálba";
        }
        if (type !== "inc1") cursor++;
      }
      const first = (kind === "circle" || kind === "chain") && j === 0;
      stitches.push({
        type,
        label,
        parents,
        from: first ? null : start + j - 1,
      });
    }
    if (kind === "petal") base += 3;
    if (kind === "turn") row.source = previous;
    previous = row;
  }
  return stitches;
}
