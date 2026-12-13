import React from "react";
const coral = "#d85839",
  sage = "#589580",
  ink = "#543729";
const captions = [
  ["Fonal és horgolótű", "A kampó elkapja a munkaszálat"],
  ["Keresztezd a két szálat", "Húzz át egy új hurkot"],
  ["Ráhajtás", "Áthúzás után új V alak születik"],
  ["Két hurok a tűn", "Húzd át a szálat mindkettőn"],
  ["Fordulj a sor végén", "Az első szembe ölts"],
  ["A gyűrűbe ölts", "Hat rövidpálca után húzd össze"],
  ["Egy szemből kettő", "Két szemből egy"],
  ["Kúszószem · egy áthúzás", "Magas pálca · kétszer két hurok"],
];
function Strand({ d, c = sage, w = 9 }) {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke="#fff9f0" strokeWidth={w + 3} />
      <path d={d} stroke={c} strokeWidth={w} />
      <path
        d={d}
        stroke="white"
        opacity=".31"
        strokeWidth={w * 0.22}
        transform="translate(0 -1.5)"
      />
    </g>
  );
}
function Hook({ x = 53, y = 50, angle = 0 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle})`}>
      <path
        d="M14 6 Q-5 -3 8 -6 Q14 -8 25 0 H149"
        stroke="#ad733b"
        strokeWidth="10"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M8 -7 Q14 -9 25 -2 H149"
        stroke="#ffd99e"
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
      />
      <rect x="91" y="-10" width="72" height="20" rx="10" fill="#624035" />
      <path
        d="M101 -6h49"
        stroke="#a27e6a"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </g>
  );
}
function Arrow({ d }) {
  return (
    <path
      d={d}
      stroke={ink}
      strokeWidth="2.7"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
}
function V({ x, y, c = sage, scale = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <Strand c={c} d="M-18 -14Q-9 -13 0 11Q10 -12 18 -14" />
    </g>
  );
}
function Panel({ i, b }) {
  const row = (
    <>
      {[48, 88, 128, 168].map((x) => (
        <V key={x} x={x} y={107} />
      ))}
    </>
  );
  if (i === 0 && !b)
    return (
      <>
        <image href="./yarn.svg" width="107" height="100" x="9" y="24" />
        <Hook x={86} y={122} angle={-43} />
      </>
    );
  if (i === 1)
    return b ? (
      <>
        <Strand d="M35 128Q83 99 114 87 C68 45 130 12 135 50Q137 72 106 88 L177 129" />
        <Strand c={coral} d="M113 88 Q77 55 108 37 Q157 29 114 87" />
        <Arrow d="M156 85V30m-7 8 7-8 7 8" />
      </>
    ) : (
      <>
        <Strand d="M33 126L141 66C186 3 35 6 79 66L180 124" />
        <Strand c={coral} d="M32 126L142 65" />
        <Arrow d="M43 69Q18 32 68 20m-11-3 11 3-6 10" />
      </>
    );
  if (i === 4)
    return (
      <>
        {row}
        {[48, 88, 128, 168].map((x) => (
          <V key={x} x={x} y={77} />
        ))}
        {b ? (
          <>
            <V x={168} y={47} c={coral} />
            <Arrow d="M137 41H41l8 -7M41 41l8 7" />
          </>
        ) : (
          <>
            <Strand c={coral} d="M48 62 C6 9 87 11 48 62" />
            <Arrow d="M78 42Q174 0 179 56l-8-7m8 7 5-10" />
          </>
        )}
      </>
    );
  if (i === 5)
    return (
      <>
        <circle
          cx="109"
          cy="73"
          r={b ? 23 : 42}
          stroke={sage}
          strokeWidth="9"
          fill="none"
        />
        <Strand
          d={b ? "M109 97Q148 139 190 109" : "M110 115Q163 140 194 108"}
        />
        {b ? (
          Array.from({ length: 6 }, (_, k) => (
            <g key={k} transform={`rotate(${k * 60} 109 73)`}>
              <V x={109} y={34} c={coral} />
            </g>
          ))
        ) : (
          <>
            <Hook x={90} y={75} angle={-24} />
            <Arrow d="M34 59Q43 95 92 76l-10-4m10 4-6 10" />
          </>
        )}
      </>
    );
  if (i === 6)
    return (
      <>
        {b ? (
          <>
            <V x={78} y={111} />
            <V x={142} y={111} />
            <Strand c={coral} d="M78 93Q114 46 142 93M110 70V39" />
            <V x={110} y={37} c={coral} />
          </>
        ) : (
          <>
            <V x={110} y={111} />
            <Strand c={coral} d="M110 96L78 45M110 96L142 45" />
            <V x={78} y={40} c={coral} />
            <V x={142} y={40} c={coral} />
          </>
        )}
      </>
    );
  const loops = i === 3 && !b ? 2 : i === 7 && b ? 3 : 1;
  return (
    <>
      {i > 2 && row}
      {i === 2 && !!b && (
        <>
          <V x={110} y={115} />
          <V x={110} y={83} c={coral} />
        </>
      )}
      <Strand d="M15 22Q39 24 65 47Q80 66 105 93" c={coral} />
      <Hook x={44} y={50} />
      {Array.from({ length: loops }, (_, j) => (
        <g key={j} transform={`translate(${j * 23} 0)`}>
          <Strand
            d="M91 46Q98 25 107 52Q110 69 98 88"
            c={j === 0 ? sage : coral}
            w={7}
          />
        </g>
      ))}
      <Arrow
        d={b ? "M63 22H151l-9-6m9 6-9 7" : "M25 81Q24 55 49 48l-8-5m8 5-5 9"}
      />
    </>
  );
}
export default function LessonArt({ index }) {
  return (
    <figure className="lessonArt">
      {captions[index].map((label, b) => (
        <div key={label}>
          <svg role="img" aria-label={label} viewBox="0 0 220 145">
            <Panel i={index} b={b} />
          </svg>
          <b>
            {b + 1}. {label}
          </b>
        </div>
      ))}
      <figcaption>
        <span />
        Elkészült szemek <span />
        Munkaszál
      </figcaption>
    </figure>
  );
}
