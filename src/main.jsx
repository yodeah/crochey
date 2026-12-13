import React, { useState, useMemo, lazy, Suspense, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { View, Text, Pressable, TextInput, ScrollView } from "react-native";
import {
  House,
  BookOpen,
  LayoutGrid,
  Sparkles,
  Heart,
  ArrowRight,
  Search,
  Shirt,
  ShoppingBasket,
  Box,
  Clock3,
  ChevronLeft,
  ChevronRight,
  X,
  Image,
  SlidersHorizontal,
  GraduationCap,
} from "lucide-react";
import "@fontsource-variable/nunito";
import "@fontsource/fraunces/600.css";
import "@fontsource/fraunces/600-italic.css";
import { catalog, cats, build, design, norm } from "./patterns";
import { lessons } from "./lessons";
import "./style.css";
const Model = lazy(() => import("./Model"));
function saved(key, initial) {
  const [value, set] = useState(
    () => JSON.parse(localStorage.getItem(key) ?? "null") ?? initial,
  );
  useEffect(
    () => localStorage.setItem(key, JSON.stringify(value)),
    [value, key],
  );
  return [value, set];
}
function Bear() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <path d="M5 9C-1 6 6 0 9 5Q12 4 15 5C18 0 25 6 19 9C26 24-2 24 5 9Z" />
      <circle cx="9" cy="11" r=".6" />
      <circle cx="15" cy="11" r=".6" />
      <ellipse cx="12" cy="15" rx="3" ry="2.4" />
    </svg>
  );
}
const nav = [
  ["Kezdőlap", House],
  ["Tanulás", BookOpen],
  ["Mintatár", LayoutGrid],
  ["Tervező", Sparkles],
  ["Kedvencek", Heart],
];
function Button({ children, onClick, css = "", label, disabled }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onClick}
      dataSet={{ btn: css }}
    >
      <Text
        style={{
          display: "contents",
          color: "inherit",
          fontFamily: "inherit",
          fontSize: "inherit",
          fontWeight: "inherit",
        }}
      >
        {children}
      </Text>
    </Pressable>
  );
}
function Preview({ p }) {
  const data = useMemo(() => build(p), [p]);
  return (
    <Suspense fallback="Betöltés…">
      <Model data={data} id={p.id} current={-1} />
    </Suspense>
  );
}
function Card({ p, fav, toggle, open }) {
  const [show, set] = useState(!!p.key);
  return (
    <article>
      <div className="photo">
        {show ? (
          <Preview p={p} />
        ) : (
          <button aria-label={p.name} onClick={open}>
            <img src={"./" + p.id + ".webp"} alt={p.name} />
          </button>
        )}
        <button
          className={"heart " + (fav ? "liked" : "")}
          onClick={toggle}
          aria-label={fav ? "Törlés a kedvencekből" : "Kedvencekhez"}
        >
          <Heart fill={fav ? "currentColor" : "none"} />
        </button>
        <button className="badge" onClick={() => set(!show)}>
          {show ? (
            <>
              <Image /> Kép
            </>
          ) : (
            <>
              <Box /> 3D
            </>
          )}
        </button>
      </div>
      <button className="cardtitle" onClick={open}>
        {p.name}
        <ChevronRight />
      </button>
      <div className="meta">
        <span className={"level " + p.level[0] + p.level[1]}>{p.level}</span>
        <Clock3 />
        {p.time}
      </div>
    </article>
  );
}
function Detail({ p, back, toggle, fav }) {
  const data = useMemo(() => build(p), [p]);
  const { rows, points, tools, finish } = data;
  const [index, set] = saved("step" + (p.key ?? p.id), 0);
  const [partial, mode] = useState(index > 0);
  const r = rows.findLastIndex((row) => row.start <= index),
    row = rows[r];
  function move(n) {
    set(n);
    mode(true);
  }
  return (
    <main className="detail">
      <div className="line">
        <Button onClick={back}>
          <ChevronLeft /> Vissza
        </Button>
        <Button onClick={toggle}>
          <Heart fill={fav ? "currentColor" : "none"} />
          {fav ? "Mentve" : "Mentés"}
        </Button>
      </div>
      <h2>{p.name}</h2>
      <div className="columns">
        <div>
          <Suspense fallback="Betöltés…">
            <Model
              data={data}
              id={p.id}
              current={partial ? index : -1}
              partial={partial}
            />
          </Suspense>
          <div className="modes">
            {["Teljes minta", "Öltésenként"].map((l, i) => (
              <Button
                key={l}
                css={partial === !!i ? "active" : ""}
                onClick={() => mode(!!i)}
              >
                {l}
              </Button>
            ))}
          </div>
        </div>
        <section>
          <label>
            Öltés {index + 1} / {points.length}
          </label>
          <input
            aria-label="Öltés"
            type="range"
            min="0"
            max={points.length - 1}
            value={index}
            onChange={(e) => move(+e.target.value)}
          />
          <select
            aria-label="Sor"
            value={r}
            onChange={(e) => move(rows[e.target.value].start)}
          >
            {rows.map((row, i) => (
              <option key={i} value={i}>
                {row.name} ({row.count} szem)
              </option>
            ))}
          </select>
          <h3>
            {index - row.start + 1}. szem / {row.count}
          </h3>
          <p>{data.actions[index]}</p>
          <div className="line">
            <Button
              css="outline"
              disabled={!index}
              onClick={() => move(index - 1)}
            >
              <ChevronLeft /> Előző
            </Button>
            <Button
              css="primary"
              onClick={() =>
                index === points.length - 1 ? move(0) : move(index + 1)
              }
            >
              {index === points.length - 1 ? "Újrakezdés" : "Következő"}
              <ChevronRight />
            </Button>
          </div>
          <p>{row.info}</p>
          <p>
            <b>Eszközök</b> · {tools}
          </p>
          <p>
            <b>Befejezés</b> · {finish}
          </p>
          <details>
            <summary>Öltések és rövidítések</summary>
            {lessons.slice(2).map(([l, a, b]) => (
              <div key={l}>
                <h3>{l}</h3>
                {a} {b}
              </div>
            ))}
          </details>
        </section>
      </div>
    </main>
  );
}
function Learn({ browse }) {
  const [i, set] = saved("lesson", 0);
  const [title, a, b] = lessons[i];
  return (
    <main className="small">
      <h2>Horgolás az alapoktól</h2>
      <section>
        <div className="line">
          <b>
            {i + 1}. lecke a {lessons.length}-ból
          </b>
          <GraduationCap />
        </div>
        <progress value={i + 1} max={lessons.length} />
        <h3>{title}</h3>
        <p>{a}</p>
        <p>{b}</p>
        <div className="line">
          <Button disabled={!i} onClick={() => set(i - 1)}>
            <ChevronLeft />
            Előző
          </Button>
          <Button
            css="primary"
            onClick={() => (i === 7 ? browse() : set(i + 1))}
          >
            {i === 7 ? "Mintatár" : "Következő"}
            <ArrowRight />
          </Button>
        </div>
      </section>
      {lessons.map(([l], j) => (
        <Button
          css={"lesson " + (i === j ? "active" : "")}
          key={l}
          onClick={() => set(j)}
        >
          {j + 1}. {l}
          <ChevronRight />
        </Button>
      ))}
    </main>
  );
}
function Designer({ open }) {
  const [value, set] = useState(""),
    [err, error] = useState(false);
  return (
    <main className="small">
      <h2>Mintatervező</h2>
      <section>
        <h3>Mit horgolnál?</h3>
        <p>
          Írd le a méretet (mini, közepes vagy nagy), a színt és a tárgyat. A
          tervező a mintatár nyolc alapszabását alakítja át.
        </p>
        <TextInput
          value={value}
          onChangeText={set}
          maxLength={70}
          style={field}
          placeholder="Például egy kicsi zöld kosár"
        />
        <div className="examples">
          {["Nagy kék maci", "Mini lila kosár", "Rózsaszín béka"].map((l) => (
            <Button key={l} css="outline" onClick={() => set(l)}>
              {l}
            </Button>
          ))}
        </div>
        {err && (
          <p>
            Ehhez még nincs sablon. Próbáld ezek egyikét ⟶ maci, margaréta,
            sapka, kosár, béka, kendő, sál vagy poháralátét.
          </p>
        )}
        <Button
          css="primary"
          onClick={() => {
            const p = design(value);
            p ? open(p) : error(true);
          }}
        >
          <Sparkles />
          Minta készítése
        </Button>
      </section>
    </main>
  );
}
const field = {
  fontFamily: "inherit",
  fontSize: 16,
  border: "1px solid #e6ddd6",
  borderRadius: 15,
  padding: 15,
  backgroundColor: "white",
  width: "100%",
};
function App() {
  const [page, setPage] = useState(0),
    [pattern, open] = useState(null),
    [cat, choose] = useState(0),
    [q, search] = useState(""),
    [level, filter] = useState("");
  const [favorites, save] = saved("favorites", []);
  const key = (p) => p.key ?? p.id;
  const fav = (p) => favorites.some((f) => key(f) === key(p));
  const toggle = (p) =>
    save(
      fav(p) ? favorites.filter((f) => key(f) !== key(p)) : [...favorites, p],
    );
  function go(i) {
    setPage(i);
    open(null);
    choose(0);
    search("");
    filter("");
  }
  useEffect(() => window.scrollTo(0, 0), [pattern, page]);
  const list = (page === 4 ? favorites : catalog).filter(
    (p) =>
      (!cat || cat === p.cat) &&
      (!level || level === p.level) &&
      norm(p.name + " " + p.keywords + " " + cats[p.cat]).includes(
        norm(q.trim()),
      ),
  );
  const link = ([title, Icon], i) => (
    <Button
      key={title}
      css={"nav " + (page === i ? "selected" : "")}
      onClick={() => go(i)}
    >
      <Icon />
      {title}
    </Button>
  );
  return (
    <View>
      <header>
        <div className="wrap">
          <button className="brand" onClick={() => go(0)}>
            <img src="./yarn.svg" />
            Hurok
          </button>
          <nav>{nav.map(link)}</nav>
          {link(nav[4], 4)}
        </div>
      </header>
      {pattern ? (
        <Detail
          p={pattern}
          back={() => open(null)}
          fav={fav(pattern)}
          toggle={() => toggle(pattern)}
        />
      ) : page === 1 ? (
        <Learn browse={() => go(2)} />
      ) : page === 3 ? (
        <Designer open={open} />
      ) : (
        <main>
          {page === 0 && (
            <div className="hero">
              <div className="picture" />
              <div className="intro">
                <h1>
                  Tanulj meg
                  <br />
                  <em>horgolni!</em>
                  <svg
                    viewBox="0 0 54 54"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="5"
                    strokeLinecap="round"
                  >
                    <path d="M8 23L13 5M21 31L40 14M29 44L49 40" />
                  </svg>
                </h1>
                <p>
                  Az első huroktól a kész alkotásig, lépésről lépésre, saját
                  tempódban.
                </p>
                <Button css="primary" onClick={() => go(1)}>
                  <BookOpen />
                  Kezdjük el
                  <ArrowRight />
                </Button>
              </div>
            </div>
          )}
          <div className="line library">
            <h2>{page === 4 ? "Kedvencek" : "Mintatár"}</h2>
            <div className="search">
              <Search />
              <TextInput
                aria-label="Keresés"
                value={q}
                placeholder="Minta keresése..."
                placeholderTextColor="#887e76"
                onChangeText={search}
                style={{
                  flex: 1,
                  fontSize: 15,
                  fontFamily: "inherit",
                  outlineStyle: "none",
                }}
              />
              {q && (
                <button aria-label="Törlés" onClick={() => search("")}>
                  <X />
                </button>
              )}
            </div>
          </div>
          <div className="filters">
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 10 }}
            >
              {cats.map((l, i) => {
                const Icon = [LayoutGrid, ShoppingBasket, Shirt, Bear][i];
                return (
                  <Button
                    key={l}
                    css={cat === i ? "active" : "outline"}
                    onClick={() => choose(i)}
                  >
                    <Icon />
                    {l}
                  </Button>
                );
              })}
            </ScrollView>
            <label className="filter">
              <SlidersHorizontal />
              {level || "Nehézség"}
              <select
                aria-label="Nehézség"
                value={level}
                onChange={(e) => filter(e.target.value)}
              >
                <option value="">Minden szint</option>
                {["Kezdő", "Középhaladó", "Haladó"].map((l) => (
                  <option key={l}>{l}</option>
                ))}
              </select>
            </label>
          </div>
          <div className="grid">
            {list.map((p) => (
              <Card
                key={key(p)}
                p={p}
                fav={fav(p)}
                toggle={() => toggle(p)}
                open={() => open(p)}
              />
            ))}
          </div>
          {!list.length && (
            <section>
              {page === 4 && !favorites.length
                ? "A szívvel megjelölt mintáid itt jelennek meg."
                : "Nincs találat."}
              <Button css="primary" onClick={() => go(2)}>
                Összes minta
              </Button>
            </section>
          )}
        </main>
      )}
    </View>
  );
}
createRoot(document.getElementById("root")).render(<App />);
