import {
  completeProduct,
  families,
  topics,
  tag,
  tagsFor,
} from "./library/topics";
import { useState } from "react";
import {
  ArrowRight,
  Check,
  Upload,
  X,
  Plus,
  Trash2,
  ArrowLeft,
} from "lucide-react";
import {
  demo,
  blank,
  Row,
  kinds,
  Kind,
  slots,
  colors,
  occasions,
  forecasts,
  base,
  findRows,
  money,
  photo,
} from "./model";
import { api, go, imageFile, Pic, useApp } from "./state";
import { Chips, unique, Section } from "./catalog";
const fields: Record<string, string> = {
  name: "First name",
  age: "Age",
  height: "Height (cm)",
  build: "Proportions",
  tone: "Skin tone",
  face: "Face shape",
  size: "Shirt, waist & shoe sizes",
  styles: "Preferred styles",
  budget: "Monthly clothing budget (₹)",
  colors: "Favourite colours",
  job: "Profession",
  lifestyle: "Lifestyle & occasions",
};
const opts: Record<string, string[]> = {
  build: [
    "Broad shoulders",
    "Long torso",
    "Long legs",
    "Fuller waist",
    "Lean",
    "Balanced",
  ],
  tone: ["Light", "Medium", "Deep", "Rich", "Olive"],
  face: ["Round", "Square", "Oval", "Long", "Heart", "Diamond"],
};
export function Profile() {
  const { auth, personal, change, pending, busy, show, saveError } = useApp();
  const [prefs, set] = useState(personal.prefs);
  const [create, join] = useState(false),
    [err, error] = useState(""),
    [sending, send] = useState(false);
  async function login(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const v = Object.fromEntries(new FormData(e.currentTarget));
    send(true);
    error("");
    try {
      await api(
        create ? "auth/signup" : "auth/signin",
        { ...v, remember: v.remember === "on" },
        "",
        "POST",
      );
      location.reload();
    } catch (ex) {
      error(String(ex));
      send(false);
    }
  }
  return (
    <>
      <div className="intro">
        <small className="kicker">Your account</small>
        <h1>Style profile</h1>
        <p>
          Everything here is optional. Styles, colours, weather, work and budget
          help sort recommendations. Size notes are for your reference.
        </p>
      </div>
      {!demo && !auth.user ? (
        <form onSubmit={login} className="well form">
          <div className="wide">
            <h2>{create ? "Create account" : "Sign in to sync"}</h2>
            <p>
              Use your existing Ascend account. Guest data stays separate on
              this device.
            </p>
          </div>
          {create && (
            <label>
              Name
              <input name="name" autoComplete="name" required maxLength={100} />
            </label>
          )}
          <label>
            Email
            <input type="email" name="email" required autoComplete="email" />
          </label>
          <label>
            Password · 15+ characters
            <input
              type="password"
              minLength={15}
              maxLength={256}
              name="password"
              autoComplete={create ? "new-password" : "current-password"}
              required
            />
          </label>
          <label className="check">
            <input type="checkbox" name="remember" /> Keep me signed in
          </label>
          <button className="btn" disabled={sending || busy}>
            {sending ? "Connecting…" : create ? "Create account" : "Sign in"}
          </button>
          <button
            className="under"
            type="button"
            onClick={() => {
              join(!create);
              error("");
            }}
          >
            {create
              ? "Already registered? Sign in"
              : "New here? Create account"}
          </button>
          {err && <p role="alert">{err}</p>}
        </form>
      ) : (
        <div className="well">
          <h3>{demo ? "Local preview" : auth.user?.email}</h3>
          {auth.user && (
            <>
              <p>Account ID · {auth.user.id}</p>
              <button
                className="under"
                disabled={pending || saveError}
                onClick={async () => {
                  try {
                    await api("auth/signout", {}, "", "POST");
                    location.reload();
                  } catch {
                    show("Sign out failed. Retry.");
                  }
                }}
              >
                Sign out
              </button>
            </>
          )}
          {auth.admin && (
            <a className="btn" href="#admin">
              Content admin <ArrowRight />
            </a>
          )}
        </div>
      )}
      <Section title="Your preferences">
        <form
          className="form"
          onSubmit={(e) => {
            e.preventDefault();
            if (change({ prefs })) show("Style preferences updated");
          }}
        >
          {Object.entries(fields).map(([k, label]) => (
            <label key={k}>
              {label}
              {opts[k] ? (
                <select
                  value={prefs[k] || ""}
                  onChange={(e) => set({ ...prefs, [k]: e.target.value })}
                >
                  <option value="">Prefer not to say</option>
                  {opts[k].map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              ) : (
                <input
                  type={
                    ["age", "budget", "height"].includes(k) ? "number" : "text"
                  }
                  min="1"
                  maxLength={120}
                  value={prefs[k] || ""}
                  placeholder={
                    (
                      {
                        styles: "Minimalist, Old Money",
                        colors: "Navy, olive",
                        lifestyle: "College, travel, weekends",
                        size: "M, 32, UK 9",
                      } as any
                    )[k]
                  }
                  onChange={(e) => set({ ...prefs, [k]: e.target.value })}
                />
              )}
            </label>
          ))}
          <button className="btn" disabled={pending || busy}>
            Save preferences
          </button>
        </form>
      </Section>
    </>
  );
}
const sections: Record<Kind, string> = {
  product: "Products",
  look: "Outfits",
  guide: "Style guides",
  care: "Grooming",
  banner: "Banners",
  category: "Categories",
};
function Editor({ start, close }: { start: Row; close: () => void }) {
  const { catalog, publish } = useApp();
  const [v, set] = useState(start),
    [err, error] = useState(""),
    [saving, wait] = useState(false),
    [q, search] = useState("");
  const patch = (p: Partial<Row>) => set((last) => ({ ...last, ...p }));
  function field(
    k: keyof Row,
    title: string,
    options?: string[],
    required = false,
  ) {
    const change = (value: string) =>
      patch({ [k]: k === "price" ? Number(value) : value });
    return (
      <label key={k}>
        {title}
        {options ? (
          <select
            required={required}
            value={String(v[k])}
            onChange={(e) => change(e.target.value)}
          >
            <option value="">Choose</option>
            {unique([...options, String(v[k])]).map((val) => (
              <option key={val}>{val}</option>
            ))}
          </select>
        ) : (
          <input
            type={
              k === "price"
                ? "number"
                : ["affiliate", "source", "url"].includes(k)
                  ? "url"
                  : "text"
            }
            min="1"
            maxLength={["affiliate", "source", "url"].includes(k) ? 1500 : 160}
            value={v[k] as string}
            required={required}
            onChange={(e) => change(e.target.value)}
          />
        )}
      </label>
    );
  }
  function check(k: "feature" | "sponsored" | "sold", label: string) {
    return (
      <label className="check">
        <input
          type="checkbox"
          checked={v[k]}
          onChange={(e) => patch({ [k]: e.target.checked })}
        />
        {label}
      </label>
    );
  }
  const product = v.kind === "product",
    look = v.kind === "look",
    ban = v.kind === "banner",
    cat = v.kind === "category";
  const cats = unique([
    ...catalog
      .filter((c) => c.kind === "category" && !c.cat && !c.hidden)
      .map((c) => c.title),
    ...catalog.filter((c) => c.kind === "product").map((c) => c.cat),
  ]);
  const targets = catalog.filter(
    (r) =>
      r.kind === (look || v.kind === "care" ? "product" : "look") && !r.hidden,
  );
  function toggle(k: "items" | "extras", id: string) {
    const other = k === "items" ? "extras" : "items";
    patch({
      [k]: v[k].includes(id) ? v[k].filter((x) => x !== id) : [...v[k], id],
      [other]: v[other].filter((x) => x !== id),
    });
  }
  async function save(e: React.FormEvent) {
    e.preventDefault();
    error("");
    if ((look || product) && !photo(v.id) && !v.images.length)
      return error("Add a photo before publishing.");
    if (
      (look || ban || v.kind === "guide") &&
      !findRows(v.items, targets).length
    )
      return error("Select the pieces or the linked look.");
    if (
      [v.url, v.affiliate, v.source].some((u) => u && !/^https:\/\//i.test(u))
    )
      return error("Use an HTTPS link.");
    if (look) {
      const s = findRows(v.items, targets).map((p) => p.slot);
      if (
        !s.includes("Shoes") ||
        !(s.includes("Set") || (s.includes("Top") && s.includes("Bottom")))
      )
        return error("Include shoes plus a set or both a top and a bottom.");
    }
    if (
      cat &&
      catalog.some(
        (x) =>
          x.id !== v.id &&
          x.kind === "category" &&
          x.cat === v.cat &&
          x.title.toLowerCase() === v.title.toLowerCase(),
      )
    )
      return error("That category already exists.");
    wait(true);
    try {
      await publish({
        ...v,
        sub: cat && v.cat ? v.title : v.sub,
        hidden: false,
      });
      close();
    } catch (ex) {
      error(String(ex));
    } finally {
      wait(false);
    }
  }
  return (
    <form onSubmit={save} className="form well">
      <div className="line wide">
        <h2>{sections[v.kind]}</h2>
        <button type="button" aria-label="Cancel" onClick={close}>
          <X />
        </button>
      </div>
      {field(
        "title",
        product ? "Model / product name" : "Title",
        undefined,
        true,
      )}
      {product && (
        <>
          {field("brand", "Brand", undefined, true)}
          {field("price", "Price in rupees", undefined, true)}
          {field("cat", "Category", cats, true)}
          {field("slot", "Wearable type", slots, true)}
          <label>
            Subcategory
            <input
              required
              list="subs"
              maxLength={90}
              value={v.sub}
              onChange={(e) => patch({ sub: e.target.value })}
            />
            <datalist id="subs">
              {unique(
                catalog.filter((r) => r.cat === v.cat).map((r) => r.sub),
              ).map((x) => (
                <option key={x}>{x}</option>
              ))}
            </datalist>
          </label>
          {field("color", "Colour", Object.keys(colors))}
          {field("url", "Store URL", undefined, true)}
          {field("affiliate", "Affiliate URL")}
          {check("sold", "Unavailable")}
          <details className="wide mapTopics">
            <summary>
              Link learning topics ({tagsFor(v).length}) <Plus />
            </summary>
            <p>
              Select every topic this piece illustrates. A shirt can be both
              casual and linen.
            </p>
            {families
              .filter((f) => f.key !== "styles")
              .map((f) => (
                <fieldset key={f.key}>
                  <legend>{f.name}</legend>
                  {topics
                    .filter((t) => t.family === f.key)
                    .map((t) => {
                      const key = tag(t),
                        chosen = tagsFor(v);
                      return (
                        <label className="check" key={key}>
                          <input
                            type="checkbox"
                            checked={chosen.includes(key)}
                            onChange={(e) =>
                              patch({
                                topics: e.target.checked
                                  ? [...chosen, key]
                                  : chosen.filter((id) => id !== key),
                              })
                            }
                          />
                          {t.title}
                        </label>
                      );
                    })}
                </fieldset>
              ))}
          </details>
        </>
      )}
      {cat &&
        field(
          "cat",
          "Parent category (empty for a main category)",
          cats.filter((x) => x !== v.title),
        )}
      {look && (
        <>
          {field("sub", "Aesthetic", undefined, true)}
          {field("occasion", "Occasion", occasions, true)}
          {field("season", "Weather", forecasts, true)}
        </>
      )}
      {v.kind === "care" && field("sub", "Article topic", undefined, true)}
      {["guide", "care"].includes(v.kind) && field("source", "Reference URL")}
      {!cat && (
        <>
          <label className="wide">
            {product ? "Description & styling advice" : "Copy"}
            <textarea
              rows={5}
              required
              maxLength={10000}
              value={v.desc}
              onChange={(e) => patch({ desc: e.target.value })}
            />
          </label>
          {(look || ban || product) && check("feature", "Feature on home")}
          {(product || look || ban) && check("sponsored", "Label sponsored")}
          <div className="wide">
            <label>
              Images · up to five
              <input
                type="file"
                accept="image/webp,image/jpeg,image/png"
                multiple
                disabled={saving}
                onChange={async (e) => {
                  const files = Array.from(e.target.files || []);
                  e.target.value = "";
                  if (files.length + v.images.length > 5)
                    return error("Maximum five photos.");
                  wait(true);
                  error("");
                  try {
                    patch({
                      images: [
                        ...v.images,
                        ...(await Promise.all(
                          files.map((f) => imageFile(f, ban ? 1600 : 980)),
                        )),
                      ],
                    });
                  } catch (ex) {
                    error(String(ex));
                  } finally {
                    wait(false);
                  }
                }}
              />
            </label>
            <div className="thumbs">
              {v.images.map((s, i) => (
                <button
                  type="button"
                  key={i}
                  aria-label="Remove image"
                  onClick={() =>
                    patch({ images: v.images.filter((_, n) => n !== i) })
                  }
                >
                  <img src={s} />
                  <X />
                </button>
              ))}
              {!v.images.length && photo(v.id) && <img src={photo(v.id)} />}
            </div>
          </div>
        </>
      )}
      {!cat && !product && (
        <div className="wide">
          <h3>
            {look
              ? "Core pieces and extras"
              : v.kind === "care"
                ? "Related products"
                : "Linked outfit"}
          </h3>
          <input
            type="search"
            placeholder="Find by title or brand"
            value={q}
            onChange={(e) => search(e.target.value)}
          />
          <div className="options">
            {targets
              .filter((x) =>
                (x.title + x.brand).toLowerCase().includes(q.toLowerCase()),
              )
              .map((x) => (
                <div className="line" key={x.id}>
                  <span>
                    {x.brand} {x.title}
                  </span>
                  <button
                    type="button"
                    className="under"
                    onClick={() =>
                      look || v.kind === "care"
                        ? toggle("items", x.id)
                        : patch({ items: [x.id] })
                    }
                  >
                    {v.items.includes(x.id) ? "✓ Selected" : "Select"}
                  </button>
                  {look && (
                    <button
                      type="button"
                      className="under"
                      onClick={() => toggle("extras", x.id)}
                    >
                      {v.extras.includes(x.id) ? "✓ Extra" : "Extra"}
                    </button>
                  )}
                </div>
              ))}
          </div>
        </div>
      )}
      {err && (
        <p className="wide" role="alert">
          {err}
        </p>
      )}
      <button className="btn" disabled={saving}>
        {saving ? "Working…" : "Publish changes"}
      </button>
      <button type="button" className="under" onClick={close}>
        Cancel
      </button>
    </form>
  );
}
export function Admin() {
  const { auth, catalog, events, publish, busy, show, refreshStats } = useApp();
  const [kind, tab] = useState<Kind>("product"),
    [draft, edit] = useState<Row | null>(null),
    [q, search] = useState(""),
    [category, set] = useState("");
  if (busy) return <p>Checking your account…</p>;
  if (!auth.admin)
    return (
      <p>
        Owner access required. <a href="#profile">Open profile</a>
      </p>
    );
  const items = catalog.filter(
    (x) =>
      x.kind === kind &&
      (x.title + x.cat + x.sub + x.brand)
        .toLowerCase()
        .includes(q.toLowerCase()) &&
      (!category || x.cat === category),
  );
  const sum = (metric: string) =>
    events
      .filter((x) => x.metric === metric)
      .reduce((a, x) => a + Number(x.total), 0);
  const top = events
    .filter((x) => x.metric === "click" || x.metric === "outfit")
    .sort((a, b) => b.total - a.total)
    .slice(0, 10);
  return (
    <>
      <div className="intro">
        <h1>Content admin</h1>
        <p>
          {demo
            ? "Preview mode. Edits and counts stay in this browser."
            : "Publishing updates the shared catalogue. Visitors see changes on reload."}
        </p>
      </div>
      <details className="well">
        <summary>
          Analytics · {demo ? "Preview" : "Last 30 days"}
          <Plus />
        </summary>
        <p>
          Page views {sum("view")} · Look opens {sum("outfit")} · Shop clicks{" "}
          {sum("click")}
        </p>
        {top.map((e) => (
          <div className="line" key={e.metric + e.target}>
            <span>
              {catalog.find((x) => x.id === e.target)?.title || e.target}
            </span>
            <b>
              {e.total} {e.metric === "click" ? "clicks" : "opens"}
            </b>
          </div>
        ))}
        <p>
          Aggregate events include repeat visits. These are not sales figures.
        </p>
        <button
          className="under"
          onClick={() =>
            refreshStats().catch(() => show("Could not refresh counts"))
          }
        >
          Refresh counts
        </button>
      </details>
      <Chips
        options={Object.values(sections)}
        current={sections[kind]}
        set={(s) => {
          tab(kinds.find((k) => sections[k] === s)!);
          edit(null);
          search("");
          set("");
        }}
        all=""
      />
      {draft ? (
        <Editor key={draft.id} start={draft} close={() => edit(null)} />
      ) : (
        <>
          <div className="filters">
            <input
              type="search"
              placeholder="Search content"
              value={q}
              onChange={(e) => search(e.target.value)}
            />
            {kind === "product" && (
              <select
                aria-label="Category"
                value={category}
                onChange={(e) => set(e.target.value)}
              >
                <option value="">All categories</option>
                {unique(
                  catalog.filter((x) => x.kind === "product").map((x) => x.cat),
                ).map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            )}
            <button
              className="btn"
              onClick={() => edit({ ...blank(kind), cat: category })}
            >
              Add new <Plus />
            </button>
          </div>
          {items.map((x) => (
            <div className="piece" key={x.id}>
              {(photo(x.id) || x.images.length > 0) && (
                <span className="mini">
                  <Pic r={x} />
                </span>
              )}
              <div>
                <b>{x.title}</b>
                <small>
                  {x.hidden
                    ? "Hidden"
                    : !completeProduct(x)
                      ? "Needs details · off site"
                      : x.price
                        ? x.brand + " · " + money(x.price)
                        : x.sub}
                </small>
              </div>
              <button className="under" onClick={() => edit(x)}>
                Edit
              </button>
              <button
                aria-label={x.hidden ? "Restore" : "Remove"}
                onClick={async () => {
                  if (
                    !x.hidden &&
                    !confirm(
                      "Remove " +
                        x.title +
                        " from the site? You can restore it here.",
                    )
                  )
                    return;
                  try {
                    await publish({ ...x, hidden: !x.hidden });
                  } catch (e) {
                    show(String(e));
                  }
                }}
              >
                {x.hidden ? "Restore" : <Trash2 />}
              </button>
            </div>
          ))}
        </>
      )}
    </>
  );
}
