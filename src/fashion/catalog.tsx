import { CategoryGrid } from "./library/CategoryGrid";
import { families, topics, tag, linked, pathFor } from "./library/topics";
import { styleRecords } from "./looks";
import { useState, useEffect, ReactNode } from "react";
import {
  ArrowUpRight,
  ArrowRight,
  ArrowLeft,
  Heart,
  ChevronRight,
  ChevronLeft,
  Plus,
  Check,
  Share2,
  Expand,
  X,
  SlidersHorizontal,
  Search,
  Bookmark,
  Sun,
  CloudSun,
  CloudRain,
  Wind,
} from "lucide-react";
import { useApp, Pic, go, day } from "./state";
import {
  findRows,
  Row,
  money,
  photo,
  budgets,
  occasions,
  price,
  forecasts,
  colors,
  categories,
  demo,
  slots,
} from "./model";
export const unique = (s: string[]) => Array.from(new Set(s.filter(Boolean)));
export const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
export function useInventory() {
  const a = useApp(),
    { rows, personal } = a;
  const goods = rows.filter((x) => x.kind === "product");
  const looks = rows.filter(
    (x) =>
      x.kind === "look" &&
      x.items.every((id) => goods.some((r) => r.id === id && !r.sold)),
  );
  const parts = (look: Row) => findRows(look.items, goods);
  const total = (l: Row, full = false) =>
    price(parts(l)) +
    (full ? price(findRows(l.extras, goods).filter((r) => !r.sold)) : 0);
  const pref = personal.prefs;
  const rating = (l: Row) => {
    const tags = [l.sub, l.occasion, l.season, ...parts(l).map((p) => p.color)]
      .join(" ")
      .toLowerCase();
    const occupation = /student|university/i.test(pref.job || "")
      ? "College"
      : /desk|office|engineer|developer|bank|teacher/i.test(pref.job || "")
        ? "Work"
        : "";
    const words = [
      pref.styles,
      pref.colors,
      pref.lifestyle,
      pref.job,
      occupation,
    ]
      .join(" ")
      .split(/[ ,]+/)
      .filter(Boolean);
    return (
      words.filter((v) => tags.includes(v.toLowerCase())).length * 3 +
      (l.season === pref.weather ? 6 : 0) +
      (l.feature ? 2 : 0) +
      (Number(pref.budget) >= total(l) ? 5 : 0) +
      (personal.saved.includes(l.id) ? 1 : 0)
    );
  };
  const ranked = [...looks].sort((x, y) => rating(y) - rating(x));
  return { ...a, goods, looks, parts, total, ranked, pref };
}
export function Back({ to, title }: { to: string; title: string }) {
  return (
    <a className="back" href={"#" + to}>
      <ArrowLeft />
      {title}
    </a>
  );
}
export function HeartBtn({ id }: { id: string }) {
  const { personal, toggle } = useApp();
  const saved = personal.saved.includes(id);
  return (
    <button
      className="circle"
      aria-pressed={saved}
      aria-label={saved ? "Unsave" : "Save"}
      onClick={() => toggle(id)}
    >
      <Heart fill={saved ? "currentColor" : "none"} />
    </button>
  );
}
export function Card({ r, full = false }: { r: Row; full?: boolean }) {
  const { rows } = useApp();
  const look = r.kind === "look";
  const amount = look
    ? price(
        findRows(full ? [...r.items, ...r.extras] : r.items, rows).filter(
          (x) => !x.sold,
        ),
      )
    : r.price;
  return (
    <article className={"card " + (look ? "editorial" : "retail")}>
      <a href={"#" + r.kind + "/" + r.id + (full && look ? "/complete" : "")}>
        <div className="frame">
          <Pic r={r} />
          {r.sponsored && <small className="label">Sponsored</small>}
        </div>
        <div className="caption">
          <small>{look ? r.sub : r.brand}</small>
          <strong>{r.title}</strong>
          <span>
            {r.sold ? "Unavailable" : "Approx. " + money(amount)}
            {look ? " · " + r.occasion : ""}
          </span>
        </div>
      </a>
      <HeartBtn id={r.id} />
    </article>
  );
}
export function Grid({ rows, full = false }: { rows: Row[]; full?: boolean }) {
  return (
    <div className="grid">
      {rows.map((r) => (
        <Card key={r.id} full={full} r={r} />
      ))}
    </div>
  );
}
export function Section({
  title,
  link,
  children,
  more = "See all",
}: {
  title: string;
  link?: string;
  children: ReactNode;
  more?: string;
}) {
  return (
    <section className="block">
      <div className="heading">
        <h2>{title}</h2>
        {link && (
          <a href={"#" + link}>
            {more}
            <ArrowRight />
          </a>
        )}
      </div>
      {children}
    </section>
  );
}
export function Chips({
  options,
  current,
  set,
  all = "All",
}: {
  options: string[];
  current: string;
  set: (x: string) => void;
  all?: string;
}) {
  return (
    <div className="chips">
      {(all ? ["", ...options] : options).map((x) => (
        <button key={x} aria-pressed={x === current} onClick={() => set(x)}>
          {x || all}
        </button>
      ))}
    </div>
  );
}
function Weather() {
  const { personal, change } = useApp();
  const w = personal.prefs.weather || "";
  const Icon =
    [Sun, CloudSun, Wind, CloudRain][forecasts.indexOf(w)] || CloudSun;
  return (
    <label className="weather">
      <Icon />
      <select
        aria-label="Weather for outfit suggestions"
        value={w}
        onChange={(e) => {
          if (change({ prefs: { ...personal.prefs, weather: e.target.value } }))
            document
              .querySelector(".today")
              ?.scrollIntoView({ behavior: "smooth", block: "center" });
        }}
      >
        <option value="">Dress for the weather</option>
        {forecasts.map((v) => (
          <option key={v}>{v}</option>
        ))}
      </select>
    </label>
  );
}
export function Home() {
  const { ranked, auth, pref, looks, goods, rows, personal } = useInventory();
  const name = (pref.name || auth.name || "").trim().split(" ")[0];
  const [i, step] = useState(0),
    [alt, next] = useState(0);
  const banners = rows
    .filter(
      (x) => x.kind === "banner" && looks.some((l) => l.id === x.items[0]),
    )
    .sort((a, b) => +b.feature - +a.feature);
  const slide = banners[i % banners.length];
  const main = looks.find((l) => l.id === slide?.items[0]) || ranked[0];
  const weather = pref.weather;
  const season =
    weather ||
    [
      "Cool",
      "Cool",
      "Mild",
      "Hot",
      "Hot",
      "Rainy",
      "Rainy",
      "Rainy",
      "Rainy",
      "Mild",
      "Mild",
      "Cool",
    ][new Date().getMonth()];
  const forDay = ranked.filter((l) => l.season === season);
  const today = forDay[(day() + alt) % forDay.length] || ranked[0];
  const recent = findRows(personal.recent, [...goods, ...looks]);
  const saved = findRows(personal.saved, [...goods, ...looks]);
  const popular = looks.filter((r) => r.feature);
  const promote = goods.filter((x) => x.feature && !x.sold);
  const picks = [6, 3, 4, 15, 8];
  const when = new Date().getHours();
  return (
    <>
      <div className="greeting">
        <span>
          Good {when < 12 ? "morning" : when < 17 ? "afternoon" : "evening"}
          {name ? ", " + name : ""}.
        </span>
        <Weather />
      </div>
      {main && (
        <section className="hero" key={slide?.id}>
          <img
            alt={main.title}
            src={
              slide?.images[0] ||
              (main.id === "look0"
                ? photo("hero")
                : main.images[0] || photo(main.id))
            }
          />
          <div className="heroText">
            <small className="kicker">
              <i />
              {slide?.sponsored
                ? "Sponsored"
                : main.occasion === "Weekend"
                  ? "The weekend collection"
                  : main.sub}
            </small>
            <h1>{slide?.title || main.title}</h1>
            <p>{slide?.desc || main.sub}</p>
            <div className="actions">
              <a className="btn white" href="#categories">
                Browse categories <ArrowRight />
              </a>
              <HeartBtn id={main.id} />
            </div>
            <a href={"#look/" + main.id} className="heroShop">
              Shop the look <ArrowUpRight />
            </a>
          </div>
          {banners.length > 1 && (
            <div className="slides">
              <span>
                {String(i + 1).padStart(2, "0")} /{" "}
                {String(banners.length).padStart(2, "0")}
              </span>
              <button
                aria-label="Previous banner"
                onClick={() => step((i + banners.length - 1) % banners.length)}
              >
                <ChevronLeft />
              </button>
              <button
                aria-label="Next banner"
                onClick={() => step((i + 1) % banners.length)}
              >
                <ChevronRight />
              </button>
            </div>
          )}
        </section>
      )}
      <Section title="Learn by category" link="categories" more="View all">
        <CategoryGrid compact />
      </Section>
      <Section title="Shop by occasion" link="explore" more="Explore all">
        <div className="occasions">
          {["College", "Work", "Date night", "Wedding", "Travel"].map(
            (v, j) => {
              const r =
                looks.find((l) => l.id === "look" + picks[j]) ||
                looks.find((l) => l.occasion === v);
              return (
                r && (
                  <a href={"#explore/" + encodeURIComponent(v)} key={v}>
                    <Pic r={r} />
                    <div>
                      {v}
                      <ArrowUpRight />
                    </div>
                  </a>
                )
              );
            },
          )}
        </div>
      </Section>
      {today && (
        <div className="today">
          <a className="todayImg" href={"#look/" + today.id}>
            <Pic r={today} />
          </a>
          <div>
            <small className="kicker">
              Outfit of the day · {season} weather
            </small>
            <h2>{today.title}</h2>
            <p>{today.desc.split("\n")[0]}</p>
            <a href={"#look/" + today.id} className="btn">
              Wear this today <ArrowRight />
            </a>
            {forDay.length > 1 && (
              <button className="under another" onClick={() => next(alt + 1)}>
                Another idea
              </button>
            )}
          </div>
        </div>
      )}
      <Section
        title={
          Object.keys(pref).length ? "Chosen for you" : "The seasonal edit"
        }
        link="profile"
        more="Personalise"
      >
        <Grid
          rows={(Object.keys(pref).length
            ? ranked
            : [...forDay, ...ranked.filter((l) => l.season !== season)]
          )
            .filter((l) => l !== today)
            .slice(0, 4)}
        />
      </Section>
      <Section title="Shop by budget" link="explore">
        <div className="budgets">
          {[...budgets, Infinity].map((v) => (
            <a key={v} href={"#explore/budget/" + v}>
              {isFinite(v) ? "Under " + money(v) : "Premium"}
              <ArrowUpRight />
            </a>
          ))}
        </div>
      </Section>
      {popular.length > 0 && (
        <Section title="Trending styles" link="explore">
          <Grid rows={popular.slice(-4)} />
        </Section>
      )}
      {promote.length > 0 && (
        <Section title="Featured products" link="shop">
          <Grid rows={promote.slice(0, 4)} />
        </Section>
      )}
      <Section title="Recently viewed" link="saved">
        {recent.length ? (
          <Grid rows={recent.slice(0, 4)} />
        ) : (
          <p>Your last few outfits and products will appear here.</p>
        )}
      </Section>
      <Section title="Saved for later" link="saved">
        {saved.length ? (
          <Grid rows={saved.slice(0, 4)} />
        ) : (
          <p>Tap the heart on a look to keep it here.</p>
        )}
      </Section>
    </>
  );
}
export function Explore({
  shop = false,
  filter = "",
  arg = "",
}: {
  shop?: boolean;
  filter?: string;
  arg?: string;
}) {
  const { looks, goods, total, rows } = useInventory();
  const [selected, selectTopics] = useState<string[]>(
    shop && filter === "topic" ? [arg] : [],
  );
  const subjects = topics.filter((t) => selected.includes(tag(t)));
  const [q, search] = useState(filter === "search" ? arg : ""),
    [a, setA] = useState(
      ["budget", "search", "style", "topic"].includes(filter) ? "" : filter,
    ),
    [type, pick] = useState(filter === "style" ? arg : ""),
    [limit, budget] = useState(filter === "budget" ? arg : ""),
    [order, sort] = useState(""),
    [color, tone] = useState(""),
    [available, stock] = useState(true);
  const pool = shop ? goods : looks;
  const premium = limit === "Infinity";
  const val = (r: Row) => (shop ? r.price : total(r, premium));
  const primary = (r: Row) => (shop ? r.cat : r.occasion);
  const list = pool.filter(
    (r) =>
      (!a || primary(r) === a) &&
      subjects.every((t) => linked(r, t)) &&
      (!type || r.sub === type) &&
      (!color ||
        (shop
          ? r.color === color
          : findRows(r.items, goods).some((x) => x.color === color))) &&
      (!available || !r.sold) &&
      (!limit || (premium ? val(r) >= 20000 : val(r) < Number(limit))) &&
      norm(
        [
          r.brand,
          r.title,
          r.sub,
          r.cat,
          r.color,
          r.desc,
          r.occasion,
          r.season,
          r.url,
        ].join(" "),
      ).includes(norm(q)),
  );
  if (order || limit === "Infinity")
    list.sort((x, y) => Number(order || -1) * (val(x) - val(y)));
  const styles = unique(
    pool.filter((r) => !a || primary(r) === a).map((r) => r.sub),
  );
  const guide = rows.find((x) => x.kind === "guide" && x.title === type);
  const clear = () => {
    selectTopics([]);
    setA("");
    pick("");
    search("");
    budget("");
    tone("");
    sort("");
    stock(true);
  };
  return (
    <>
      <div className="intro">
        <small className="kicker">
          {shop ? "The catalogue" : "Style directory"}
        </small>
        <h1>{shop ? "Shop menswear" : "Explore looks"}</h1>
        <p>
          {premium && !shop
            ? "₹20,000 and above, including the watch and other finishes. Untick any extra to recalculate."
            : shop
              ? "Indian prices are snapshots. Check sizes, final prices and stock at the store."
              : "Outfit estimates include core pieces and shoes. Accessories are optional."}
        </p>
      </div>
      <a
        className="under learnLink"
        href={shop ? "#categories" : "#categories/styles"}
      >
        {shop
          ? "Learn the differences between types"
          : "Learn about each style"}{" "}
        <ArrowRight />
      </a>
      <Chips
        options={unique(pool.map(primary))}
        current={a}
        set={(v) => {
          setA(v);
          selectTopics([]);
          pick("");
        }}
        all={shop ? "All products" : "All occasions"}
      />
      <div className="filters">
        <label className="query">
          <Search />
          <input
            placeholder={
              shop ? "Search brands or products" : "Search styles or seasons"
            }
            aria-label="Search"
            type="search"
            value={q}
            onChange={(e) => search(e.target.value)}
          />
        </label>
        <select
          aria-label="Style or category"
          value={type}
          onChange={(e) => pick(e.target.value)}
        >
          <option value="">{shop ? "All categories" : "All styles"}</option>
          {styles.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
        <select
          aria-label="Budget"
          value={limit}
          onChange={(e) => budget(e.target.value)}
        >
          <option value="">Any budget</option>
          {[500, ...budgets].map((v) => (
            <option value={v} key={v}>
              Under {money(v)}
            </option>
          ))}
          <option value="Infinity">Premium · ₹20,000+</option>
        </select>
        <select
          aria-label="Colour"
          value={color}
          onChange={(e) => tone(e.target.value)}
        >
          <option value="">All colours</option>
          {unique(goods.map((x) => x.color)).map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
        <select
          aria-label="Sort"
          value={order}
          onChange={(e) => sort(e.target.value)}
        >
          <option value="">Featured</option>
          <option value="1">Price low to high</option>
          <option value="-1">Price high to low</option>
        </select>
      </div>
      {shop && (
        <div className="topicControls">
          <select
            value=""
            aria-label="Filter products by topic"
            onChange={(e) => {
              if (e.target.value) selectTopics([...selected, e.target.value]);
            }}
          >
            <option value="">
              {subjects.length ? "Add another topic" : "Filter by topic"}
            </option>
            {families
              .filter((f) => f.key !== "styles")
              .map((f) => {
                const remaining = topics.filter(
                  (t) =>
                    t.family === f.key &&
                    !subjects.includes(t) &&
                    list.some((r) => linked(r, t)),
                );
                return remaining.length ? (
                  <optgroup key={f.key} label={f.name}>
                    {remaining.map((t) => (
                      <option key={tag(t)} value={tag(t)}>
                        {t.title}
                      </option>
                    ))}
                  </optgroup>
                ) : null;
              })}
          </select>
          {subjects.map((subject) => (
            <div className="subjectFilter" key={tag(subject)}>
              <a className="under" href={"#" + pathFor(subject)}>
                {subject.title} · {subject.family} <ArrowUpRight />
              </a>
              <button
                aria-label={"Remove " + subject.title + " from filters"}
                onClick={() =>
                  selectTopics(selected.filter((k) => k !== tag(subject)))
                }
              >
                <X />
              </button>
            </div>
          ))}
        </div>
      )}
      {guide && <Guide r={guide} />}
      <div className="line counter">
        <span>
          {list.length} {shop ? "products" : "outfits"}
        </span>
        {shop && (
          <label>
            <input
              type="checkbox"
              checked={available}
              onChange={(e) => stock(e.target.checked)}
            />{" "}
            Hide unavailable
          </label>
        )}
        <button className="under" onClick={clear}>
          Clear filters
        </button>
      </div>
      {list.length ? (
        <Grid rows={list} full={premium} />
      ) : (
        <p className="empty">
          No matches here. Try a different budget or clear the filters.
        </p>
      )}
      {!shop && (
        <Section title="Style guides">
          <div className="guideList">
            {rows
              .filter((r) => r.kind === "guide")
              .map((r) => (
                <a
                  key={r.id}
                  href={
                    !demo &&
                    import.meta.env.PROD &&
                    styleRecords.some(
                      (v) => v.guideId === r.id && v.style === r.title,
                    )
                      ? "/styles/" +
                        styleRecords.find((v) => v.guideId === r.id)!.slug +
                        "/"
                      : "#guide/" + r.id
                  }
                >
                  {r.title}
                  <ArrowUpRight />
                </a>
              ))}
          </div>
        </Section>
      )}
    </>
  );
}
function Guide({ r }: { r: Row }) {
  const { looks, goods } = useInventory(),
    look = findRows(r.items, looks)[0];
  const essentials = look && findRows(look.items, goods);
  return (
    <div className="guide">
      <h2>{r.title}</h2>
      <p>{r.desc}</p>
      {look && essentials && (
        <>
          <p>
            <b>Palette</b> · {unique(essentials.map((x) => x.color)).join(", ")}
            <br />
            <b>Essentials</b> · {essentials.map((x) => x.title).join(", ")}
            <br />
            <b>Accessories</b> ·{" "}
            {findRows(look.extras, goods)
              .map((p) => p.title)
              .join(", ")}
          </p>
          <a href={"#look/" + look.id} className="under">
            See the outfit <ArrowUpRight />
          </a>
        </>
      )}
    </div>
  );
}
export function Guides({ id }: { id: string }) {
  const { rows, looks } = useInventory(),
    guide = rows.find((r) => r.id === id && r.kind === "guide");
  return guide ? (
    <>
      <Back to="explore" title="Explore" />
      {topics
        .filter((t) => t.guide === guide.id)
        .map((t) => (
          <a key={t.key} className="under" href={"#" + pathFor(t)}>
            What is {t.title}? <ArrowRight />
          </a>
        ))}
      {guide.images[0] && <img className="strip" src={guide.images[0]} />}
      <Guide r={guide} />
      <Grid
        rows={looks.filter(
          (l) => guide.items.includes(l.id) || l.sub === guide.title,
        )}
      />
    </>
  ) : (
    <Missing />
  );
}
export function Missing() {
  return (
    <div className="intro">
      <h2>That item is unavailable.</h2>
      <Back to="home" title="Go home" />
    </div>
  );
}
export function Merchant({ r }: { r: Row }) {
  const { track } = useApp();
  return r.sold || !r.url ? (
    <span>Unavailable</span>
  ) : (
    <a
      className="under"
      href={r.affiliate || r.url}
      target="_blank"
      rel="noopener noreferrer sponsored"
      onClick={() => track("click", r.id)}
    >
      {r.affiliate ? "Affiliate link" : "Shop now"} <ArrowUpRight />
    </a>
  );
}
export function Detail({ id, options = "" }: { id: string; options?: string }) {
  const { rows, goods, parts, looks, show } = useInventory();
  const [zoom, enlarge] = useState(false),
    [index, pick] = useState(0),
    [selected, choose] = useState<string[]>(
      () =>
        rows
          .find((x) => x.id === id)
          ?.extras.filter(
            (k) => options === "complete" || options.split(",").includes(k),
          ) || [],
    ),
    [share, link] = useState("");
  const r = rows.find(
    (x) => x.id === id && (x.kind === "product" || x.kind === "look"),
  );
  if (!r || (r.kind === "look" && !looks.includes(r))) return <Missing />;
  const look = r.kind === "look",
    core = parts(r),
    extras = findRows(r.extras, goods).filter((x) => !x.sold);
  const cost = price([
    ...core,
    ...extras.filter((x) => selected.includes(x.id)),
  ]);
  const similar = goods
    .filter((x) => x.slot === r.slot && x.id !== id && !x.sold)
    .sort((a, b) => a.price - b.price);
  async function send() {
    const text =
      r!.title +
      " · " +
      money(look ? cost : r!.price) +
      (look ? " · " + core.map((p) => p.title).join(", ") : "");
    const url = demo
      ? ""
      : location.href.split("#")[0] +
        "#" +
        r!.kind +
        "/" +
        id +
        (look && selected.length ? "/" + selected.join(",") : "");
    try {
      if (navigator.share) {
        await navigator.share({
          title: r!.title,
          text,
          ...(url ? { url } : {}),
        });
      } else {
        await navigator.clipboard.writeText(text + " " + url);
        show("Copied to clipboard");
      }
    } catch {
      link(text + " " + url);
    }
  }
  return (
    <>
      <Back
        title={look ? "Explore looks" : "Shop"}
        to={look ? "explore" : "shop"}
      />
      <div className="detail">
        <div className="sticky">
          <button
            className={"bigphoto " + (!look ? "itemPhoto" : "")}
            onClick={() => enlarge(true)}
            aria-label="Zoom image"
          >
            <Pic r={r} index={index} eager />
            <Expand />
          </button>
          {r.images.length > 1 && (
            <div className="thumbs">
              {r.images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => pick(i)}
                  aria-label={"Image " + (i + 1)}
                >
                  <img src={img} />
                </button>
              ))}
            </div>
          )}
          {look && (
            <small>
              Style reference. The pieces below recreate the look. Fits and
              colours vary.
            </small>
          )}
        </div>
        <div>
          <small className="kicker">
            {r.sponsored ? "Sponsored · " : ""}
            {look ? r.sub + " / " + r.occasion : r.brand + " / " + r.sub}
          </small>
          <h1>{r.title}</h1>
          <p className="price">
            {look ? "Estimated total · " : "Approx. "}
            {money(look ? cost : r.price)}
          </p>
          <div className="actions">
            {look ? (
              <a
                className="btn"
                href={"#studio/" + id + "/" + selected.join(",")}
              >
                Customise <ArrowRight />
              </a>
            ) : (
              <Merchant r={r} />
            )}
            <HeartBtn id={id} />
            <button className="circle" aria-label="Share" onClick={send}>
              <Share2 />
            </button>
          </div>
          {share && (
            <textarea
              aria-label="Copy to share"
              readOnly
              value={share}
              onFocus={(e) => e.target.select()}
            />
          )}
          <p>{r.desc}</p>
          <div className="learnTags">
            {topics
              .filter((t) =>
                look
                  ? t.title === r.sub && t.family === "styles"
                  : linked(r, t),
              )
              .map((t) => (
                <a className="under" href={"#" + pathFor(t)} key={tag(t)}>
                  Learn about {t.title}
                  {t.key === "oxford" ? " " + t.family : ""} <ArrowUpRight />
                </a>
              ))}
          </div>
          {look ? (
            <>
              {core.length !== r.items.length && (
                <p>Some pieces were removed. Total excludes missing pieces.</p>
              )}
              {[core, extras].map(
                (arr, j) =>
                  arr.length > 0 && (
                    <div className="pieces" key={j}>
                      <h3>{j ? "Optional finishes" : "In this look"}</h3>
                      {arr.map((p) => {
                        const cheaper = goods
                          .filter(
                            (t) =>
                              !t.sold &&
                              t.slot === p.slot &&
                              t.price < p.price &&
                              (t.sub === p.sub ||
                                t.color === p.color ||
                                t.slot === "Watch"),
                          )
                          .sort((a, b) => a.price - b.price)[0];
                        return (
                          <div key={p.id} className="piece">
                            {!!j && (
                              <input
                                aria-label={"Include " + p.title}
                                type="checkbox"
                                checked={selected.includes(p.id)}
                                onChange={(e) =>
                                  choose(
                                    e.target.checked
                                      ? [...selected, p.id]
                                      : selected.filter((x) => x !== p.id),
                                  )
                                }
                              />
                            )}
                            <a href={"#product/" + p.id} className="mini">
                              <Pic r={p} />
                            </a>
                            <div>
                              <small>
                                {p.brand} · {p.slot}
                              </small>
                              <a href={"#product/" + p.id}>
                                <b>{p.title}</b>
                              </a>
                              {cheaper && (
                                <a
                                  className="alt"
                                  href={"#product/" + cheaper.id}
                                >
                                  Alternative · {money(cheaper.price)}{" "}
                                  <ArrowUpRight />
                                </a>
                              )}
                            </div>
                            <aside>
                              {money(p.price)}
                              <Merchant r={p} />
                            </aside>
                          </div>
                        );
                      })}
                    </div>
                  ),
              )}
              <p>
                Estimate before delivery. Select extras to update it. Already
                own something? Replace it in the studio.
              </p>
              <a
                className="under"
                href={"#explore/style/" + encodeURIComponent(r.sub)}
              >
                Read the style guide <ArrowRight />
              </a>
            </>
          ) : (
            <>
              <p>
                Confirm the listed price, size and availability with the seller.{" "}
                {r.affiliate
                  ? "Ascend may earn a commission from this link."
                  : ""}
              </p>
              <a className="btn" href={"#studio/" + id}>
                Build around this <Plus />
              </a>
            </>
          )}
        </div>
      </div>
      {zoom && (
        <div
          className="zoom"
          role="dialog"
          aria-modal="true"
          aria-label="Zoomed photograph"
          onKeyDown={(e) => {
            if (e.key === "Escape") enlarge(false);
          }}
        >
          <button
            autoFocus
            className="circle"
            onClick={() => enlarge(false)}
            aria-label="Close zoom"
          >
            <X />
          </button>
          <div>
            <Pic r={r} index={index} eager />
          </div>
        </div>
      )}
      <Section title={look ? "More looks" : "Wear it with"}>
        <Grid
          rows={looks
            .filter((x) =>
              look
                ? x.id !== id && x.occasion === r.occasion
                : [...x.items, ...x.extras].includes(id),
            )
            .concat(looks.filter((x) => x.id !== id))
            .filter((x, i, a) => a.indexOf(x) === i)
            .slice(0, 4)}
        />
      </Section>
      {!look && similar.length > 0 && (
        <Section title="Compare prices">
          <Grid rows={similar.slice(0, 4)} />
        </Section>
      )}
    </>
  );
}
export function Grooming() {
  const { rows, goods } = useInventory(),
    [tab, set] = useState("");
  const all = rows.filter((x) => x.kind === "care");
  return (
    <>
      <div className="intro">
        <small className="kicker">The essentials</small>
        <h1>Grooming</h1>
        <p>
          Start with one habit. Choose products that work for your skin and your
          routine.
        </p>
      </div>
      <a className="under learnLink" href="#categories/grooming">
        Browse six grooming topics <ArrowRight />
      </a>
      <Chips options={unique(all.map((x) => x.sub))} current={tab} set={set} />
      <div className="reading">
        {all
          .filter((x) => !tab || x.sub === tab)
          .map((r, i) => (
            <details key={r.id} open={i === 0}>
              <summary>
                <small>{r.sub}</small>
                {r.title}
                <Plus />
              </summary>
              {r.images[0] && <img src={r.images[0]} className="strip" />}
              <p>{r.desc}</p>
              {r.source && (
                <a
                  target="_blank"
                  rel="noopener noreferrer"
                  className="under"
                  href={r.source}
                >
                  Source · {new URL(r.source).hostname} <ArrowUpRight />
                </a>
              )}
              <div>
                {findRows(r.items, goods).map((p) => (
                  <a className="piece" href={"#product/" + p.id} key={p.id}>
                    <span className="mini">
                      <Pic r={p} />
                    </span>
                    {p.brand} {p.title} · {money(p.price)}
                    <ChevronRight />
                  </a>
                ))}
              </div>
            </details>
          ))}
      </div>
      <Section title="Bathroom shelf" link="shop/Grooming">
        <Grid rows={goods.filter((r) => r.cat === "Grooming").slice(0, 4)} />
      </Section>
    </>
  );
}
