import { completeProduct } from "./library/topics";
import {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
  ReactNode,
} from "react";
import {
  base,
  initial,
  fromLegacy,
  Row,
  Personal,
  demo,
  uid,
  dateKey,
  photo,
  remotes,
  empty,
} from "./model";
export const go = (route: string) => {
  location.hash = route;
  window.scrollTo(0, 0);
};
export async function api(
  path: string,
  body?: unknown,
  account = "",
  method = body ? "PUT" : "GET",
) {
  const r = await fetch("/api/" + path, {
    method,
    signal: AbortSignal.timeout(25000),
    headers: body
      ? {
          "Content-Type": "application/json",
          "X-Ascend": "1",
          "X-Ascend-Account": account,
        }
      : {},
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!r.ok) {
    const obj = await r.json().catch(() => ({}));
    throw Error(
      (
        {
          401: "Sign in again to continue.",
          409: "A newer version exists. Reload this tab before editing again.",
          403: "Your account does not have permission.",
          413: "Photo storage is full. Try smaller images.",
        } as Record<number, string>
      )[r.status] ||
        obj.error ||
        "Could not save or load content. Check the service.",
    );
  }
  return r.status === 204 ? null : r.json();
}
export function read<T>(k: string, d: T): T {
  try {
    return JSON.parse(localStorage.getItem(k) ?? "null") ?? d;
  } catch {
    return d;
  }
}
export const day = () => Math.floor((Date.now() + 19800000) / 86400000);
type Event = { metric: string; target: string; total: number };
type Data = {
  user?: { id: string; email: string };
  name?: string;
  admin?: boolean;
  rev: number;
  profile?: Personal;
};
const userKey = (id: string) => "ascend.mens.v1." + id;
const startingRoute = () =>
  location.hash.slice(1) ||
  document.getElementById("root")?.dataset.page ||
  "home";
function useStore() {
  const [{ route, visit }, nav] = useState(() => ({
    route: startingRoute(),
    visit: 0,
  }));
  const [auth, setAuth] = useState<Data>({ rev: 0, admin: demo });
  const [personal, setPersonal] = useState<Personal>(() =>
    read(userKey(demo ? "preview" : "guest"), initial("local")),
  );
  const [catalog, setCatalog] = useState<Row[]>(base);
  const [events, stats] = useState<Event[]>([]);
  const [busy, wait] = useState(!demo),
    [notice, warn] = useState(""),
    [message, tell] = useState("");
  const [pending, saving] = useState(false);
  const account = auth.user?.id || (demo ? "preview" : "guest");
  const rev = useRef(0),
    revs = useRef<Record<string, number>>({}),
    live = useRef(personal),
    queued = useRef(false),
    dirty = useRef(false),
    toast = useRef(0);
  const show = (s: string) => {
    tell(s);
    clearTimeout(toast.current);
    toast.current = window.setTimeout(() => tell(""), 3000);
  };
  const merge = (prior: any[], entries: Row[]) => {
    const extra = prior.map(fromLegacy);
    for (const v of extra) {
      const category = extra.find(
        (e) => e.kind === "category" && e.id === v.cat,
      );
      if (category) v.cat = category.title;
    }
    return Array.from(
      new Map(
        [
          ...base,
          ...extra.filter((x) => !/^dept-[0-4]$/.test(x.id)),
          ...entries,
        ].map((x) => [x.id, x]),
      ).values(),
    );
  };
  useEffect(() => {
    let active = true;
    async function start() {
      if (demo) {
        setCatalog(merge([], read("v6admin", [])));
        stats(read("v6stats", []));
        return;
      }
      try {
        const [pub, me] = await Promise.allSettled([
          api("fashion/catalog"),
          api("fashion/me"),
        ]);
        if (!active) return;
        if (pub.status === "fulfilled")
          setCatalog(merge(pub.value.prior, pub.value.items));
        else
          warn(
            "The catalogue service is unavailable. You are viewing the built-in collection.",
          );
        if (me.status === "rejected") {
          if (!String(me.reason).includes("Sign in again"))
            warn(
              "Account service unavailable. Browsing as guest on this device. Reload to retry.",
            );
          return;
        }
        const a = me.value as Data;
        const profile = a.profile || initial(a.user!.id);
        rev.current = a.rev;
        live.current = profile;
        setPersonal(profile);
        setAuth(a);
        if (a.admin) {
          const admin = await api("fashion/admin").catch((e) => {
            setAuth({ ...a, admin: false });
            throw e;
          });
          if (!active) return;
          revs.current = Object.fromEntries(
            admin.entries.map((x: any) => [x.doc.id, x.rev]),
          );
          stats(admin.events);
          setCatalog(
            merge(
              admin.prior,
              admin.entries.map((x: any) => x.doc),
            ),
          );
        }
      } catch {
        warn(
          "Could not load your account or admin data. Reload before editing.",
        );
      } finally {
        if (active) wait(false);
      }
    }
    start();
    const refresh = () => {
      // A category search rewrites the visible hash without navigating.
      const next = startingRoute();
      nav((previous) => ({ route: next, visit: previous.visit + 1 }));
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", refresh);
    return () => {
      active = false;
      window.removeEventListener("hashchange", refresh);
    };
  }, []);
  const track = (metric: string, target: string) => {
    if (!/^[a-zA-Z0-9_-]{1,80}$/.test(target)) return;
    if (demo) {
      const a = read<Event[]>("v6stats", []);
      const e = a.find((x) => x.target === target && x.metric === metric);
      if (e) e.total++;
      else a.push({ metric, target, total: 1 });
      try {
        localStorage.setItem("v6stats", JSON.stringify(a));
      } catch {}
      stats(a);
    } else api("fashion/count", { metric, target }, "", "POST").catch(() => {});
  };
  useEffect(() => {
    const [section, id] = route.split("/");
    const r = catalog.find((x) => x.id === id);
    if (section !== "categories")
      document.title =
        (r?.title ||
          (
            {
              home: "Men’s style for India",
              studio: "Outfit studio",
              shop: "Shop menswear",
              explore: "Explore outfits",
              wardrobe: "My wardrobe",
              grooming: "Grooming",
              admin: "Content admin",
              saved: "Saved",
              profile: "Style profile",
            } as any
          )[section] ||
          "Personal style") + " | Ascend";
    if (busy) return;
    track(
      section === "look" ? "outfit" : "view",
      section === "look" ? id : section,
    );
    if (
      ["look", "product"].includes(section) &&
      id &&
      r &&
      !r.hidden &&
      live.current.recent[0] !== id
    )
      change({
        recent: [id, ...live.current.recent.filter((t) => t !== id)].slice(
          0,
          16,
        ),
      });
  }, [route, busy]);
  async function flush() {
    if (queued.current) return;
    queued.current = true;
    saving(true);
    try {
      while (dirty.current) {
        const snap = live.current;
        dirty.current = false;
        if (auth.user)
          rev.current = (
            await api("fashion/me", { doc: snap, rev: rev.current }, account)
          ).rev;
        else localStorage.setItem(userKey(account), JSON.stringify(snap));
      }
    } catch (e) {
      dirty.current = true;
      warn("Changes unsaved. " + String(e));
    } finally {
      queued.current = false;
      saving(false);
    }
  }
  function change(patch: Partial<Personal>) {
    if (busy) {
      show("Finishing sign-in. Try again in a moment.");
      return false;
    }
    const next = { ...live.current, ...patch };
    if (new Blob([JSON.stringify(next)]).size > 3450000) {
      show("Wardrobe full. Remove a photo to make space.");
      return false;
    }
    live.current = next;
    setPersonal(next);
    dirty.current = true;
    void flush();
    return true;
  }
  useEffect(() => {
    const leave = (e: BeforeUnloadEvent) => {
      if (queued.current || dirty.current) {
        e.preventDefault();
        e.returnValue = true;
      }
    };
    window.addEventListener("beforeunload", leave);
    return () => window.removeEventListener("beforeunload", leave);
  }, []);
  const toggle = (id: string) => {
    const on = personal.saved.includes(id);
    if (
      change({
        saved: on
          ? personal.saved.filter((x) => x !== id)
          : [id, ...personal.saved],
      })
    )
      show(on ? "Removed from saved" : "Saved to your collection");
  };
  async function publish(row: Row) {
    if (!auth.admin || busy) throw Error("Admin access required");
    if (demo) {
      const prev = read<Row[]>("v6admin", []);
      localStorage.setItem(
        "v6admin",
        JSON.stringify([...prev.filter((x) => x.id !== row.id), row]),
      );
    } else
      revs.current[row.id] = (
        await api(
          "fashion/admin",
          { rev: revs.current[row.id] || 0, doc: row },
          account,
        )
      ).rev;
    setCatalog((old) => [...old.filter((x) => x.id !== row.id), row]);
    show(row.hidden ? "Removed from the catalogue" : "Changes published");
  }
  const hiddenCats = catalog.filter((r) => r.kind === "category" && r.hidden);
  const rows = catalog.filter(
    (r) =>
      !r.hidden &&
      completeProduct(r) &&
      !hiddenCats.some((c) =>
        c.sub ? c.sub === r.sub && c.cat === r.cat : c.title === r.cat,
      ),
  );
  return {
    account,
    route,
    visit,
    auth,
    personal,
    change,
    show,
    notice,
    message,
    pending,
    busy,
    catalog,
    rows,
    events,
    publish,
    toggle,
    track,
    retry: () => {
      warn("");
      void flush();
    },
    saveError: dirty.current && !pending,
    refreshStats: async () =>
      stats(demo ? read("v6stats", []) : (await api("fashion/admin")).events),
  };
}
const C = createContext<ReturnType<typeof useStore>>(null!);
export const useApp = () => useContext(C);
export function Provider({ children }: { children: ReactNode }) {
  const v = useStore();
  return <C.Provider value={v}>{children}</C.Provider>;
}
export async function imageFile(f: File, max = 950) {
  if (
    !["image/jpeg", "image/webp", "image/png"].includes(f.type) ||
    f.size > 12000000
  )
    throw Error("Choose a JPG, WebP or PNG under 12 MB.");
  const bitmap = await createImageBitmap(f);
  const can = document.createElement("canvas"),
    scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  can.width = Math.max(1, Math.round(bitmap.width * scale));
  can.height = Math.max(1, Math.round(bitmap.height * scale));
  can.getContext("2d")!.drawImage(bitmap, 0, 0, can.width, can.height);
  bitmap.close();
  for (const q of [0.85, 0.7, 0.55, 0.4, 0.25]) {
    let url = can.toDataURL("image/webp", q);
    if (url.startsWith("data:image/webp;") && url.length < 235000) return url;
  }
  throw Error("Please use a smaller image or a browser that supports WebP.");
}
export function Pic({
  r,
  index = 0,
  eager = false,
}: {
  r: Row;
  index?: number;
  eager?: boolean;
}) {
  const [fail, bad] = useState("");
  const src = r.images[index] || photo(r.id);
  const web = !r.images.length && remotes.get(r.id);
  return (
    <>
      <img
        loading={eager ? "eager" : "lazy"}
        referrerPolicy="no-referrer"
        alt={r.kind === "look" ? r.title + " · " + r.sub + " outfit" : r.title}
        src={web && fail !== r.id && !demo ? web : src}
        onError={() => bad(r.id)}
      />
      {web && (fail === r.id || demo) && (
        <span className="sample">Similar style</span>
      )}
    </>
  );
}
