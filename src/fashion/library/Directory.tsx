import { CategoryGrid } from "./CategoryGrid";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  ChevronRight,
  Search,
  X,
  ArrowUpRight,
} from "lucide-react";
import { useApp, go } from "../state";
import { photo } from "../model";
import {
  families,
  findTopics,
  topics,
  linked,
  pathFor,
  tag,
  type Topic,
  type Family,
} from "./topics";
import { Illustration } from "./Illustration";
import { Grid, Section, Missing } from "../catalog";

function Crumbs({ family, t }: { family?: Family; t?: Topic }) {
  const label = families.find((f) => f.key === family)?.name;
  return (
    <nav className="crumbs" aria-label="Breadcrumb">
      <a href="#home">Home</a>
      <ChevronRight />
      {family ? (
        <>
          <a href="#categories">Categories</a>
          <ChevronRight />
        </>
      ) : (
        <span aria-current="page">Categories</span>
      )}
      {t ? (
        <>
          <a href={"#categories/" + family}>{label}</a>
          <ChevronRight />
          <span aria-current="page">{t.title}</span>
        </>
      ) : (
        family && <span aria-current="page">{label}</span>
      )}
    </nav>
  );
}
function Visual({ t, large = false }: { t: Topic; large?: boolean }) {
  const { rows } = useApp();
  const look = rows.find((r) => r.kind === "look" && r.id === t.look);
  const img = look && (look.images[0] || photo(look.id));
  return (
    <div
      className={
        "exampleArt " +
        t.family +
        (!look?.images[0] && /^look[012]$/.test(t.look || "")
          ? " cropEdge"
          : "")
      }
    >
      {t.look ? (
        img ? (
          <img
            src={img}
            alt={look?.desc.split("\n")[0] || t.title}
            loading={large ? "eager" : "lazy"}
          />
        ) : (
          <span>{t.title}</span>
        )
      ) : (
        <Illustration t={t} />
      )}
    </div>
  );
}
function Cards({
  list,
  showFamily = false,
}: {
  list: Topic[];
  showFamily?: boolean;
}) {
  return (
    <div className="topicCards">
      {list.map((t) => (
        <a key={tag(t)} href={"#" + pathFor(t)}>
          <Visual t={t} />
          <div className="topicText">
            <small>
              {showFamily
                ? families.find((f) => f.key === t.family)?.name
                : t.group}
            </small>
            <h2>
              {t.title}
              <ArrowUpRight />
            </h2>
            <p>{t.cue}</p>
          </div>
        </a>
      ))}
    </div>
  );
}
function Focus({ t }: { t: Topic }) {
  const { rows, busy } = useApp();
  const family = families.find((f) => f.key === t.family)!;
  const references = rows.filter((r) => linked(r, t));
  const products = references.filter((r) => r.kind === "product" && !r.sold);
  const articles = references.filter((r) => r.kind === "care");
  const guide = rows.find((r) => r.kind === "guide" && r.id === t.guide);
  const outfits = rows.filter(
    (r) =>
      r.kind === "look" &&
      r.items.length &&
      r.items.every((id) =>
        rows.some((v) => v.kind === "product" && v.id === id && !v.sold),
      ) &&
      (t.guide
        ? r.sub === t.title || guide?.items.includes(r.id)
        : products.some((p) => [...r.items, ...r.extras].includes(p.id))),
  );
  const same = topics
    .filter((v) => v.family === t.family && v !== t)
    .sort((a, b) => Number(b.group === t.group) - Number(a.group === t.group))
    .slice(0, 3);
  const demoLook = rows.find((r) => r.kind === "look" && r.id === t.look);
  return (
    <>
      <Crumbs family={t.family} t={t} />
      <div className="topicFocus">
        <Visual t={t} large />
        <div>
          <span className="kicker">
            <i />
            {family.name} / {t.group}
          </span>
          <h1>{t.title}</h1>
          <p className="cue">{t.cue}</p>
          <div className="actionTip">
            <b>
              {t.look
                ? "How to wear it"
                : t.family === "grooming"
                  ? "Try this today"
                  : "A practical check"}
            </b>
            <p>{t.guide && guide ? guide.desc.split("\n")[0] : t.tip}</p>
          </div>
          {t.look && guide && (
            <a className="btn" href={"#guide/" + guide.id}>
              View style guide <ArrowRight />
            </a>
          )}
          {demoLook && (
            <small className="reference">
              Illustrative outfit. Individual pieces may differ.
            </small>
          )}
          {!t.look && (
            <a className="under" href={"#categories/" + t.family}>
              Browse all {family.name.toLowerCase()} <ArrowRight />
            </a>
          )}
        </div>
      </div>
      {articles.length > 0 && (
        <Section title="In practice" link="grooming" more="Grooming">
          <div className="reading">
            {articles.map((r, i) => (
              <details key={r.id} open={i === 0}>
                <summary>
                  {r.title}
                  <ChevronRight />
                </summary>
                <p>{r.desc}</p>
                {r.source && (
                  <a
                    className="under"
                    target="_blank"
                    rel="noopener noreferrer"
                    href={r.source}
                  >
                    Read source <ArrowUpRight />
                  </a>
                )}
              </details>
            ))}
          </div>
        </Section>
      )}
      {!!outfits.length && (
        <Section
          title={t.look ? "Outfits in this style" : "Outfits with examples"}
        >
          <Grid rows={outfits.slice(0, 4)} />
        </Section>
      )}
      {!!products.length && (
        <Section title="From the shop">
          <p>
            Approximate prices in India. Check the seller’s current price and
            stock.
          </p>
          <Grid rows={products.slice(0, 8)} />
          {products.length > 8 && (
            <a className="under allMatches" href={"#shop/topic/" + tag(t)}>
              See all {products.length} examples <ArrowRight />
            </a>
          )}
        </Section>
      )}
      {busy && !products.length && (
        <p role="status">Checking for matching examples…</p>
      )}
      <Section
        title="Learn next"
        link={"categories/" + t.family}
        more={family.name}
      >
        <Cards list={same} />
      </Section>
    </>
  );
}
export function Directory({
  familyKey,
  topicKey,
  filterText,
}: {
  familyKey: string;
  topicKey: string;
  filterText: string;
}) {
  const f = families.find((v) => v.key === familyKey);
  const item = topics.find((t) => t.family === familyKey && t.key === topicKey);
  const search = new URLSearchParams(filterText);
  const [q, setQ] = useState(search.get("q") || "");
  const [group, setGroup] = useState(search.get("group") || "");
  const list = topics.filter((t) => !f || t.family === f.key);
  const groups = Array.from(new Set(list.map((t) => t.group)));
  const matches = findTopics(
    q,
    list.filter((t) => !group || group === t.group),
  );
  useEffect(() => {
    document.title =
      (item?.title
        ? item.title + " · " + f?.name
        : f?.name || "Style library") + " | Ascend";
    if (!item && !topicKey) {
      const params = new URLSearchParams();
      if (q) params.set("q", q);
      if (group) params.set("group", group);
      const hash =
        "#categories" +
        (familyKey ? "/" + familyKey : "") +
        (params.size ? "?" + params.toString() : "");
      if (location.hash !== hash) history.replaceState(history.state, "", hash);
    }
  }, [q, group, f, item, topicKey, familyKey]);
  if ((familyKey && !f) || (topicKey && !item)) return <Missing />;
  if (item) return <Focus t={item} />;
  return (
    <>
      <Crumbs family={f?.key} />
      <div className="libraryHead">
        <div>
          <h1>
            {f ? (
              f.name
            ) : (
              <>
                The style <em>library</em>
              </>
            )}
          </h1>
          <p>
            {f
              ? f.note
              : "Find out what to look for, how to wear it and where to start."}
          </p>
        </div>
        <div className="libraryTools">
          {f && (
            <select
              aria-label="Browse category"
              value={f.key}
              onChange={(e) =>
                go("categories" + (e.target.value ? "/" + e.target.value : ""))
              }
            >
              <option value="">All categories</option>
              {families.map((v) => (
                <option key={v.key} value={v.key}>
                  {v.name}
                </option>
              ))}
            </select>
          )}
          <div className="librarySearch">
            <Search />
            <input
              type="search"
              aria-label="Search the library"
              maxLength={80}
              placeholder={
                f
                  ? "Search " + f.name.toLowerCase()
                  : "Search Oxford, linen, watches…"
              }
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
            {q && (
              <button aria-label="Clear search" onClick={() => setQ("")}>
                <X />
              </button>
            )}
          </div>
        </div>
      </div>
      {f && (
        <div
          className="chips libraryFilters"
          role="group"
          aria-label="Filter topics"
        >
          {["", ...groups].map((g) => (
            <button
              key={g}
              aria-pressed={g === group}
              onClick={() => setGroup(g)}
            >
              {g || "All"}
            </button>
          ))}
        </div>
      )}
      <div className="libraryCaption">
        <small role="status">
          {!f && !q.trim()
            ? families.length + " categories · " + topics.length + " topics"
            : matches.length +
              " " +
              (matches.length === 1 ? "topic" : "topics")}
        </small>
        {q || group ? (
          <button
            className="under"
            onClick={() => {
              setQ("");
              setGroup("");
            }}
          >
            Reset filters
          </button>
        ) : (
          <small>
            {!f || f.key === "styles"
              ? "Illustrative photos"
              : "Select a topic"}
          </small>
        )}
      </div>
      {!q.trim() && !f ? (
        <CategoryGrid />
      ) : matches.length ? (
        <Cards list={matches} showFamily={!f} />
      ) : (
        <div className="empty">
          <h2>No topics found</h2>
          <p>Try another word or clear your filters.</p>
          <button
            className="btn"
            onClick={() => {
              setQ("");
              setGroup("");
            }}
          >
            Show all topics
          </button>
          {f && q.trim() && (
            <a
              className="under allMatches"
              href={"#categories?q=" + encodeURIComponent(q)}
            >
              Search every category <ArrowRight />
            </a>
          )}
        </div>
      )}
      {!f && !q.trim() && (
        <div className="starter">
          <div>
            <h2>New to menswear?</h2>
            <p>
              Start with a shirt you own. Check the collar and the shoulder
              seam, then see which type matches.
            </p>
          </div>
          <a href="#categories/shirts" className="btn">
            Start with shirts <ArrowRight />
          </a>
        </div>
      )}
    </>
  );
}
