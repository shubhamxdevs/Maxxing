import { collection, photos, tags } from "./watches";
import "./picks.css";
import { useState, useRef } from "react";
import {
  Plus,
  ArrowUpRight,
  ChevronRight,
  Bookmark,
  Search,
  Trash2,
  Pencil,
  ArrowLeft,
  Check,
  Star,
  ImagePlus,
  X,
} from "lucide-react";
import {
  blank,
  defaults,
  demo,
  useLibrary,
  type Row,
  type Kind,
} from "./content";
import type { Go, Prefs } from "../atelier/preferences";
import { Statue } from "./Statue";
import { looks } from "../atelier/catalog";
const sections: Record<Kind, string> = {
  product: "Products",
  category: "Categories",
  note: "Interview notes",
  look: "Lookbook",
  message: "Dashboard",
};
export function Admin() {
  const { admin, rows, save, busy } = useLibrary();
  const [tab, choose] = useState<Kind>("product"),
    [search, q] = useState(""),
    [filter, setFilter] = useState(""),
    [draft, edit] = useState<Row | null>(null),
    [warning, warn] = useState(""),
    [loading, load] = useState(false);
  const depts = rows.filter((x) => x.kind === "category" && !x.hidden);
  const list = rows.filter(
    (x) =>
      x.kind === tab &&
      (!filter || x.group === filter) &&
      [x.title, x.group].join(" ").toLowerCase().includes(search.toLowerCase()),
  );
  const known = (id: string) => defaults.some((v) => v.id === id);
  const dlg = useRef<HTMLDialogElement>(null);
  if (!admin) return <p>Only designated administrators can open this page.</p>;
  function open(v: Row) {
    warn("");
    edit(v);
    dlg.current?.showModal();
  }
  function patch(v: Partial<Row>) {
    edit((old) => (old ? { ...old, ...v } : null));
  }
  async function photo(file: File) {
    if (
      !["image/png", "image/jpeg", "image/webp"].includes(file.type) ||
      file.size > 10000000
    ) {
      warn("Choose a JPG, PNG or WebP under 10 MB.");
      return;
    }
    load(true);
    warn("");
    try {
      const img = await createImageBitmap(file);
      const el = document.createElement("canvas"),
        scale = Math.min(1, 1100 / Math.max(img.width, img.height));
      el.width = Math.max(1, Math.round(img.width * scale));
      el.height = Math.max(1, Math.round(img.height * scale));
      el.getContext("2d")!.drawImage(img, 0, 0, el.width, el.height);
      img.close();
      for (const q of [0.86, 0.72, 0.53, 0.35]) {
        const image = el.toDataURL("image/webp", q);
        if (image.startsWith("data:image/webp;") && image.length <= 260000) {
          patch({ image });
          return;
        }
      }
      warn("Use a smaller image.");
    } catch {
      warn("This image could not be decoded.");
    } finally {
      load(false);
    }
  }
  async function commit(v: Row, op = "save") {
    warn("");
    if (
      op === "delete" &&
      v.kind === "category" &&
      rows.some((x) => x.kind === "product" && x.group === v.id)
    ) {
      warn("Move or delete the items in this category first.");
      return;
    }
    if (
      op === "delete" &&
      !confirm("Remove “" + v.title + "” from shared content?")
    )
      return;
    try {
      if (op === "save") {
        if (
          !v.title.trim() ||
          (["product", "note"].includes(v.kind) &&
            (!v.body.trim() || !v.group.trim()))
        )
          throw Error("Complete the title, category and description.");
        if (v.kind === "product" && !v.image)
          throw Error("Choose a product photo.");
        if (
          v.kind === "category" &&
          depts.some(
            (x) =>
              x.id !== v.id &&
              x.title.toLowerCase() === v.title.trim().toLowerCase(),
          )
        )
          throw Error("This category already exists.");
        if (v.url && new URL(v.url).protocol !== "https:")
          throw Error("Use an HTTPS product link.");
      }
      await save(
        v.id,
        op === "reset"
          ? undefined
          : op === "delete"
            ? known(v.id)
              ? { ...v, hidden: true }
              : undefined
            : { ...v, title: v.title.trim(), group: v.group.trim() },
      );
      dlg.current?.close();
      edit(null);
      warn(op === "delete" ? "Removed." : "Changes saved.");
    } catch (e) {
      warn((e as Error).message);
    }
  }
  return (
    <section className="gPage">
      <h1>Content admin</h1>
      <p>
        {demo
          ? "Preview mode · Changes stay in this browser."
          : "Saved changes appear for everyone when they refresh."}
      </p>
      <div className="atChips">
        {(Object.keys(sections) as Kind[]).map((k) => (
          <button
            key={k}
            aria-pressed={tab === k}
            onClick={() => {
              choose(k);
              q("");
              setFilter("");
              warn("");
            }}
          >
            {sections[k]}
          </button>
        ))}
      </div>
      <div className="gTools">
        <input
          aria-label="Search content"
          placeholder="Search by title…"
          value={search}
          onChange={(e) => q(e.target.value)}
        />
        {tab === "product" && (
          <select
            aria-label="Filter products"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="">All categories</option>
            {depts.map((d) => (
              <option value={d.id} key={d.id}>
                {d.title}
              </option>
            ))}
          </select>
        )}
        {["product", "category", "note"].includes(tab) && (
          <button
            className="btn primary"
            disabled={busy}
            onClick={() =>
              open(
                blank(
                  tab,
                  tab + "-" + Date.now(),
                  "",
                  "",
                  tab === "product" ? filter || depts[0]?.id || "" : "",
                ),
              )
            }
          >
            <Plus />
            Add {tab}
          </button>
        )}
      </div>
      {!draft && warning && <p role="status">{warning}</p>}
      {!list.length && (
        <div className="atEmpty">
          No matching {sections[tab].toLowerCase()} yet.
        </div>
      )}
      {list.map((v) => (
        <div className="gRow" key={v.id}>
          {v.image ? (
            <img alt="" src={v.image} />
          ) : v.kind === "look" ? (
            <Statue o={looks[+v.id.slice(5)].outfit} />
          ) : null}
          <div>
            <strong>{v.title}</strong>
            <small>
              {v.hidden
                ? "Hidden"
                : tab === "product"
                  ? depts.find((d) => d.id === v.group)?.title
                  : v.group}
            </small>
          </div>
          <button className="btn" disabled={busy} onClick={() => open(v)}>
            <Pencil />
            Edit
          </button>
          {v.hidden ? (
            <button className="btn" onClick={() => commit(v, "reset")}>
              Restore
            </button>
          ) : (
            tab !== "message" && (
              <button
                className="icon"
                disabled={busy}
                aria-label={"Delete " + v.title}
                onClick={() => commit(v, "delete")}
              >
                <Trash2 />
              </button>
            )
          )}
        </div>
      ))}
      <dialog
        ref={dlg}
        className="gDialog"
        onCancel={(e) => {
          if (busy || loading) e.preventDefault();
        }}
        onClose={() => edit(null)}
      >
        {draft && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              commit({ ...draft, hidden: false });
            }}
          >
            <div className="line">
              <h2>
                {rows.some((x) => x.id === draft.id) ? "Edit" : "Add"} {tab}
              </h2>
              <button
                className="icon"
                type="button"
                aria-label="Close"
                disabled={busy || loading}
                onClick={() => dlg.current?.close()}
              >
                <X />
              </button>
            </div>
            {tab !== "message" && (
              <label>
                Title
                <input
                  required
                  maxLength={200}
                  value={draft.title}
                  onChange={(e) => patch({ title: e.target.value })}
                />
              </label>
            )}
            {tab === "product" && (
              <label>
                Category
                <select
                  required
                  value={draft.group}
                  onChange={(e) => patch({ group: e.target.value })}
                >
                  <option value="">Select a category</option>
                  {depts.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.title}
                    </option>
                  ))}
                </select>
              </label>
            )}
            {tab === "note" && (
              <label>
                Subject
                <input
                  required
                  maxLength={90}
                  list="subjects4"
                  value={draft.group}
                  onChange={(e) => patch({ group: e.target.value })}
                />
                <datalist id="subjects4">
                  {[
                    ...new Set(
                      rows.filter((v) => v.kind === "note").map((v) => v.group),
                    ),
                  ].map((n) => (
                    <option key={n}>{n}</option>
                  ))}
                </datalist>
              </label>
            )}
            <label>
              {tab === "message"
                ? "Daily message override · Clear for rotation"
                : tab === "note"
                  ? "Theory and answer"
                  : tab === "product"
                    ? "Description · Put the price on the first line, e.g. ₹999"
                    : "Description"}
              <textarea
                maxLength={tab === "message" ? 165 : 12000}
                required={tab === "note" || tab === "product"}
                rows={5}
                value={draft.body}
                onChange={(e) => patch({ body: e.target.value })}
              />
            </label>
            {tab === "product" && (
              <label>
                Product URL (optional)
                <input
                  type="url"
                  placeholder="https://"
                  maxLength={1500}
                  value={draft.url}
                  onChange={(e) => patch({ url: e.target.value })}
                />
              </label>
            )}
            {tab !== "message" && (
              <>
                <label>
                  Image
                  <input
                    type="file"
                    disabled={loading || busy}
                    accept="image/png,image/webp,image/jpeg"
                    onChange={(e) => {
                      if (e.target.files?.[0]) photo(e.target.files[0]);
                    }}
                  />
                </label>
                {draft.image && (
                  <div className="line">
                    <img src={draft.image} alt="Preview" />
                    <button
                      className="back"
                      type="button"
                      onClick={() => patch({ image: "" })}
                    >
                      Clear image
                    </button>
                  </div>
                )}
              </>
            )}
            {warning && <p role="alert">{warning}</p>}
            <div className="line">
              {known(draft.id) && (
                <button
                  type="button"
                  className="back"
                  disabled={busy || loading}
                  onClick={() => {
                    if (confirm("Restore original content?"))
                      commit(draft, "reset");
                  }}
                >
                  Reset to original
                </button>
              )}
              <button disabled={busy || loading} className="btn primary">
                {loading ? "Processing…" : busy ? "Saving…" : "Save changes"}
              </button>
            </div>
          </form>
        )}
      </dialog>
    </section>
  );
}
const costs = (r: Row) =>
  Number(r.body.match(/^₹([\d,]+)/)?.[1].replaceAll(",", "")) || 0;
function ProductPicture({ row }: { row: Row }) {
  const [failed, setFailed] = useState(false);
  const official =
    photos[row.id] &&
    collection.some((r) => r.id === row.id && r.image === row.image)
      ? photos[row.id]
      : "";
  return (
    <>
      <img
        loading="lazy"
        style={{ background: "white", padding: 15 }}
        src={official && !failed ? official : row.image}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        alt={row.title}
      />
      {official && failed && (
        <small className="sample5">
          Style example · See exact pair in store
        </small>
      )}
    </>
  );
}
const care = [
  [
    "Morning",
    "Wash with lukewarm water and a gentle cleanser. Pat dry and apply moisturiser while your face is slightly damp. Before going outside, finish with broad-spectrum, water-resistant SPF 30 or higher. Cover your ears and neck too. Reapply every two hours outdoors and after swimming or sweating.",
  ],
  [
    "Evening",
    "Remove the day’s sweat and sunscreen with a mild cleanser. Use your fingertips, rinse and pat dry. Apply moisturiser. Skip abrasive scrubs. Wash after a sweaty workout too.",
  ],
  [
    "Shaving",
    "Soften stubble with warm water or shave after a shower. Apply shaving cream or gel, then use light strokes in the direction the hair grows. Rinse the blade between strokes. Avoid shaving over spots and let the razor dry after use.",
  ],
  [
    "Skin type",
    "If you get shiny quickly or tend to break out, look for oil-free or non-comedogenic products. For dry skin, try a richer cream on damp skin. For sensitive skin, choose a mild fragrance-free formula. Ask a dermatologist about persistent irritation or painful breakouts.",
  ],
];
function Routine() {
  const [index, set] = useState(0);
  return (
    <div className="care5">
      <small>FACE CARE BASICS</small>
      <h2>Build a simple routine</h2>
      <div className="chips5">
        {care.map(([name], i) => (
          <button key={name} aria-pressed={index === i} onClick={() => set(i)}>
            {name}
          </button>
        ))}
      </div>
      <p aria-live="polite">{care[index][1]}</p>
      <small>
        American Academy of Dermatology ·{" "}
        <a
          target="_blank"
          rel="noreferrer"
          href="https://www.aad.org/public/everyday-care/skin-care-basics/care/skin-care-for-men"
        >
          Skin care
        </a>{" "}
        ·{" "}
        <a
          target="_blank"
          rel="noreferrer"
          href="https://www.aad.org/public/everyday-care/skin-care-basics/hair/how-to-shave"
        >
          Shaving
        </a>
      </small>
    </div>
  );
}

export function Picks({
  p,
  go,
  saved = false,
}: {
  p: Prefs;
  go: Go;
  saved?: boolean;
}) {
  const { rows, admin } = useLibrary();
  const [active, select] = useState("");
  const departments = rows.filter((x) => x.kind === "category" && !x.hidden);
  const items = rows.filter(
    (x) =>
      x.kind === "product" &&
      !x.hidden &&
      departments.some((d) => d.id === x.group),
  );
  const department = departments.find((x) => x.id === active);
  const key = (v: Row) => Number(v.id.slice(8));
  const [word, search] = useState("");
  const [type, choose] = useState("");
  const [order, sort] = useState("");
  const [limit, cap] = useState("");
  function open(id: string) {
    select(id);
    search("");
    choose("");
    sort("");
    cap("");
    document.querySelector(".gPage")?.scrollIntoView({ block: "start" });
  }
  const all = items.filter((x) =>
    saved ? p.picks.includes(key(x)) : x.group === active,
  );
  const types = Array.from(new Set(all.map((r) => tags[r.id] || "Other")));
  const list = all.filter(
    (r) =>
      (!type || (tags[r.id] || "Other") === type) &&
      (!limit || (costs(r) > 0 && costs(r) < Number(limit))) &&
      [r.title, r.body, tags[r.id], r.url.includes("casio.com") ? "Casio" : ""]
        .join(" ")
        .toLowerCase()
        .includes(word.trim().toLowerCase()),
  );
  if (order) list.sort((a, b) => Number(order) * (costs(a) - costs(b)));
  const pictures = [0, 3, 6, 1];
  return (
    <section className="gPage">
      {!saved && !department ? (
        <>
          <h1>Men’s picks</h1>
          <p>Find a pair, choose a scent or build your daily routine.</p>
          <div className="gDepartments">
            {departments.map((d) => {
              const pos = pictures[Number(d.id.slice(5))] ?? 5;
              const n = items.filter((x) => x.group === d.id).length;
              return (
                <button key={d.id} onClick={() => open(d.id)}>
                  <div
                    className={
                      "atObject" +
                      (d.id === "dept-4" && !d.image ? " skin5" : "")
                    }
                    style={{
                      backgroundPosition:
                        (pos % 3) * 50 + "% " + Math.floor(pos / 3) * 50 + "%",
                    }}
                  >
                    {d.image ? (
                      <img alt="" src={d.image} />
                    ) : d.id === "dept-4" ? (
                      <div className="shelf5">
                        {items
                          .filter((r) => r.group === d.id)
                          .slice(0, 3)
                          .map((r) => (
                            <img alt="" key={r.id} src={r.image} />
                          ))}
                      </div>
                    ) : null}
                  </div>
                  <span className="atCaption">
                    <span>
                      <strong>{d.title}</strong>
                      <small>
                        {d.body ||
                          (n
                            ? n + (n === 1 ? " item" : " items")
                            : "Coming soon")}
                      </small>
                    </span>
                    <ChevronRight />
                  </span>
                </button>
              );
            })}
          </div>
        </>
      ) : (
        <>
          {!saved && (
            <>
              <button className="back" onClick={() => open("")}>
                <ArrowLeft />
                Men’s picks
              </button>
              <h1>{department?.title}</h1>
              {active === "dept-4" && (
                <>
                  <Routine />
                  <h2>Products by step</h2>
                  <p>Choose what fits your skin. Prices vary by pack size.</p>
                </>
              )}
              {active === "dept-3" && (
                <p>
                  Try a small bottle before committing. Compare the volume as
                  well as the price.
                </p>
              )}
              {active === "dept-2" && (
                <p>
                  Match leather to your shoes for formal outfits. Check the
                  store’s size chart against a belt you already wear.
                </p>
              )}
            </>
          )}
          {all.length > 0 && (
            <>
              <div className="filters5">
                <input
                  type="search"
                  value={word}
                  onChange={(e) => search(e.target.value)}
                  placeholder="Search this collection"
                  aria-label="Search products"
                />
                <select
                  aria-label="Budget"
                  value={limit}
                  onChange={(e) => cap(e.target.value)}
                >
                  <option value="">All budgets</option>
                  {[500, 1000, 1500, 2500, 5000, 10000].map((x) => (
                    <option key={x} value={x}>
                      Under ₹{x.toLocaleString("en-IN")}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="Sort by price"
                  value={order}
                  onChange={(e) => sort(e.target.value)}
                >
                  <option value="">Featured</option>
                  <option value="1">Price ↑</option>
                  <option value="-1">Price ↓</option>
                </select>
              </div>
              {types.length > 1 && (
                <div className="chips5">
                  {["", ...types].map((t) => (
                    <button
                      key={t}
                      aria-pressed={type === t}
                      onClick={() => choose(t)}
                    >
                      {t || "All"}
                    </button>
                  ))}
                </div>
              )}
              <div className="status5">
                <strong>
                  {list.length} of {all.length}
                </strong>
                {(word || limit || type || order) && (
                  <button className="back" onClick={() => open(active)}>
                    Clear filters
                  </button>
                )}
              </div>
            </>
          )}
          {all.length > 0 && !list.length && (
            <p>No matches. Try another budget or clear the filters.</p>
          )}
          {!all.length && (
            <div className="atEmpty">
              {saved
                ? "No saved products here yet."
                : "This collection is waiting for its first item."}
            </div>
          )}
          {list.some((x) => x.body.startsWith("₹")) && (
            <small>
              India · Listed prices and availability can change. Confirm on the
              brand’s site.
            </small>
          )}
          <div className="atPicks">
            {list.map((v) => {
              const selected = p.picks.includes(key(v));
              const price = v.body.match(
                /^₹[0-9,]+(?: · Sold out)?(?=\n|$)/,
              )?.[0];
              const sold = price?.includes("Sold out");
              return (
                <article key={v.id}>
                  <div className="gProduct">
                    <ProductPicture row={v} />
                    <button
                      className="atHeart"
                      aria-label={"Save " + v.title}
                      aria-pressed={selected}
                      onClick={() =>
                        p.save({
                          picks: selected
                            ? p.picks.filter((a) => a !== key(v))
                            : [...p.picks, key(v)],
                        })
                      }
                    >
                      <Bookmark
                        size={18}
                        fill={selected ? "currentColor" : "none"}
                      />
                    </button>
                  </div>
                  <div>
                    {tags[v.id] && (
                      <small className="type5">{tags[v.id]}</small>
                    )}
                    <h3>{v.title}</h3>
                    <p>{price ? v.body.slice(price.length).trim() : v.body}</p>
                  </div>
                  <div>
                    {price && <strong style={{ fontSize: 16 }}>{price}</strong>}
                    {v.url && (
                      <a
                        className="atBrand"
                        href={v.url}
                        rel="noopener noreferrer"
                        target="_blank"
                      >
                        {sold
                          ? "Check restock"
                          : price
                            ? "Shop now"
                            : "View product"}{" "}
                        <ArrowUpRight size={16} />
                      </a>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}
      {admin && !saved && (
        <button className="btn gManage" onClick={() => go("admin")}>
          Manage collections <ArrowUpRight />
        </button>
      )}
    </section>
  );
}
export function Interview({
  account,
  subject = "",
}: {
  account: string;
  subject?: string;
}) {
  const { rows } = useLibrary();
  const bank = rows.filter((v) => v.kind === "note" && !v.hidden);
  const [group, select] = useState(subject),
    [query, search] = useState(""),
    [only, toggle] = useState(false);
  const key = "ascend.interviews." + account;
  const [flags, star] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(key) || "[]");
    } catch {
      return [];
    }
  });
  const list = bank.filter(
    (x) =>
      (!only || flags.includes(x.id)) &&
      (!group || x.group === group) &&
      (x.title + " " + x.body)
        .toLowerCase()
        .includes(query.toLowerCase().trim()),
  );
  return (
    <section className="gPage">
      <div className="gHero">
        <small>INTERVIEW REVISION</small>
        <h1>{group || "Theory library"}</h1>
        <p>Explain the idea aloud first. Open a card to check your answer.</p>
      </div>
      <div className="gTools">
        <input
          placeholder="Search closures, indexes, scheduling…"
          aria-label="Search interview notes"
          value={query}
          onChange={(e) => search(e.target.value)}
        />
        <select
          aria-label="Subject"
          value={group}
          onChange={(e) => select(e.target.value)}
        >
          <option value="">All subjects</option>
          {[...new Set(bank.map((x) => x.group))].map((g) => (
            <option key={g}>{g}</option>
          ))}
        </select>
        <button
          className="btn"
          aria-pressed={only}
          onClick={() => toggle(!only)}
        >
          <Star fill={only ? "currentColor" : "none"} />
          Starred
        </button>
      </div>
      <p>
        {list.length} of {bank.length} notes
      </p>
      {list.map((v) => (
        <div key={v.id} className="gNote">
          <details>
            <summary>
              <small>{v.group}</small>
              <strong>{v.title}</strong>
              <ChevronRight />
            </summary>
            <p>{v.body}</p>
            {v.image && <img src={v.image} alt={v.title} />}
          </details>
          <button
            className="icon"
            aria-label={"Star " + v.title}
            aria-pressed={flags.includes(v.id)}
            onClick={() => {
              const a = flags.includes(v.id)
                ? flags.filter((id) => id !== v.id)
                : [...flags, v.id];
              star(a);
              try {
                localStorage.setItem(key, JSON.stringify(a));
              } catch {}
            }}
          >
            <Star fill={flags.includes(v.id) ? "currentColor" : "none"} />
          </button>
        </div>
      ))}
    </section>
  );
}
