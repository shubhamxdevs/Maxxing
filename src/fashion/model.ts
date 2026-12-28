import { records, styleRecords } from "./looks";
import { products } from "./products";
export const demo = !!import.meta.env.PORTABLE;
const modules = import.meta.glob<string>("./photos/*.webp", {
  eager: true,
  import: "default",
  query: "?url",
});
export const photo = (id: string) => modules["./photos/" + id + ".webp"] || "";
export const money = (p: number) => "₹" + p.toLocaleString("en-IN");
export const uid = () => crypto.randomUUID();
export const dateKey = (d = new Date()) =>
  new Date(+d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
export const kinds = [
  "product",
  "look",
  "guide",
  "care",
  "banner",
  "category",
] as const;
export type Kind = (typeof kinds)[number];
export const blank = (kind: Kind, id: string = uid()) => ({
  kind,
  id,
  title: "",
  desc: "",
  cat: "",
  sub: "",
  color: "",
  slot: "",
  brand: "",
  price: 0,
  occasion: "",
  season: "",
  images: [] as string[],
  items: [] as string[],
  extras: [] as string[],
  feature: false,
  hidden: false,
  sold: false,
  url: "",
  affiliate: "",
  source: "",
  sponsored: false,
});
export type Row = ReturnType<typeof blank> & { topics?: string[] };
export type Clothing = {
  id: string;
  title: string;
  color: string;
  slot: string;
  occasion: string;
  image: string;
};
export type Combo = { id: string; title: string; items: string[] };
export type Personal = {
  prefs: Record<string, string>;
  saved: string[];
  recent: string[];
  sets: Combo[];
  clothes: Clothing[];
  history: { date: string; id: string }[];
  plan: Record<string, string>;
};
export const empty = (): Personal => ({
  prefs: {},
  saved: [],
  recent: [],
  sets: [],
  clothes: [],
  history: [],
  plan: {},
});
export const initial = (user: string): Personal => {
  const p = empty();
  try {
    const prior = JSON.parse(
      localStorage.getItem("ascend.style.v2." + user) || "{}",
    );
    p.saved = (prior.picks || []).map((v: number) => "product-" + v);
  } catch {}
  return p;
};
export const slots = [
  "Top",
  "Bottom",
  "Layer",
  "Set",
  "Shoes",
  "Watch",
  "Belt",
  "Fragrance",
  "Accessory",
  "Care",
];
export const colors: Record<string, string> = {
  White: "#fffdf9",
  Cream: "#f1e8d6",
  Beige: "#c5ac87",
  Tan: "#b87c46",
  Brown: "#754831",
  Olive: "#767851",
  Khaki: "#998960",
  Green: "#24604b",
  Navy: "#242f49",
  Blue: "#88abd4",
  Grey: "#888987",
  Black: "#242426",
  Silver: "#c8cbce",
  Gold: "#c49948",
  Yellow: "#dcaf42",
  Red: "#9b3635",
  Pink: "#ddb2b2",
  Purple: "#744b84",
};
export const budgets = [1000, 1500, 2000, 3000, 5000, 10000, 20000];
export const occasions = [
  "College",
  "Work",
  "Date night",
  "Wedding",
  "Weekend",
  "Travel",
  "Interview",
  "Workout",
];
export const forecasts = ["Hot", "Mild", "Cool", "Rainy"];
export const categories = [
  "Clothing",
  "Footwear",
  "Accessories",
  "Fragrances",
  "Grooming",
];
export const remotes = new Map(products.map((p) => [p.id, p.remote]));
const key = (s: string) => (/^\d+$/.test(s) ? "product-" + s : s);
export const lines = (s: string) => s.split(" ").filter(Boolean).map(key);
export const outfits = records.map((r) => ({
  ...blank("look", r.id),
  title: r.title,
  sub: r.style,
  occasion: r.occasion,
  season: r.season,
  items: lines(r.main),
  extras: lines(r.add),
  desc: r.description + "\n\n" + r.mistake,
  feature: ["look0", "look1", "look2", "look5", "look7", "look11"].includes(
    r.id,
  ),
}));
const guideRows = styleRecords.map((r) => ({
  ...blank("guide", r.guideId),
  title: r.style,
  desc: r.description + "\n\n" + r.mistake,
  items: [r.id],
}));
const aad = "https://www.aad.org/public/";
const sources = [
  aad + "everyday-care/skin-care-basics/care/skin-care-for-men",
  aad + "everyday-care/skin-care-basics/hair/how-to-shave",
  aad + "diseases/acne/skin-care/tips",
  aad + "everyday-care/skin-care-secrets/face/healthy-beard",
  aad + "everyday-care/hair-scalp-care/hair/healthy-hair-tips",
  "https://www.nhs.uk/symptoms/body-odour-bo/",
  "https://www.mouthhealthy.org/all-topics-a-z/brushing-your-teeth",
  aad +
    "everyday-care/sun-protection/shade-clothing-sunscreen/how-to-apply-sunscreen",
];
const articles = `Skin|What does your skin need?|Look for patterns over a few days. Flaking and tightness suggest dryness. Shine across the face suggests oily skin. A shiny forehead with dry cheeks is common with combination skin. Stinging after a product can indicate sensitivity. Choose mild, fragrance-free products if easily irritated.|0|280050
Skin|A three-step morning|Wash with a gentle cleanser and lukewarm water. Pat dry. Smooth moisturiser onto slightly damp skin, then finish with sunscreen before heading outside. Introduce one new product at a time so you can spot irritation.|0|280050 280051
Skin|Sunscreen for the commute|Use a broad-spectrum, water-resistant sunscreen of SPF 30 or above on exposed skin. Apply about 15 minutes before going out. Include ears, neck and hairline. Reapply every two hours outside and after swimming or sweating. Check water resistance on the label before sport.|7|280053
Skin|Evening reset and common mistakes|Use fingertips to wash away sweat and sunscreen. Rinse and pat dry. Follow with a moisturiser. Hot water, harsh scrubs and washing repeatedly can leave skin irritated. A long routine is optional.|0|280052
Skin|Oily skin and breakouts|Use a mild cleanser up to twice a day and after a sweaty workout. Look for non-comedogenic products and avoid squeezing spots. Give a routine time to work. Painful, scarring or persistent acne deserves a dermatologist’s attention.|2|280051
Shaving|A closer shave with less pulling|Soften stubble in warm water. Apply shaving cream or gel. Work in the direction your hair grows with a light touch and rinse the blade after each stroke. Avoid shaving over inflamed spots. Replace a disposable blade after about five to seven shaves and keep it dry.|1|280054
Shaving|Care for the skin beneath a beard|Wash the beard and the skin beneath it daily with a gentle cleanser. Rinse well. Apply a moisturiser appropriate to your skin while damp. Use a comb to distribute it and guide longer hairs before trimming.|3|280050
Hair|Choose a cut by silhouette|For a round face, try shorter sides with texture on top. A fringe or modest side volume can soften the vertical line of a longer face. For a square jaw, try natural waves or a soft part. On an oval face, start with hair texture and maintenance time. Bring the barber a reference showing the side view.||
Hair|Wash for your scalp|Shampoo the scalp when it feels oily or dirty. Let the rinse clean the lengths. Apply conditioner mainly to the ends of fine straight hair or through the length of dry curls. Blot with a towel and use low heat when drying.|4|
Hygiene|After the gym|Wash sweaty areas, especially underarms and feet. Dry thoroughly, change into clean clothes and rotate shoes. Persistent or suddenly different body odour is worth discussing with a clinician.|5|
Hygiene|Two minutes, twice daily|Use fluoride toothpaste and a soft brush. Spend two minutes brushing twice daily, including the gumline, inner surfaces and chewing surfaces. Clean between teeth daily and schedule regular dental visits.|6|
Fragrance|Try a scent before buying 100 ml|Start on a paper tester and come back to it later. If you like how it settles, try one spray on intact skin. Keep it light for shared classrooms and offices. Avoid freshly shaved or irritated skin.||280047 280049`;
export const care = articles.split("\n").map((v, i) => {
  const [sub, title, desc, s, items] = v.split("|");
  return {
    ...blank("care", "care" + i),
    sub,
    title,
    desc,
    source: s ? sources[+s] : "",
    items: lines(items),
  };
});
export const base: Row[] = [
  ...products.map(({ remote, ...p }) => ({
    ...blank("product", p.id),
    feature: [
      "a2",
      "product-280001",
      "product-280030",
      "product-280047",
    ].includes(p.id),
    ...p,
  })),
  ...outfits,
  ...guideRows,
  ...care,
  ...categories.map((title, i) => ({ ...blank("category", "cat" + i), title })),
  {
    ...blank("banner", "main"),
    title: "The Olive Edit",
    desc: "A light jacket, stone chinos and clean white sneakers. An easy combination for the weekend.",
    items: ["look0"],
    feature: true,
  },
];
export const price = (rows: Row[]) => rows.reduce((a, r) => a + r.price, 0);
export const findRows = (ids: string[], rows: Row[]) =>
  ids.map((id) => rows.find((p) => p.id === id)).filter((p): p is Row => !!p);
export function fromLegacy(v: any): Row {
  const prev = base.find((r) => r.id === v.id);
  if (v.hidden && !v.kind) return { ...blank("product", v.id), hidden: true };
  const r = {
    ...(prev || blank(v.kind, v.id)),
    title: v.title,
    hidden: v.hidden,
    desc: v.body,
    url: v.url,
    images: v.image ? [v.image] : [],
  };
  if (v.kind === "product") {
    const m = v.body.match(/^₹([\d,]+)(.*)\n/);
    if (m) {
      r.price = Number(m[1].replaceAll(",", ""));
      r.sold = m[2].includes("Sold out");
      r.desc = v.body.slice(m[0].length);
    }
    if (!prev) {
      let i = +v.group.slice(5);
      r.cat =
        ["Accessories", "Footwear", "Accessories", "Fragrances", "Grooming"][
          i
        ] || v.group;
      r.sub = ["Watches", "Shoes", "Belts", "Everyday", "Care"][i] || "Other";
      r.slot =
        ["Watch", "Shoes", "Belt", "Fragrance", "Care"][i] || "Accessory";
      r.brand = v.title.split(" ")[0];
    }
  }
  return r;
}
