import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { randomUUID } from "node:crypto";
import { Client } from "pg";
import express from "express";
import { accountRoutes } from "../server/auth.js";
import { createAccounts } from "../server/accounts.js";

test("Owner publishing, account isolation, shop events and study retention", async (t) => {
  const cwd = process.cwd(),
    dir = await mkdtemp(join(tmpdir(), "asc-style-"));
  const savedOwner = process.env.ASCEND_ADMIN_IDS;
  process.chdir(dir);
  let store, server, client, target, dbName;
  t.after(async () => {
    if (server) server.close();
    if (store) await store.close();
    if (client) {
      if (dbName) await client.query("DROP DATABASE " + dbName);
      await client.end();
    }
    if (savedOwner === undefined) delete process.env.ASCEND_ADMIN_IDS;
    else process.env.ASCEND_ADMIN_IDS = savedOwner;
    process.chdir(cwd);
    await rm(dir, { recursive: true, force: true });
  });
  if (process.env.TEST_DATABASE_URL) {
    target = new URL(process.env.TEST_DATABASE_URL);
    assert.ok(["localhost", "127.0.0.1", "[::1]"].includes(target.hostname));
    assert.equal(target.search, "");
    client = new Client({ connectionString: target.href });
    await client.connect();
    const name = "ascend_style_test_" + randomUUID().replaceAll("-", "");
    await client.query("CREATE DATABASE " + name);
    dbName = name;
    target.pathname = "/" + name;
  }
  store = await createAccounts(target?.href);
  const app = express();
  app.use(express.json({ limit: "8mb" }));
  accountRoutes(app, store);
  server = await new Promise((resolve) => {
    const s = app.listen(0, "127.0.0.1", () => resolve(s));
  });
  const base = "http://127.0.0.1:" + server.address().port + "/api/";
  const call = (path, user, body, method = body ? "PUT" : "GET") =>
    fetch(base + path, {
      method,
      headers: {
        cookie: user?.cookie || "",
        "X-Ascend": "1",
        "X-Ascend-Account": user?.id || "",
        "Content-Type": "application/json",
      },
      body: body && JSON.stringify(body),
    });
  const get = async (path, user) => {
    const res = await call(path, user);
    assert.equal(res.status, 200, path);
    return res.json();
  };
  async function register(name) {
    const r = await call(
      "auth/signup",
      null,
      { name, email: name + "@example.org", password: randomUUID() },
      "POST",
    );
    assert.equal(r.status, 201);
    return {
      id: (await r.json()).user.id,
      cookie: r.headers.get("set-cookie").split(";")[0],
    };
  }
  const owner = await register("owner"),
    reader = await register("reader");
  process.env.ASCEND_ADMIN_IDS = owner.id + "," + reader.id;
  const admin = "fashion/admin",
    me = "fashion/me",
    pub = "fashion/catalog";
  const before = await get("workspace", reader);
  assert.equal((await call(me)).status, 401);
  assert.equal((await call(admin)).status, 401);
  assert.equal((await get(me, reader)).name, "reader");
  assert.equal((await call(admin, reader)).status, 403);
  assert.equal((await get(me, owner)).admin, true);
  const doc = {
    id: "my-shirt",
    title: "Test shirt",
    brand: "Test",
    cat: "Clothing",
    sub: "Shirts",
    slot: "Top",
    color: "White",
    kind: "product",
    season: "",
    occasion: "",
    price: 500,
    desc: "White linen",
    topics: ["shirts-linen", "shirts-casual"],
    images: [],
    url: "https://example.org/",
    affiliate: "",
    source: "",
    items: [],
    extras: [],
    feature: true,
    hidden: false,
    sold: false,
    sponsored: false,
  };
  assert.equal(
    (await call(admin, { ...reader, id: owner.id }, { rev: 0, doc })).status,
    403,
  );
  assert.equal(
    (
      await call(admin, owner, {
        rev: 0,
        doc: { ...doc, url: "javascript:void(0)" },
      })
    ).status,
    400,
  );
  assert.equal((await call(admin, owner, { rev: 0, doc })).status, 200);
  assert.deepEqual((await get(pub)).items, [doc]);
  assert.equal((await call(admin, owner, { rev: 0, doc })).status, 409);
  const profile = {
    prefs: { name: "Private" },
    saved: ["my-shirt"],
    recent: [],
    sets: [],
    history: [],
    clothes: [],
    plan: { "2026-10-12": "look3" },
  };
  assert.equal(
    (await call(me, { ...reader, id: owner.id }, { rev: 0, doc: profile }))
      .status,
    403,
  );
  assert.equal((await call(me, reader, { rev: 0, doc: profile })).status, 200);
  assert.deepEqual((await get(me, reader)).profile, profile);
  assert.equal((await get(me, owner)).profile, undefined);
  assert.equal((await call(me, reader, { rev: 0, doc: profile })).status, 409);
  assert.equal(
    (
      await call(
        "fashion/count",
        null,
        { metric: "click", target: doc.id },
        "POST",
      )
    ).status,
    204,
  );
  assert.equal((await get(admin, owner)).events[0].total, 1);
  assert.equal(
    (await call(admin, owner, { rev: 1, doc: { ...doc, hidden: true } }))
      .status,
    200,
  );
  assert.deepEqual((await get(pub)).items, [{ id: doc.id, hidden: true }]);
  const photo = await (
    await import("node:fs/promises")
  ).readFile(new URL("../src/fashion/photos/a2.webp", import.meta.url));
  assert.equal(
    (
      await call(admin, owner, {
        rev: 2,
        doc: {
          ...doc,
          images: ["data:image/webp;base64," + photo.toString("base64")],
        },
      })
    ).status,
    200,
  );
  const path = (await get(pub)).items[0].images[0];
  assert.ok(path.startsWith("/api/fashion/photos/"));
  assert.deepEqual(
    Buffer.from(await (await call(path.slice(5))).arrayBuffer()),
    photo,
  );
  assert.deepEqual(before, await get("workspace", reader));
});
