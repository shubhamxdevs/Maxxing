import { useState, useEffect } from "react";
import {
  Plus,
  ArrowRight,
  ArrowUpRight,
  Trash2,
  Check,
  ArrowLeft,
  Upload,
  X,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useApp, Pic, go, imageFile, read } from "./state";
import { useInventory, Section, Grid, Chips, unique } from "./catalog";
import {
  uid,
  colors,
  slots,
  dateKey,
  money,
  price,
  blank,
  Row,
  findRows,
  Combo,
  demo,
} from "./model";
import { decode } from "../atelier/catalog";
function usePieces() {
  const app = useInventory();
  const owned: Row[] = app.personal.clothes.map((t) => ({
    ...blank("product", t.id),
    ...t,
    brand: "My wardrobe",
    images: [t.image],
  }));
  const pool = [...owned, ...app.goods];
  return { ...app, owned, pool };
}
function sample(e: React.MouseEvent<HTMLImageElement>) {
  const img = e.currentTarget,
    b = img.getBoundingClientRect(),
    c = document.createElement("canvas");
  c.width = c.height = 1;
  const ctx = c.getContext("2d")!;
  ctx.drawImage(
    img,
    ((e.clientX - b.x) / b.width) * img.naturalWidth,
    ((e.clientY - b.y) / b.height) * img.naturalHeight,
    1,
    1,
    0,
    0,
    1,
    1,
  );
  const px = ctx.getImageData(0, 0, 1, 1).data;
  const dist = (hex: string) =>
    [0, 1, 2].reduce(
      (n, i) =>
        n + Math.pow(parseInt(hex.slice(i * 2 + 1, i * 2 + 3), 16) - px[i], 2),
      0,
    );
  return Object.keys(colors).sort(
    (x, y) => dist(colors[x]) - dist(colors[y]),
  )[0];
}
function FileField({ set }: { set: (s: string) => void }) {
  const { show } = useApp();
  const [pending, wait] = useState(false);
  return (
    <label className="btn outline">
      <Upload />
      {pending ? "Preparing photo" : "Choose photo"}
      <input
        hidden
        type="file"
        disabled={pending}
        accept="image/jpeg,image/png,image/webp"
        onChange={async (e) => {
          const f = e.target.files?.[0];
          if (!f) return;
          wait(true);
          try {
            set(await imageFile(f, 760));
          } catch (e) {
            show(String(e));
          } finally {
            wait(false);
          }
        }}
      />
    </label>
  );
}
function Board({ items }: { items: Row[] }) {
  return (
    <div className="board">
      {items.map((p) => (
        <div key={p.id}>
          <div className="boardImg">
            <Pic r={p} />
          </div>
          <small>
            {p.slot} · {p.color || p.brand}
          </small>
          <b>{p.title}</b>
        </div>
      ))}
    </div>
  );
}
function Advice({
  items,
  pref,
}: {
  items: Row[];
  pref: Record<string, string>;
}) {
  const swatches = unique(items.map((p) => p.color));
  const bold = swatches.filter((c) =>
    ["Yellow", "Green", "Pink", "Red", "Purple", "Blue", "Gold"].includes(c),
  );
  const neutrals = swatches.filter((c) =>
    ["White", "Grey", "Black", "Cream", "Beige", "Navy"].includes(c),
  );
  const fit =
    pref.build === "Long torso"
      ? "A higher rise and a tuck can move the waistline up."
      : pref.build === "Long legs"
        ? "Try an untucked overshirt ending just below the belt."
        : pref.build === "Broad shoulders"
          ? "Try a straight leg to echo the shoulder line."
          : pref.build === "Fuller waist"
            ? "Look for a straight drape. Check the waistband seated as well as standing."
            : pref.build === "Lean"
              ? "Try a textured layer for more structure."
              : "Check the shoulder seam and trouser length before changing size.";
  const shoe = items.find((x) => x.slot === "Shoes"),
    belt = items.find((x) => x.slot === "Belt");
  return (
    <div className="note">
      <div className="swatches">
        {swatches.map((c) => (
          <span key={c}>
            <i style={{ background: colors[c] }} />
            {c}
          </span>
        ))}
      </div>
      <p>
        {swatches.length < 2
          ? "Choose another colour to compare."
          : bold.length > 1
            ? "Two strong colours stand out. For a quieter version keep " +
              bold[0] +
              " and replace " +
              bold[1] +
              " with a neutral."
            : swatches.length === 2 && neutrals.length === 2
              ? "These neutrals sit quietly together. Use a change in texture to separate the layers."
              : swatches.length >= 5
                ? "Try repeating the shoe colour on your belt or bag to simplify the palette."
                : "The palette has one clear focus. Repeat a neutral at the shoes to tie it together."}{" "}
        {shoe &&
          belt &&
          shoe.color !== belt.color &&
          "For formal wear, try matching the shoe and belt leather."}
      </p>
      <small>
        {fit}{" "}
        {Number(pref.height) > 0 &&
          (Number(pref.height) < 168
            ? "Try a clean hem to keep the leg line uninterrupted."
            : "Check sleeve and inseam measurements against your own clothes.")}
      </small>
    </div>
  );
}
const essential = (items: Row[]) =>
  items.some((x) => x.slot === "Shoes") &&
  (items.some((x) => x.slot === "Set") ||
    ["Top", "Bottom"].every((s) => items.some((x) => x.slot === s)));
export function Studio({
  id,
  optionsText = "",
}: {
  id: string;
  optionsText?: string;
}) {
  const { pool, looks, owned, personal, change, show, parts, goods } =
    usePieces();
  const look = looks.find((l) => l.id === id),
    item = pool.find((p) => p.id === id);
  const [sel, set] = useState<string[]>(() =>
    look
      ? [
          ...look.items,
          ...look.extras.filter(
            (z) =>
              optionsText.split(",").includes(z) &&
              goods.some((g) => !g.sold && g.id === z),
          ),
        ]
      : personal.sets.find((s) => s.id === id)?.items ||
        (item ? [id] : id === "blank" ? [] : looks[0]?.items || []),
  );
  const [slot, pick] = useState(item?.slot === "Top" ? "Bottom" : "Top"),
    [compare, pin] = useState<string[]>([]),
    [mode, source] = useState("All"),
    [color, tone] = useState(""),
    [ref, upload] = useState(""),
    [name, label] = useState(""),
    [q, search] = useState("");
  const items = findRows(sel, pool);
  const options = pool.filter(
    (x) =>
      !x.sold &&
      x.slot === slot &&
      (!color || x.color === color) &&
      (mode === "All" || (mode === "Mine") === owned.includes(x)) &&
      (x.title + x.brand).toLowerCase().includes(q.toLowerCase()),
  );
  function choose(p: Row) {
    const next = items.filter(
      (x) =>
        x.slot !== p.slot &&
        !(p.slot === "Set" && ["Bottom", "Top"].includes(x.slot)) &&
        !(x.slot === "Set" && ["Bottom", "Top"].includes(p.slot)),
    );
    set([...next.map((x) => x.id), ...(sel.includes(p.id) ? [] : [p.id])]);
  }
  function save() {
    if (!name.trim() || !sel.length) return;
    const key = uid();
    if (
      change({
        sets: [{ id: key, title: name.trim(), items: sel }, ...personal.sets],
      })
    ) {
      show("Saved in My wardrobe");
      label("");
    }
  }
  const matched = looks.find(
    (x) =>
      x.items.length === items.length && x.items.every((z) => sel.includes(z)),
  );
  const [toneIndex, skin] = useState(
    Math.max(
      0,
      ["Light", "Medium", "Olive", "Deep", "Rich"].indexOf(
        personal.prefs.tone || "Medium",
      ),
    ),
  );
  const skinColors = ["#efd1b4", "#cf9a71", "#b78451", "#965f40", "#593525"];
  const gaps = unique(items.map((x) => x.color)).filter((x) => colors[x]);
  const [draft, adjust] = useState(personal.prefs);
  const near = looks
    .filter((l) =>
      l.items.some((k) =>
        items.some(
          (t) =>
            t.id === k ||
            (t.color &&
              t.color === goods.find((h) => h.id === k)?.color &&
              t.slot === goods.find((h) => h.id === k)?.slot),
        ),
      ),
    )
    .sort((a, b) => price(parts(a)) - price(parts(b)));
  return (
    <>
      <div className="intro">
        <small className="kicker">Mix and match</small>
        <h1>Outfit studio</h1>
        <p>
          Build a board from your wardrobe and the shop. Pin a version, then
          swap a piece to compare.
        </p>
      </div>
      <div className="studio">
        <div>
          <div className="line">
            <h2>Your look</h2>
            <button className="under" onClick={() => set([])}>
              Clear
            </button>
          </div>
          {sel.length ? (
            <>
              <Board items={items} />
              <div className="line">
                <b>{money(price(items))} to buy</b>
                <button className="under" onClick={() => pin([...sel])}>
                  Pin to compare
                </button>
              </div>
              <p>
                {essential(items)
                  ? "Core pieces covered."
                  : "Add a top, bottom and shoes, or an ethnic set and shoes."}{" "}
                {matched && (
                  <a href={"#look/" + matched.id} className="under">
                    See full look <ArrowUpRight />
                  </a>
                )}
              </p>
              <Advice items={items} pref={draft} />
              <details className="well">
                <summary>
                  Colour & fit preview <Plus />
                </summary>
                <p>
                  Compare fabric swatches against a skin tone. This is a colour
                  study. Fit advice uses the proportions you select.
                </p>
                <div
                  className="tones"
                  style={{ background: skinColors[toneIndex] }}
                >
                  {gaps.map((x) => (
                    <i key={x} title={x} style={{ background: colors[x] }} />
                  ))}
                </div>
                <label>
                  Skin tone
                  <input
                    type="range"
                    min={0}
                    max={4}
                    value={toneIndex}
                    onChange={(e) => skin(+e.target.value)}
                  />
                </label>
                <label>
                  Height in cm
                  <input
                    type="number"
                    min="1"
                    value={draft.height || ""}
                    onChange={(e) =>
                      adjust({ ...draft, height: e.target.value })
                    }
                  />
                </label>
                <label>
                  Proportions
                  <select
                    value={draft.build || ""}
                    onChange={(e) =>
                      adjust({ ...draft, build: e.target.value })
                    }
                  >
                    <option value="">General fit</option>
                    {[
                      "Broad shoulders",
                      "Long torso",
                      "Long legs",
                      "Fuller waist",
                      "Lean",
                      "Balanced",
                    ].map((k) => (
                      <option key={k}>{k}</option>
                    ))}
                  </select>
                </label>
              </details>
              <form
                className="line"
                onSubmit={(e) => {
                  e.preventDefault();
                  save();
                }}
              >
                <input
                  aria-label="Look name"
                  placeholder="Name this combination"
                  value={name}
                  maxLength={80}
                  required
                  onChange={(e) => label(e.target.value)}
                />
                <button className="btn">Save look</button>
              </form>
            </>
          ) : (
            <p>Choose a piece to start your outfit.</p>
          )}
          {!!compare.length && (
            <div className="compare">
              <div className="line">
                <h3>Pinned · {money(price(findRows(compare, pool)))}</h3>
                <button onClick={() => pin([])} aria-label="Remove comparison">
                  <X />
                </button>
              </div>
              <div className="side">
                <div>
                  <b>Current</b>
                  <Board items={items} />
                </div>
                <div>
                  <b>Pinned</b>
                  <Board items={findRows(compare, pool)} />
                </div>
              </div>
              <button
                className="under"
                onClick={() => {
                  pin(sel);
                  set(compare);
                }}
              >
                Swap looks
              </button>
            </div>
          )}
        </div>
        <div>
          <h2>Choose a piece</h2>
          <details className="well">
            <summary>
              Match a reference photo <Upload />
            </summary>
            <p>
              Choose the garment type, then tap its colour in the photo. Repeat
              for each piece. Matching uses the pixel you select. No AI
              recognition or virtual try-on.
            </p>
            <FileField set={upload} />
            {ref && (
              <img
                className="tap"
                src={ref}
                onClick={(e) => tone(sample(e))}
                alt="Tap to sample a colour"
              />
            )}
          </details>
          <Chips
            options={slots.filter((x) => x !== "Care")}
            current={slot}
            set={(s) => {
              pick(s);
              search("");
              tone("");
            }}
            all=""
          />
          <div className="filters">
            <select
              aria-label="Source"
              value={mode}
              onChange={(e) => source(e.target.value)}
            >
              <option>All</option>
              <option>Mine</option>
              <option>Shop</option>
            </select>
            <select
              aria-label="Match colour"
              value={color}
              onChange={(e) => tone(e.target.value)}
            >
              <option value="">All colours</option>
              {Object.keys(colors).map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
            <input
              placeholder="Search pieces"
              value={q}
              onChange={(e) => search(e.target.value)}
            />
          </div>
          <div className="rail">
            {options.map((p) => (
              <button
                key={p.id}
                aria-pressed={sel.includes(p.id)}
                onClick={() => choose(p)}
              >
                <span>
                  <Pic r={p} />
                  {sel.includes(p.id) && <Check />}
                </span>
                <b>{p.title}</b>
                <small>{p.price ? money(p.price) : "Owned"}</small>
              </button>
            ))}
          </div>
          {!options.length && (
            <p>
              No exact match. Try a different colour or{" "}
              <a className="under" href="#wardrobe">
                add your own piece
              </a>
              .
            </p>
          )}
          <p>
            Use the same piece again to remove it. Owned clothes cost ₹0 on this
            board.
          </p>
        </div>
      </div>
      {!!near.length && (
        <Section title="Looks that use similar pieces">
          <Grid rows={near.slice(0, 4)} />
        </Section>
      )}
    </>
  );
}
export function Saved() {
  const { personal, goods, looks } = useInventory();
  const saved = findRows(personal.saved, [...looks, ...goods]);
  return (
    <>
      <div className="intro">
        <h1>Saved</h1>
        <a href="#wardrobe" className="under">
          Your custom outfits <ArrowRight />
        </a>
      </div>
      {saved.length ? (
        <Grid rows={saved} />
      ) : (
        <p>Tap the heart on a product or outfit to keep it here.</p>
      )}
      <Section title="Recently viewed">
        <Grid rows={findRows(personal.recent, [...goods, ...looks])} />
      </Section>
    </>
  );
}
export function Wardrobe() {
  const {
    personal: p,
    change,
    show,
    owned,
    looks,
    pool,
    goods,
    account,
    auth,
  } = usePieces();
  const [pic, picture] = useState(""),
    [color, tone] = useState("Black"),
    [offset, week] = useState(0),
    [filter, by] = useState("");
  const [title, name] = useState(""),
    [slot, type] = useState("Top"),
    [occasion, where] = useState("Everyday");
  const date = new Date();
  date.setDate(date.getDate() - ((date.getDay() + 6) % 7) + offset * 7);
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(date);
    d.setDate(date.getDate() + i);
    return d;
  });
  function add() {
    if (!title.trim() || !pic) return;
    if (
      change({
        clothes: [
          { id: uid(), title: title.trim(), image: pic, color, slot, occasion },
          ...p.clothes,
        ],
      })
    ) {
      picture("");
      name("");
      show("Added to wardrobe");
    }
  }
  const choices = [...p.sets, ...looks];
  function wear(id: string, d: string) {
    change({
      history: [
        { id, date: d },
        ...p.history.filter((x) => x.id !== id || x.date !== d),
      ].slice(0, 1500),
    });
  }
  const old =
    read<{ favourites?: string[] }>(
      "ascend.style.v2." + (auth.user?.id || "local"),
      {},
    ).favourites || [];
  return (
    <>
      <div className="intro">
        <small className="kicker">
          {p.clothes.length} pieces · {p.sets.length} combinations
        </small>
        <h1>My wardrobe</h1>
        <p>
          {auth.user
            ? "Photos and plans are private to this account."
            : "Guest and preview changes stay in this browser. Sign in before adding clothes to sync them."}
        </p>
        <a href="#studio/blank" className="btn">
          Make an outfit <Plus />
        </a>
      </div>
      <details className="well" open={!owned.length}>
        <summary>
          Add clothing <Upload />
        </summary>
        <form
          className="form"
          onSubmit={(e) => {
            e.preventDefault();
            add();
          }}
        >
          <FileField set={picture} />
          {pic && (
            <div>
              <img
                className="tap"
                alt="Tap to sample your garment colour"
                src={pic}
                onClick={(e) => tone(sample(e))}
              />
              <small>Tap the garment to pick its colour.</small>
            </div>
          )}
          <label>
            Piece
            <input
              required
              maxLength={85}
              placeholder="My everyday shirt"
              value={title}
              onChange={(e) => name(e.target.value)}
            />
          </label>
          <label>
            Type
            <select value={slot} onChange={(e) => type(e.target.value)}>
              {slots
                .filter((x) => x !== "Care")
                .map((x) => (
                  <option key={x}>{x}</option>
                ))}
            </select>
          </label>
          <label>
            Colour
            <select value={color} onChange={(e) => tone(e.target.value)}>
              {Object.keys(colors).map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <label>
            Occasion
            <input
              required
              maxLength={60}
              value={occasion}
              onChange={(e) => where(e.target.value)}
            />
          </label>
          <button className="btn" disabled={!pic}>
            Add to wardrobe
          </button>
        </form>
      </details>
      {owned.length > 0 && (
        <>
          <Chips
            current={filter}
            set={by}
            options={unique(owned.map((x) => x.slot))}
          />
          <div className="grid">
            {owned
              .filter((x) => !filter || x.slot === filter)
              .map((x) => (
                <div className="card retail" key={x.id}>
                  <a href={"#studio/" + x.id}>
                    <div className="frame">
                      <Pic r={x} />
                    </div>
                    <b>{x.title}</b>
                    <p>
                      {x.color} · {x.occasion}
                    </p>
                  </a>
                  <button
                    className="circle"
                    aria-label="Remove garment"
                    onClick={() => {
                      if (p.sets.some((s) => s.items.includes(x.id)))
                        return show(
                          "Remove saved looks containing this item first.",
                        );
                      if (confirm("Remove this photo and piece?"))
                        change({
                          clothes: p.clothes.filter((c) => c.id !== x.id),
                        });
                    }}
                  >
                    <Trash2 />
                  </button>
                </div>
              ))}
          </div>
        </>
      )}
      <Section title="Your capsule">
        <p>
          A starting rotation of five pieces. Choose an owned item first, then
          fill any gaps.
        </p>
        {["a2", "a3", "b5", "a1", "product-280026"].map((id) => {
          const g = goods.find((x) => x.id === id);
          if (!g) return null;
          const mine = owned.find(
            (x) =>
              x.slot === g.slot &&
              (x.color === g.color || x.slot === "Shoes" || x.slot === "Layer"),
          );
          return (
            <a
              className="piece"
              key={id}
              href={mine ? "#studio/" + mine.id : "#product/" + g.id}
            >
              <span className="mini">
                <Pic r={mine || g} />
              </span>
              <div>
                <b>{mine?.title || g.title}</b>
                <small>
                  {mine ? "In your wardrobe" : "Missing · " + money(g.price)}
                </small>
              </div>
              <ChevronRight />
            </a>
          );
        })}
      </Section>
      <Section title="Saved combinations" link="studio" more="Create">
        {!p.sets.length && (
          <p>Save a board in the studio to plan or repeat it here.</p>
        )}
        <div className="sets">
          {p.sets.map((s) => (
            <div key={s.id} className="well">
              <h3>{s.title}</h3>
              <Board items={findRows(s.items, pool)} />
              <div className="line">
                <a className="under" href={"#studio/" + s.id}>
                  Restyle
                </a>
                <button className="under" onClick={() => wear(s.id, dateKey())}>
                  Wore today
                </button>
                <button
                  aria-label="Delete combination"
                  onClick={() => {
                    if (
                      confirm("Delete this combination and its planned dates?")
                    )
                      change({
                        sets: p.sets.filter((x) => x !== s),
                        plan: Object.fromEntries(
                          Object.entries(p.plan).filter(([, v]) => v !== s.id),
                        ),
                      });
                  }}
                >
                  <Trash2 />
                </button>
              </div>
            </div>
          ))}
        </div>
      </Section>
      {!!old.length && (
        <Section title="Previous Ascend favourites">
          {old.map((k) => (
            <p key={k}>
              {Object.values(decode(k) || {})
                .filter((v) => v !== "None")
                .join(" · ")}
            </p>
          ))}
        </Section>
      )}
      <Section title="Week planner">
        <div className="line">
          <button
            className="circle"
            aria-label="Previous week"
            onClick={() => week(offset - 1)}
          >
            <ChevronLeft />
          </button>
          <button onClick={() => week(0)}>This week</button>
          <button
            className="circle"
            aria-label="Next week"
            onClick={() => week(offset + 1)}
          >
            <ChevronRight />
          </button>
        </div>
        {days.map((d) => {
          const key = dateKey(d);
          return (
            <div className="plan" key={key}>
              <b>
                {d.toLocaleDateString("en-IN", {
                  weekday: "short",
                  day: "numeric",
                  month: "short",
                })}
              </b>
              <select
                aria-label={key}
                value={p.plan[key] || ""}
                onChange={(e) => {
                  const plan = { ...p.plan };
                  if (e.target.value) plan[key] = e.target.value;
                  else delete plan[key];
                  change({ plan });
                }}
              >
                <option value="">Select an outfit</option>
                {choices.map((x) => (
                  <option value={x.id} key={x.id}>
                    {x.title}
                  </option>
                ))}
              </select>
              <button
                disabled={!p.plan[key] || key > dateKey()}
                onClick={() => wear(p.plan[key], key)}
              >
                {p.history.some((x) => x.date === key && x.id === p.plan[key])
                  ? "Logged"
                  : "Log wear"}
              </button>
            </div>
          );
        })}
      </Section>
      <Section title="Wear history">
        {!p.history.length && (
          <p>Choose a past or current date above to log an outfit.</p>
        )}
        {p.history.map((x) => (
          <div key={x.date + x.id} className="line plan">
            <span>{x.date}</span>
            <b>
              {choices.find((y) => y.id === x.id)?.title || "Archived look"}
            </b>
            <button
              aria-label="Remove entry"
              onClick={() =>
                change({ history: p.history.filter((t) => t !== x) })
              }
            >
              <X />
            </button>
          </div>
        ))}
      </Section>
    </>
  );
}
