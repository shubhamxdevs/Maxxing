import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Heart,
  Menu,
  UserRound,
  Search,
  X,
  ArrowRight,
  ShieldCheck,
  ChevronRight,
} from "lucide-react";
import { useApp, Provider, go } from "./state";
import { Home, Explore, Detail, Grooming, Guides, Missing } from "./catalog";
import { Studio, Wardrobe, Saved } from "./Studio";
import { Admin, Profile } from "./Manage";
import { demo } from "./model";
import "./style.css";
import "./library/library.css";
import { Directory } from "./library/Directory";
import { findTopics, pathFor } from "./library/topics";

const nav = [
  ["home", "Home"],
  ["categories", "Categories"],
  ["explore", "Explore"],
  ["studio", "Outfit Studio"],
  ["wardrobe", "My Wardrobe"],
  ["shop", "Shop"],
  ["grooming", "Grooming"],
];
function Brand() {
  return (
    <a className="brand" href="#home">
      <svg viewBox="0 0 42 38" aria-hidden="true">
        <path
          fill="currentColor"
          d="M0 35L19 2L25 12L12 35ZM17 35L28 17L39 35Z"
        />
      </svg>
      ASCEND
    </a>
  );
}
function App() {
  const {
    route,
    visit,
    auth,
    busy,
    pending,
    notice,
    message,
    personal,
    rows,
    retry,
    saveError,
  } = useApp();
  const [drawer, open] = useState(""),
    [q, search] = useState("");
  const [path, filterText = ""] = route.startsWith("categories")
    ? route.split("?")
    : [route];
  const suggestions = q.trim() ? findTopics(q).slice(0, 4) : [];
  const [page, id = "", arg = ""] = path.split("/").map((s) => {
    try {
      return decodeURIComponent(s);
    } catch {
      return "";
    }
  });
  useEffect(() => {
    open("");
    search("");
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") open("");
    };
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [visit]);
  const active =
    page === "look" || page === "guide"
      ? "explore"
      : page === "product"
        ? "shop"
        : page;
  const links = nav.map(([k, t]) => (
    <a
      href={"#" + k}
      key={k}
      aria-current={active === k ? "page" : undefined}
      onClick={() => open("")}
    >
      {t}
    </a>
  ));
  return (
    <>
      <header>
        <div className="wrap mast">
          <button
            className="hamb"
            aria-label="Menu"
            aria-expanded={drawer === "menu"}
            onClick={() => open(drawer ? "" : "menu")}
          >
            {drawer ? <X /> : <Menu />}
          </button>
          <Brand />
          <nav>{links}</nav>
          <div className="icons">
            {auth.admin && !demo && (
              <a href="#admin" aria-label="Content admin">
                <ShieldCheck />
              </a>
            )}
            <button
              aria-label="Search"
              aria-expanded={drawer === "search"}
              onClick={() => open(drawer === "search" ? "" : "search")}
            >
              <Search />
            </button>
            <a href="#saved" aria-label="Saved">
              <Heart />
              {!!personal.saved.length && <i />}
            </a>
            <a href="#profile" aria-label="Profile">
              <UserRound />
            </a>
          </div>
        </div>
        {drawer && (
          <>
            <button
              className="shade"
              aria-label="Close menu"
              onClick={() => open("")}
            />
            <div
              className="drawer"
              onClick={(e) => {
                if ((e.target as HTMLElement).closest("a")) open("");
              }}
            >
              {drawer === "menu" ? (
                <>
                  {links}
                  <a href="#saved">Saved</a>
                  <a href="#profile">Style profile</a>
                  {auth.admin && <a href="#admin">Content admin</a>}
                </>
              ) : (
                <>
                  <form
                    className="line"
                    onSubmit={(e) => {
                      e.preventDefault();
                      go(
                        suggestions.length
                          ? "categories?q=" + encodeURIComponent(q.trim())
                          : "shop/search/" + encodeURIComponent(q),
                      );
                      open("");
                    }}
                  >
                    <input
                      autoFocus
                      placeholder="Search Ascend"
                      aria-label="Search Ascend"
                      value={q}
                      onChange={(e) => search(e.target.value)}
                    />
                    <button aria-label="Submit">
                      <ArrowRight />
                    </button>
                  </form>
                  {suggestions.map((t) => (
                    <a key={pathFor(t)} href={"#" + pathFor(t)}>
                      <b>{t.title}</b>
                      <small>{t.family} · Learn</small>
                    </a>
                  ))}
                  {q &&
                    rows
                      .filter(
                        (r) =>
                          ["product", "look", "guide"].includes(r.kind) &&
                          (
                            r.title +
                            " " +
                            r.brand +
                            " " +
                            r.sub +
                            " " +
                            r.cat +
                            " " +
                            r.url
                          )
                            .toLowerCase()
                            .includes(q.toLowerCase()),
                      )
                      .slice(0, 4)
                      .map((r) => (
                        <a key={r.id} href={"#" + r.kind + "/" + r.id}>
                          {r.title}
                          <small>{r.kind}</small>
                        </a>
                      ))}
                  <a href={"#categories?q=" + encodeURIComponent(q)}>
                    Search the library <ChevronRight />
                  </a>
                  <a href={"#shop/search/" + encodeURIComponent(q)}>
                    Search products <ChevronRight />
                  </a>
                  <a href={"#explore/search/" + encodeURIComponent(q)}>
                    Search outfits <ChevronRight />
                  </a>
                </>
              )}
            </div>
          </>
        )}
      </header>
      <main className="wrap" key={visit}>
        {notice && (
          <div role="alert" className="notice">
            {notice}{" "}
            {saveError ? (
              <button className="under" onClick={retry}>
                Retry save
              </button>
            ) : (
              <button className="under" onClick={() => location.reload()}>
                Reload
              </button>
            )}
          </div>
        )}
        {busy &&
        [
          "wardrobe",
          "saved",
          "profile",
          "studio",
          "admin",
          "look",
          "product",
          "guide",
        ].includes(page) ? (
          <div className="intro" role="status">
            Opening your account…
          </div>
        ) : page === "categories" ? (
          <Directory familyKey={id} topicKey={arg} filterText={filterText} />
        ) : page === "home" ? (
          <Home />
        ) : page === "shop" || page === "explore" ? (
          <Explore shop={page === "shop"} filter={id} arg={arg} />
        ) : page === "look" || page === "product" ? (
          <Detail id={id} options={arg} />
        ) : page === "guide" ? (
          <Guides id={id} />
        ) : page === "grooming" ? (
          <Grooming />
        ) : page === "wardrobe" ? (
          <Wardrobe />
        ) : page === "saved" ? (
          <Saved />
        ) : page === "studio" ? (
          <Studio id={id} optionsText={arg} />
        ) : page === "profile" ? (
          <Profile />
        ) : page === "admin" ? (
          <Admin />
        ) : (
          <Missing />
        )}
      </main>
      <footer>
        <div className="wrap">
          <Brand />
          {links}
          <a href="#profile">Profile</a>
          {auth.admin && <a href="#admin">Content admin</a>}
        </div>
        <div className="wrap">
          <small>India · INR</small>
          <small>
            {demo
              ? "Interactive preview · Saved in this browser"
              : auth.user
                ? "Signed in · " + auth.user.email
                : "Guest · Sign in to sync"}
          </small>
          <a href="#home">Back home</a>
        </div>
      </footer>
      {(message || pending) && (
        <div className="toast" role="status">
          {message || "Saving…"}
        </div>
      )}
    </>
  );
}
createRoot(document.getElementById("root")!).render(
  <Provider>
    <App />
  </Provider>,
);
