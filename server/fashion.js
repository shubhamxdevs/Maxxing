import { z } from "zod";
import {
  mkdirSync,
  existsSync,
  readFileSync,
  writeFileSync,
  renameSync,
} from "node:fs";
import { randomUUID } from "node:crypto";
const id = z.string().regex(/^[a-zA-Z0-9_-]{1,80}$/);
const pic = z
  .string()
  .max(240000)
  .regex(/^data:image\/webp;base64,[A-Za-z0-9+/]+=*$/);
const text = z.string().max(180);
const link = z.union([
  z.literal(""),
  z
    .string()
    .url()
    .max(1600)
    .regex(/^https:\/\//i),
]);
const row = z
  .object({
    id,
    kind: z.enum(["product", "look", "guide", "care", "banner", "category"]),
    title: text.trim().min(1),
    desc: z.string().max(10000),
    cat: text,
    sub: text,
    slot: text,
    color: text,
    season: text,
    occasion: text,
    brand: text,
    price: z.number().int().min(0).max(10000000),
    images: z.array(pic).max(5),
    url: link,
    affiliate: link,
    source: link,
    items: z.array(id).max(24),
    extras: z.array(id).max(24),
    feature: z.boolean(),
    hidden: z.boolean(),
    sold: z.boolean(),
    sponsored: z.boolean(),
    topics: z.array(id).max(100).optional(),
  })
  .strict()
  .refine(
    (r) =>
      r.kind !== "product" ||
      r.hidden ||
      !!(r.url && r.price && r.cat && r.slot && r.brand),
  )
  .refine((r) => r.kind !== "look" || r.items.length > 0);
const profile = z
  .object({
    prefs: z.record(id, text),
    saved: z.array(id).max(3000),
    recent: z.array(id).max(40),
    clothes: z
      .array(
        z.object({
          id,
          title: text,
          slot: text,
          color: text,
          occasion: text,
          image: pic,
        }),
      )
      .max(160),
    sets: z
      .array(z.object({ id, title: text, items: z.array(id).max(30) }))
      .max(500),
    plan: z.record(id, id),
    history: z.array(z.object({ date: text, id })).max(1500),
  })
  .strict();
const rev = z.number().int().nonnegative();
const owner = () => process.env.ASCEND_ADMIN_IDS?.split(",")[0].trim();
export function fashionRoutes(app, db) {
  const pool = db.fashionPool;
  let ready;
  async function init() {
    if (!pool) return;
    if (!ready)
      ready = pool
        .query(
          `CREATE TABLE IF NOT EXISTS ascend.fashion_documents (
   scope text NOT NULL, key text NOT NULL, rev integer NOT NULL, doc jsonb NOT NULL, PRIMARY KEY(scope,key));
   CREATE TABLE IF NOT EXISTS ascend.fashion_events (
   day date NOT NULL, metric text NOT NULL, target text NOT NULL, total integer NOT NULL, PRIMARY KEY(day,metric,target));`,
        )
        .catch((e) => {
          ready = null;
          throw e;
        });
    await ready;
  }
  function read(file, fallback) {
    const name = "data/" + file + ".json";
    return existsSync(name) ? JSON.parse(readFileSync(name, "utf8")) : fallback;
  }
  function save(file, data) {
    mkdirSync("data", { recursive: true });
    const tmp = "data/" + randomUUID() + ".tmp";
    writeFileSync(tmp, JSON.stringify(data), { mode: 0o600 });
    renameSync(tmp, "data/" + file + ".json");
  }
  async function docs(scope) {
    await init();
    return pool
      ? (
          await pool.query(
            "SELECT rev,doc FROM ascend.fashion_documents WHERE scope=$1",
            [scope],
          )
        ).rows
      : read("style-" + scope, []);
  }
  async function write(scope, key, doc, ver) {
    await init();
    if (pool) {
      const params = [scope, key, JSON.stringify(doc)];
      const result =
        ver === 0
          ? await pool.query(
              "INSERT INTO ascend.fashion_documents VALUES($1,$2,1,$3::jsonb) ON CONFLICT DO NOTHING",
              params,
            )
          : await pool.query(
              "UPDATE ascend.fashion_documents SET rev=rev+1,doc=$3::jsonb WHERE scope=$1 AND key=$2 AND rev=$4",
              [...params, ver],
            );
      return result.rowCount === 1;
    }
    const file = "style-" + scope,
      a = read(file, []),
      i = a.findIndex((x) => x.key === key);
    if ((a[i]?.rev || 0) !== ver) return false;
    a[i < 0 ? a.length : i] = { key, rev: ver + 1, doc };
    save(file, a);
    return true;
  }
  async function legacy() {
    if (!pool) return read("editorial", { rows: [] }).rows;
    if (
      !(await pool.query("SELECT to_regclass('ascend.editorial') AS present"))
        .rows[0].present
    )
      return [];
    return (
      (await pool.query("SELECT entries FROM ascend.editorial WHERE id=1"))
        .rows[0]?.entries || []
    );
  }
  app.get("/api/fashion/catalog", async (req, res) => {
    const items = pool
      ? (
          await (async () => {
            await init();
            return pool.query(
              "SELECT rev,doc-'images' AS doc, jsonb_array_length(doc->'images') AS count FROM ascend.fashion_documents WHERE scope='catalog'",
            );
          })()
        ).rows
      : await docs("catalog");
    const prior = (await legacy()).filter(
      (r) =>
        ["product", "category"].includes(r.kind) &&
        !/^product-27001[2-5]$/.test(r.id),
    );
    res.json({
      items: items.map(({ doc, rev, count }) => {
        if (doc.hidden)
          return doc.kind === "category"
            ? {
                id: doc.id,
                kind: doc.kind,
                hidden: true,
                title: doc.title,
                cat: doc.cat,
                sub: doc.sub,
              }
            : { id: doc.id, hidden: true };
        return {
          ...doc,
          images: Array.from(
            { length: count ?? doc.images.length },
            (_, i) => "/api/fashion/photos/" + doc.id + "/" + i + "?v=" + rev,
          ),
        };
      }),
      prior: prior.map((r) => (r.hidden ? { id: r.id, hidden: true } : r)),
    });
  });
  app.get("/api/fashion/photos/:key/:index", async (req, res) => {
    const key = req.params.key;
    if (!id.safeParse(key).success || !/^[0-4]$/.test(req.params.index))
      return res.sendStatus(404);
    await init();
    const index = Number(req.params.index);
    const data = pool
      ? (
          await pool.query(
            "SELECT doc->'images'->>($2::int) AS image FROM ascend.fashion_documents WHERE scope='catalog' AND key=$1 AND doc->>'hidden'='false'",
            [key, index],
          )
        ).rows[0]?.image
      : (await docs("catalog")).find((i) => i.key === key && !i.doc.hidden)?.doc
          .images[index];
    if (!data) return res.sendStatus(404);
    res
      .set("X-Content-Type-Options", "nosniff")
      .type("image/webp")
      .send(Buffer.from(data.split(",")[1], "base64"));
  });
  let minute = 0,
    count = 0;
  app.post("/api/fashion/count", async (req, res) => {
    const parsed = z
      .object({ metric: z.enum(["view", "click", "outfit"]), target: id })
      .strict()
      .safeParse(req.body);
    if (!parsed.success) return res.sendStatus(400);
    const now = Math.floor(Date.now() / 60000);
    if (minute !== now) {
      minute = now;
      count = 0;
    }
    if (++count > 1200) return res.sendStatus(429);
    const { metric, target } = parsed.data;
    const day = new Date(Date.now() + 19800000).toISOString().slice(0, 10);
    await init();
    if (pool)
      await pool.query(
        "INSERT INTO ascend.fashion_events AS e VALUES($1,$2,$3,1) ON CONFLICT(day,metric,target) DO UPDATE SET total=e.total+1",
        [day, metric, target],
      );
    else {
      const a = read("style-events", []).filter(
          (x) => Date.parse(x.day) > Date.now() - 32 * 86400000,
        ),
        item = a.find(
          (x) => x.day === day && x.metric === metric && x.target === target,
        );
      if (item) item.total++;
      else a.push({ day, metric, target, total: 1 });
      save("style-events", a);
    }
    res.sendStatus(204);
  });
  // Mount private handlers after Ascend's session middleware.
  return () => {
    const admin = (req, res, next) =>
      owner() && owner() === req.account.id ? next() : res.sendStatus(403);
    app.get("/api/fashion/me", async (req, res) => {
      const record = (await docs(req.account.id))[0];
      const name = pool
        ? (
            await pool.query(
              "SELECT name FROM ascend.user_profile WHERE user_id=$1",
              [req.account.id],
            )
          ).rows[0]?.name
        : (await db.read(req.account.id)).state.name;
      res.json({
        user: req.account,
        name,
        admin: owner() === req.account.id,
        rev: record?.rev || 0,
        profile: record?.doc,
      });
    });
    function put(schema, scope) {
      return async (req, res) => {
        if (req.get("X-Ascend-Account") !== req.account.id)
          return res.sendStatus(403);
        const valid = z
          .object({ rev, doc: schema })
          .strict()
          .safeParse(req.body);
        if (!valid.success) return res.sendStatus(400);
        const { doc, rev: v } = valid.data;
        if (Buffer.byteLength(JSON.stringify(doc)) > 3500000)
          return res.sendStatus(413);
        if (
          !(await write(
            scope || req.account.id,
            scope ? doc.id : "profile",
            doc,
            v,
          ))
        )
          return res.sendStatus(409);
        res.json({ rev: v + 1 });
      };
    }
    app.put("/api/fashion/me", put(profile));
    app.get("/api/fashion/admin", admin, async (req, res) => {
      const entries = await docs("catalog");
      const since = new Date(Date.now() + 19800000 - 29 * 86400000)
        .toISOString()
        .slice(0, 10);
      const events = pool
        ? (
            await pool.query(
              "SELECT metric,target,SUM(total)::int AS total FROM ascend.fashion_events WHERE day >= $1 GROUP BY metric,target",
              [since],
            )
          ).rows
        : read("style-events", []).filter((x) => x.day >= since);
      res.json({
        entries,
        events,
        prior: (await legacy()).filter(
          (r) =>
            ["product", "category"].includes(r.kind) &&
            !/^product-27001[2-5]$/.test(r.id),
        ),
      });
    });
    app.put("/api/fashion/admin", admin, put(row, "catalog"));
  };
}
