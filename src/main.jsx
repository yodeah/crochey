import LessonArt from "./LessonArt";
import React, { useState, useMemo, lazy, Suspense, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { View, Text, Pressable, TextInput, ScrollView } from "react-native";
import {
  House,
  BookOpen,
  LayoutGrid,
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
  Share2,
} from "lucide-react";
import "@fontsource-variable/nunito";
import "@fontsource/fraunces/600.css";
import "@fontsource/fraunces/600-italic.css";
import { catalog, cats, build, norm } from "./patterns";
import { lessons } from "./lessons";
import "./style.css";
const Model = lazy(() => import("./Model"));
function saved(key, initial) {
  const [value, set] = useState(() => {
    try {
      const v = JSON.parse(localStorage.getItem(key) ?? "null");
      return typeof v === typeof initial &&
        Array.isArray(v) === Array.isArray(initial)
        ? v
        : initial;
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {}
  }, [value, key]);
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
const covers = new Map();
function RenderCover({ p, open }) {
  const ref = React.useRef(null);
  const [image, cache] = useState(covers.get(p.id));
  const [visible, show] = useState(false);
  const data = useMemo(
    () => (visible && !image ? build(p) : null),
    [visible, image, p],
  );
  useEffect(() => {
    if (image) return;
    const observer = new IntersectionObserver(([e]) => show(e.isIntersecting), {
      rootMargin: "180px",
    });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [image]);
  const capture = React.useCallback(
    (url) => {
      covers.set(p.id, url);
      cache(url);
    },
    [p.id],
  );
  return (
    <div ref={ref} className="cover">
      {image ? (
        <button onClick={open} aria-label={p.name}>
          <img src={image} alt={p.name} />
        </button>
      ) : data ? (
        <Suspense fallback="Betöltés…">
          <Model data={data} id={p.id} current={-1} capture={capture} />
        </Suspense>
      ) : null}
    </div>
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
      <div className="photo" data-pattern={p.id}>
        {p.id >= 8 && !show ? (
          <RenderCover p={p} open={open} />
        ) : show ? (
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
function Detail(props) {
  const [compact, variant] = useState(false);
  const p = useMemo(() => ({ ...props.p, compact }), [props.p, compact]);
  return <Pattern key={String(compact)} {...props} p={p} variant={variant} />;
}
function Pattern({ p, back, toggle, fav, variant }) {
  const data = useMemo(() => build(p), [p]);
  const { rows, points, tools, finish } = data;
  const [progress, set] = saved(
    (p.id === 4 ? (p.compact ? "frog2-" : "sitting-") : "step") +
      (p.key ?? p.id),
    0,
  );
  const index =
    Number.isInteger(progress) && progress >= 0 && progress < points.length
      ? progress
      : 0;
  const [partial, mode] = useState(false);
  const [playing, play] = useState(false);
  useEffect(() => {
    if (!playing) return;
    if (index >= points.length - 1) {
      play(false);
      return;
    }
    const timer = setTimeout(() => set(index + 1), 180);
    return () => clearTimeout(timer);
  }, [playing, index, points.length]);
  const r = rows.findLastIndex((row) => row.start <= index),
    row = rows[r];
  const modelColumn = React.useRef(null);
  // Keep the screen on while following the steps with yarn in hand.
  useEffect(() => {
    if (!partial || !navigator.wakeLock) return;
    let lock = null,
      alive = true;
    const request = () =>
      document.visibilityState === "visible" &&
      navigator.wakeLock
        .request("screen")
        .then((l) => (alive ? (lock = l) : l.release()))
        .catch(() => {});
    request();
    document.addEventListener("visibilitychange", request);
    return () => {
      alive = false;
      document.removeEventListener("visibilitychange", request);
      lock?.release().catch(() => {});
    };
  }, [partial]);
  useEffect(() => {
    if (!partial) return;
    const key = (e) => {
      if (e.target.closest?.("input, select, textarea")) return;
      if (e.key === "ArrowRight" && index < points.length - 1) move(index + 1);
      else if (e.key === "ArrowLeft" && index > 0) move(index - 1);
      else return;
      e.preventDefault();
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  });
  useEffect(() => {
    if (partial) modelColumn.current?.scrollIntoView({ block: "start" });
  }, [partial]);
  const parts = rows.filter((r) => r.kind === "circle");
  const spiral = parts.length > 0 || data.source;
  function move(n) {
    play(false);
    set(n);
    mode(true);
    const viewer = modelColumn.current;
    if (
      viewer &&
      window.innerWidth < 650 &&
      viewer.getBoundingClientRect().top < -20
    )
      viewer.scrollIntoView({ block: "start" });
  }
  return (
    <main className="detail">
      <div className="line">
        <Button onClick={back}>
          <ChevronLeft /> Vissza
        </Button>
        <div className="line">
          <Button label="Megosztás" onClick={() => share(p)}>
            <Share2 />
          </Button>
          <Button onClick={toggle}>
            <Heart fill={fav ? "currentColor" : "none"} />
            {fav ? "Mentve" : "Mentés"}
          </Button>
        </div>
      </div>
      <h2>{p.name}</h2>
      {p.id === 4 && (
        <div className="modes variants">
          {["Ülő béka", "Egyrészes béka"].map((label, i) => (
            <Button
              key={label}
              css={p.compact === !!i ? "active" : "outline"}
              onClick={() => variant(!!i)}
            >
              {label}
            </Button>
          ))}
        </div>
      )}
      <div className={partial ? "columns working" : "columns"}>
        <div ref={modelColumn}>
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
                onClick={() => {
                  play(false);
                  mode(!!i);
                }}
              >
                {l}
              </Button>
            ))}
          </div>
          <div className="modes">
            <Button
              css="outline"
              onClick={() => {
                if (index === points.length - 1) set(0);
                mode(true);
                play(!playing);
              }}
            >
              {playing ? "Ⅱ Szünet" : "▶ Lejátszás"}
            </Button>
            <Button onClick={() => move(0)}>↺ Elölről</Button>
          </div>
        </div>
        <section>
          {!partial ? (
            <div className="overview">
              <div className="meta">
                <span className={"level " + p.level.slice(0, 2)}>
                  {p.level}
                </span>
                <Clock3 />
                {p.id === 4 && p.compact ? "2 óra" : p.time} · {points.length}{" "}
                lépés
              </div>
              <h3>Előkészületek</h3>
              <p>{tools}</p>
              <p>
                {spiral
                  ? "Haladj spirálban. Jelöld meg minden kör első szemét, és a következő kör elején helyezd át a jelölőt. Ne zárd a köröket, amíg a minta nem kéri."
                  : "Dolgozz oda-vissza sorokban. A magasító láncszemet hagyd ki a sor végén."}
              </p>
              {parts.length > 1 && (
                <p>
                  {parts.length} külön darabot készítesz. A rögzítéshez hagyj
                  hosszú szálvéget.
                </p>
              )}
              {p.id === 2 && (
                <p>
                  A próbadarab alapján számolj. A lánc hossza a sapka magasságát
                  adja a felhajtással együtt, a sorok száma a körméretet.
                  Összevarrás előtt próbáld a fejed köré a téglalapot.
                </p>
              )}
              <Button css="primary" onClick={() => move(index)}>
                {index
                  ? "Folytatás · " + (index + 1) + ". lépés"
                  : "Minta elkezdése"}
                <ArrowRight />
              </Button>
              {parts.length > 1 && (
                <details>
                  <summary>Ugrás egy darabhoz</summary>
                  <div className="examples">
                    {parts.map((r) => (
                      <Button
                        css="outline"
                        key={r.start}
                        onClick={() => move(r.start)}
                      >
                        {r.name.split(" · ")[0]}
                      </Button>
                    ))}
                  </div>
                </details>
              )}
            </div>
          ) : (
            <>
              <label>
                Lépés {index + 1} / {points.length}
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
                    {row.name} ({row.count} lépés)
                  </option>
                ))}
              </select>
              <h3>
                {index - row.start + 1}. lépés / {row.count}
              </h3>
              <p className="actionText">{data.actions[index]}</p>
              {data.stitches[index].parents.length > 0 && (
                <div className="where">
                  {data.stitches[index].parents.map((anchor) => {
                    const base = rows.findLast((r) => r.start <= anchor);
                    return (
                      <span key={anchor}>
                        Öltés helye · {base.name}, {anchor - base.start + 1}.
                        szem
                      </span>
                    );
                  })}
                </div>
              )}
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
              {data.source && (
                <div className="examples">
                  {rows
                    .filter((r) => r.name.endsWith("láb"))
                    .map((r, i) => (
                      <Button
                        key={i}
                        css="outline"
                        onClick={() => move(r.start)}
                      >
                        {i + 1}. láb
                      </Button>
                    ))}
                </div>
              )}
              <p>{row.info}</p>
              {["circle", "round", "flat", "rib", "back"].includes(
                row.kind,
              ) && (
                <p className="checkCount">
                  <b>Ellenőrzés</b> · {row.count} szem a{" "}
                  {["flat", "rib"].includes(row.kind) ? "sor" : "kör"} végén.
                </p>
              )}
              {p.id === 0 && (
                <p>
                  A maci külön darabokból készül. A nézet a kész darabot a
                  rögzítési lépésnél illeszti a helyére.{" "}
                  <a
                    href="https://www.thefriendlyredfox.com/attaching-arms-and-legs-to-plush-amigurumi/"
                    target="_blank"
                    rel="noreferrer"
                  >
                    Mozgatható végtagok rögzítése · The Friendly Red Fox
                  </a>
                </p>
              )}
              {data.source && (
                <p>
                  <a href={data.source} target="_blank" rel="noreferrer">
                    YarnToyStudio · eredeti békaminta
                  </a>{" "}
                  alapján. A 10. körben a lábak közötti távolságot 18
                  testszemhez igazítottuk. A méretet a fonal és a tű vastagsága
                  adja.
                </p>
              )}
              <details>
                <summary>Eszközök</summary>
                <p>{tools}</p>
              </details>
            </>
          )}
          <details open={partial && index === points.length - 1}>
            <summary>Befejezés</summary>
            <p>{finish}</p>
          </details>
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
  const [stored, set] = saved("lesson", 0);
  const i =
    Number.isInteger(stored) && stored >= 0 && stored < lessons.length
      ? stored
      : 0;
  const last = i === lessons.length - 1;
  const [title, a, b] = lessons[i];
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [i]);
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
        <LessonArt index={i} />
        <p>{a}</p>
        <p>{b}</p>
        <div className="line">
          <Button disabled={!i} onClick={() => set(i - 1)}>
            <ChevronLeft />
            Előző
          </Button>
          <Button
            css="primary"
            onClick={() => (last ? browse() : set(i + 1))}
          >
            {last ? "Mintatár" : "Következő"}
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
function linked() {
  const id = /^#minta\/(\d+)$/.exec(location.hash)?.[1];
  return (id && catalog[+id]) || null;
}
async function share(p) {
  const url = location.href.split("#")[0] + "#minta/" + p.id;
  try {
    if (navigator.share) await navigator.share({ title: p.name, url });
    else {
      await navigator.clipboard.writeText(url);
      alert("A link a vágólapra került.");
    }
  } catch {}
}
function App() {
  const [page, setPage] = useState(0),
    [pattern, open] = useState(linked),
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
  // Patterns have their own #minta/<id> link. The phone back button closes an
  // open pattern instead of leaving the app.
  useEffect(() => {
    const sync = () => open(linked());
    addEventListener("popstate", sync);
    return () => removeEventListener("popstate", sync);
  }, []);
  const show = (p) => {
    restore.current = window.scrollY;
    history.pushState({ detail: 1 }, "", "#minta/" + p.id);
    open(p);
  };
  // Leave the pattern: step back in history if we pushed it, else drop the hash.
  const leave = () =>
    history.state?.detail
      ? history.back()
      : location.hash &&
        history.replaceState(null, "", location.pathname + location.search);
  const back = () => {
    leave();
    open(null);
  };
  function go(i) {
    restore.current = 0;
    leave();
    setPage(i);
    open(null);
    choose(0);
    search("");
    filter("");
  }
  // Some browser engines return a Promise here. Effects must only return cleanup functions.
  // Return to the same spot in the grid after closing a pattern.
  const restore = React.useRef(0);
  useEffect(() => {
    window.scrollTo(0, pattern ? 0 : restore.current);
    if (!pattern) restore.current = 0;
  }, [pattern, page]);
  const list = (
    page === 3
      ? favorites.map((f) => (f.key ? f : (catalog[f.id] ?? f)))
      : catalog
  ).filter(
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
            <img src="./yarn.svg" alt="" />
            Hurok
          </button>
          <nav>{nav.map(link)}</nav>
          {link(nav[3], 3)}
        </div>
      </header>
      {pattern ? (
        <Detail
          p={pattern}
          back={back}
          fav={fav(pattern)}
          toggle={() => toggle(pattern)}
        />
      ) : page === 1 ? (
        <Learn browse={() => go(2)} />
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
            <h2>{page === 3 ? "Kedvencek" : "Mintatár"}</h2>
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
                open={() => show(p)}
              />
            ))}
          </div>
          {!list.length && (
            <section>
              {page === 3 && !favorites.length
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
history.scrollRestoration = "manual";
createRoot(document.getElementById("root")).render(<App />);
