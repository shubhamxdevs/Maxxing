import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { records, styleRecords } from "../src/fashion/looks.js";
import { products } from "../src/fashion/products.ts";
import {
  topics,
  families,
  pathFor,
  tag,
  findTopics,
  linked,
  tagsFor,
  completeProduct,
} from "../src/fashion/library/topics.ts";

const expected = {
  styles:
    "Classic|Old School|Preppy|Rugged|Grunge|Bohemian|Indo-Western|Y2K|Techwear",
  watches:
    "Analog|Digital|Smartwatch|Chronograph|Dress|Dive|Pilot|Field|Sports|Skeleton",
  shirts:
    "Formal|Oxford|Casual|Denim|Flannel|Linen|Cuban Collar|Mandarin Collar|Polo|T-Shirt|Henley|Oversized",
  pants:
    "Formal Trousers|Chinos|Jeans|Cargo|Joggers|Track|Corduroy|Linen|Pleated|Wide-Leg|Parachute|Shorts",
  shoes:
    "Oxford|Derby|Brogue|Loafers|Monk Strap|Sneakers|Running|Chelsea|Chukka|Combat|Boat|Sandals",
  grooming: "Hairstyles|Beard|Skincare|Haircare|Fragrance|Hygiene",
  accessories: "Belts|Sunglasses|Wallets|Ties|Caps|Jewellery|Bags|Socks",
};
const legacy = [
  ["smart-casual", "guide0", "look0", "The olive edit"],
  ["old-money", "guide1", "look1", "A long lunch"],
  ["streetwear", "guide2", "look2", "Campus after hours"],
  ["streetwear", "guide2", "look17", "Last train north"],
  ["business-casual", "guide3", "look3", "The 9 to 5"],
  ["date-night", "guide4", "look4", "Table for two"],
  ["indian-ethnic", "guide5", "look5", "A day in ivory"],
  ["minimalist", "guide6", "look6", "The white tee rule"],
  ["quiet-luxury", "guide7", "look7", "Soft tailoring"],
  ["summer-fashion", "guide8", "look8", "Off the coast"],
  ["summer-fashion", "guide8", "look18", "Beach morning"],
  ["oversized-fashion", "guide9", "look9", "Room to move"],
  ["formal", "guide10", "look10", "First impressions"],
  ["korean-fashion", "guide11", "look11", "The relaxed line"],
  ["winter-fashion", "guide12", "look12", "Coffee and wool tones"],
  ["athleisure", "guide13", "look13", "The early start"],
  ["athleisure", "guide13", "look20", "After the rain"],
  ["vintage", "guide14", "look14", "Sunday stripes"],
  ["wedding-fashion", "guide15", "look15", "An evening sangeet"],
  ["monochrome", "guide16", "look16", "Black on black"],
  ["college-casual", "guide17", "look19", "A walk before class"],
];
test("Category coverage, unique routes and teaching content", () => {
  assert.deepEqual(
    families.map((f) => f.key),
    Object.keys(expected),
  );
  for (const [family, required] of Object.entries(expected)) {
    const names = topics.filter((t) => t.family === family).map((t) => t.title);
    for (const title of required.split("|"))
      assert.ok(names.includes(title), title);
  }
  for (const key of [tag, pathFor])
    assert.equal(new Set(topics.map(key)).size, topics.length);
  assert.ok(topics.length >= 87);
  for (const t of topics) {
    assert.ok(t.tip && t.cue && t.group, tag(t));
    assert.ok(findTopics(t.title).includes(t));
  }
});
test("Legacy public slugs, saved guide IDs and outfit links remain stable", () => {
  assert.equal(legacy.length, 21);
  for (const [slug, guideId, id, title] of legacy) {
    const r = records.find((r) => r.id === id);
    assert.deepEqual([r.slug, r.guideId, r.title], [slug, guideId, title]);
    assert.ok(
      styleRecords.some((s) => s.guideId === guideId && s.slug === slug),
    );
  }
});
test("Every outfit has a photo and a complete set of existing pieces", () => {
  const byId = new Map(products.map((p) => [p.id, p]));
  assert.equal(new Set(records.map((r) => r.id)).size, records.length);
  for (const r of records) {
    assert.ok(
      existsSync(
        new URL("../src/fashion/photos/" + r.id + ".webp", import.meta.url),
      ),
      r.id,
    );
    function slots(str) {
      return str
        .split(" ")
        .filter(Boolean)
        .map((k) => {
          const p = byId.get(/^\d+$/.test(k) ? "product-" + k : k);
          assert.ok(p, r.id + " " + k);
          return p.slot;
        });
    }
    const main = slots(r.main);
    assert.ok(
      main.includes("Shoes") &&
        (main.includes("Set") ||
          (main.includes("Top") && main.includes("Bottom"))),
      r.id,
    );
    slots(r.add);
  }
  for (const t of topics)
    for (const id of t.matches)
      assert.ok(byId.has(id) || /^care([0-9]|10|11)$/.test(id), id);
});
test("Similar names remain distinct and aliases are searchable", () => {
  assert.deepEqual(findTopics("Oxford").slice(0, 2).map(tag), [
    "shirts-oxford",
    "shoes-oxford",
  ]);
  for (const [term, match] of [
    ["camp collar", "shirts-cuban-collar"],
    ["OCBD", "shirts-oxford"],
    ["jewelry", "accessories-jewellery"],
    ["smart watch", "watches-smartwatch"],
    ["Indo Western", "styles-indo-western"],
  ])
    assert.equal(tag(findTopics(term)[0]), match);
  assert.deepEqual(findTopics("zzzzzzzz"), []);
});
test("Owner selections can replace, add to or clear the built-in topic mapping", () => {
  assert.ok(tagsFor({ id: "b4" }).includes("shirts-linen"));
  const row = { id: "b4", topics: ["shirts-casual", "shirts-oxford"] };
  assert.deepEqual(tagsFor(row).sort(), row.topics);
  assert.equal(
    linked(
      row,
      topics.find((t) => tag(t) === "shoes-oxford"),
    ),
    false,
  );
  assert.deepEqual(tagsFor({ id: "b4", topics: [] }), []);
});
test("Public product examples require a price and a seller link", () => {
  const item = { ...products[0], kind: "product" };
  assert.ok(completeProduct(item));
  assert.equal(completeProduct({ ...item, price: 0 }), false);
  assert.equal(completeProduct({ ...item, url: "" }), false);
});
