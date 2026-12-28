import { styleRecords } from "../looks.js";

export const families = [
  {
    key: "styles",
    name: "Styles",
    alt: "A man in a loose ivory kurta and white sneakers",
    note: "An outfit is easier to plan when you know where you’re going. Pick a setting, then notice the shapes and colours that repeat.",
  },
  {
    key: "watches",
    name: "Watches",
    alt: "Green watch face with silver hands and a leather strap",
    note: "Start with how the watch shows time. Then look at what it does. An analog watch can also be a chronograph.",
  },
  {
    key: "shirts",
    name: "Shirts",
    alt: "Pale blue shirt with a button-down collar",
    note: "Notice the collar, feel the fabric, then check the cut. A shirt can be linen, oversized and Cuban collar all at once.",
  },
  {
    key: "pants",
    name: "Pants",
    alt: "Tan pleated trousers folded over a navy pair",
    note: "Check the waist sitting down, then try the length with your shoes. Fabric and leg shape are separate choices.",
  },
  {
    key: "shoes",
    name: "Shoes",
    alt: "Brown leather penny loafers with a strap across the top",
    note: "Start with how the shoe fastens. Look at the sole and finish next. A smooth, thin sole usually looks dressier than a chunky one.",
  },
  {
    key: "grooming",
    name: "Grooming",
    alt: "Amber grooming bottle, green tube and comb",
    note: "Choose one everyday habit you can keep up. Start with the part of your routine you find most confusing.",
  },
  {
    key: "accessories",
    name: "Accessories",
    alt: "Dark tortoiseshell sunglasses and a brown leather wallet",
    note: "Start with a practical need. A belt can repeat a shoe colour, while a watch or a ring can add one small detail.",
  },
] as const;
export type Family = (typeof families)[number]["key"];
export type Topic = {
  family: Family;
  key: string;
  title: string;
  group: string;
  cue: string;
  tip: string;
  aliases: string;
  matches: string[];
  guide?: string;
  look?: string;
};
type Entry = readonly [
  key: string,
  title: string,
  group: string,
  cue: string,
  tip: string,
  aliases?: string,
  matches?: string,
];
const entries: Record<Exclude<Family, "styles">, Entry[]> = {
  watches: [
    [
      "analog",
      "Analog",
      "Display",
      "Hands point to the hours and minutes around a dial.",
      "Put your wrist flat. If the metal ends of the case hang past its edges, try a smaller watch.",
      "analogue hands traditional",
      "280006 280007 280009 280008 280014 280010 270004 270006 270009 270008 270010 270011",
    ],
    [
      "digital",
      "Digital",
      "Display",
      "Numbers show the time directly on a screen.",
      "Check the display outside and in low light. A simple black strap works with jeans and a tee for college.",
      "lcd",
      "280001 280002 280013 270001 280005 270002 280003 280011 280012 280004 270003 270005 270007 270006",
    ],
    [
      "smartwatch",
      "Smartwatch",
      "Function",
      "A connected screen runs features such as notifications, timers or activity tracking.",
      "Try a quiet face and turn off alerts for class or a meeting. Check phone compatibility before buying.",
      "smart watch fitness tracker",
    ],
    [
      "chronograph",
      "Chronograph",
      "Function",
      "A built-in stopwatch times an interval. Many have small extra dials and two buttons beside the crown.",
      "Check the start, stop and reset controls. Pair a busy dial with a solid polo so both are easy to read.",
      "timer stopwatch",
      "270009",
    ],
    [
      "dress",
      "Dress",
      "Design",
      "A slim case and a simple, uncluttered dial slip under a shirt cuff.",
      "Try fastening your cuff over the watch. A dark leather strap is an easy match for formal shoes.",
      "formal wedding office",
      "280007 280010 270011",
    ],
    [
      "dive",
      "Dive",
      "Function",
      "Dive watches have readable markers and a way to time a dive, often a rotating outer ring.",
      "For everyday wear, balance a substantial case with denim or a polo. For actual diving, verify the manufacturer’s dive rating and instructions.",
      "diver diving bezel",
    ],
    [
      "pilot",
      "Pilot",
      "Design",
      "Large numbers, strong contrast and a clear marker at 12 make the time easy to read at a glance.",
      "Try it with a plain tee and a light jacket. Check the case width before choosing a large dial.",
      "aviator aviation",
    ],
    [
      "field",
      "Field",
      "Design",
      "Clear numbers and a low-glare dial give this outdoor watch a practical look. Many show a second 24-hour scale.",
      "Try an olive fabric strap with tan chinos. Let a damp strap dry fully after a humid commute.",
      "military outdoor",
    ],
    [
      "sports",
      "Sports",
      "Function",
      "A secure strap, clear display and sturdy construction suit an active day.",
      "Try it while bending your wrist. Choose water resistance for your actual activity and check the maker’s instructions.",
      "sport workout gym",
      "270005 270007 270006 270010",
    ],
    [
      "skeleton",
      "Skeleton",
      "Design",
      "Open sections of the dial reveal the moving parts inside the watch.",
      "Check whether the hands stand out against the mechanism. Keep other wrist accessories simple.",
      "open work mechanical",
    ],
  ],
  shirts: [
    [
      "formal",
      "Formal",
      "Occasion",
      "A structured collar, smooth fabric and longer shirt tails give a tucked shirt a neat line.",
      "For an interview, tuck a pale shirt into dark trousers. Sit down and check that the buttons lie flat.",
      "dress work interview office",
      "a7 a9 b7",
    ],
    [
      "oxford",
      "Oxford",
      "Fabric",
      "Oxford cloth has a small basket-like weave. Many Oxford shirts have buttons holding the collar tips down.",
      "For a college presentation, try a light blue Oxford with chinos. A button-down collar alone doesn’t tell you the fabric.",
      "ocbd button down",
    ],
    [
      "casual",
      "Casual",
      "Occasion",
      "Softer collars, relaxed shapes or prints make these shirts easy to wear outside work.",
      "If you wear it untucked, look for a hem around the middle of your trouser zip. Keep the trousers plain with a printed shirt.",
      "everyday weekend",
      "c5 b4",
    ],
    [
      "denim",
      "Denim",
      "Fabric",
      "A sturdy diagonal weave, visible seams and often chest pockets give a jeans-like finish.",
      "Wear a light denim shirt open over a tee with dark chinos. Pick lighter fabric for warm evenings.",
      "jean",
    ],
    [
      "flannel",
      "Flannel",
      "Fabric",
      "Flannel feels soft and slightly fuzzy. Checks are a pattern and can appear on other fabrics too.",
      "Try it over a cotton tee on a cool morning. Choose a lighter shirt instead for a humid commute.",
      "checked checks plaid winter",
    ],
    [
      "linen",
      "Linen",
      "Fabric",
      "Look for natural slubs, the small thick spots in the threads. Linen creases easily and lets air circulate.",
      "Wear it loose over tan trousers in summer. Check a pale shirt in daylight and read the label for the actual blend.",
      "summer hot humidity",
      "b4",
    ],
    [
      "cuban-collar",
      "Cuban Collar",
      "Collar",
      "A wide, open collar folds back into a small V. Most versions have short sleeves and a straight hem.",
      "Wear it untucked with plain chinos for a weekend lunch. Leave the open V free of a tie.",
      "camp collar resort revere",
    ],
    [
      "mandarin-collar",
      "Mandarin Collar",
      "Collar",
      "A short upright band goes around the neck without folded points.",
      "Try it with tailored trousers for a festive lunch. Turn your head to check the band leaves enough room.",
      "band collar stand collar chinese collar",
    ],
    [
      "polo",
      "Polo",
      "Neckline",
      "A soft folded collar and a short row of buttons sit on a knitted shirt.",
      "Pair a plain polo with chinos and loafers. Check that the collar sits flat and the sleeve doesn’t squeeze.",
      "polo tee",
      "a4",
    ],
    [
      "t-shirt",
      "T-Shirt",
      "Neckline",
      "A T-shirt pulls over the head and usually has a round or V-shaped opening without buttons.",
      "Try a plain white tee with jeans. Raise your arms and check that the hem still covers your waistband.",
      "tee tshirt crew neck",
      "a2 a6 c6 c8 e1",
    ],
    [
      "henley",
      "Henley",
      "Neckline",
      "A collarless round neck has a short strip with buttons down the chest.",
      "Try one button open with dark denim and sneakers. The edge should lie flat when you sit.",
      "button neck",
    ],
    [
      "oversized",
      "Oversized",
      "Fit",
      "The shoulder seam falls past the shoulder, with intentional extra width through the chest and sleeves.",
      "Choose a length that leaves some of your trouser pockets visible. A longer size alone may put the hem too low.",
      "boxy loose drop shoulder",
      "c6 c8 a6 c5",
    ],
  ],
  pants: [
    [
      "formal-trousers",
      "Formal Trousers",
      "Occasion",
      "A clean waistband, neat pockets and often a pressed line down each leg give these a tailored shape.",
      "For interviews, try navy trousers with a light shirt. Check the hem in your dress shoes before alteration.",
      "dress office interview slacks",
      "b6 c7 e2",
    ],
    [
      "chinos",
      "Chinos",
      "Fabric",
      "Smooth cotton twill and angled side pockets give chinos a clean look between jeans and dress trousers.",
      "Try stone chinos with a dark polo. Sit and stand to check that the pockets stay flat.",
      "khaki cotton",
      "a3 a8",
    ],
    [
      "jeans",
      "Jeans",
      "Fabric",
      "Denim, a sturdy waistband and stitched back pockets are the usual clues.",
      "Straight dark jeans work with a shirt or tee. Check how the waist feels when you sit without a belt.",
      "denim",
      "b5 c3",
    ],
    [
      "cargo",
      "Cargo",
      "Detail",
      "Extra pockets sit on the outside of the thighs, often with flaps.",
      "Keep large pockets lightly filled so the legs hang evenly. A simple tee leaves the pockets visible.",
      "utility cargos",
      "a5",
    ],
    [
      "joggers",
      "Joggers",
      "Sportswear",
      "An elastic waist and a narrowing leg usually end in a fitted ankle cuff.",
      "Walk up a step. The ankle cuff should stay comfortable and the knee should move freely.",
      "sweatpants workout",
      "c2",
    ],
    [
      "track",
      "Track",
      "Sportswear",
      "Track pants are made for movement, often in a smooth sports fabric with a stripe or ankle zip.",
      "Test a squat before buying. Choose a light quick-drying fabric for warm training days.",
      "trackpants tracksuit running",
      "c2",
    ],
    [
      "corduroy",
      "Corduroy",
      "Fabric",
      "Raised parallel ribs run down the cloth. Run a hand across them to feel the texture.",
      "Try brown cords with a plain shirt on a cool day. Finer ribs look quieter and suit a smaller pattern above.",
      "cords ribbed winter",
    ],
    [
      "linen",
      "Linen",
      "Fabric",
      "An airy weave and irregular threads make linen trousers easy to recognise. Soft folds form as you move.",
      "Choose a little room through the thigh for hot days. Check pocket outlines in daylight before buying a light pair.",
      "summer hot humid",
    ],
    [
      "pleated",
      "Pleated",
      "Detail",
      "One or more folds sewn into the front waistband open up as you sit.",
      "Tuck in a simple shirt to show the folds. If they pull open while standing, try more room through the hips.",
      "pleats",
    ],
    [
      "wide-leg",
      "Wide-Leg",
      "Fit",
      "The leg stays generous from the thigh down to a broad opening at the shoe.",
      "Try a shorter top so the waist is easy to see. Keep the back hem clear of wet ground.",
      "wide leg baggy loose",
      "b5",
    ],
    [
      "parachute",
      "Parachute",
      "Fit",
      "Light fabric, a very roomy leg and adjustable hems create a rounded shape.",
      "Tighten the hem only enough to clear your shoes. Keep the drawcord ends tucked away.",
      "balloon drawcord",
      "a5",
    ],
    [
      "shorts",
      "Shorts",
      "Fit",
      "The leg finishes around or above the knee, with cuts ranging from tailored to athletic.",
      "For a relaxed weekend, try a hem just above the knee. Check venue rules before wearing shorts to a place of worship.",
      "summer beach",
      "c1",
    ],
  ],
  shoes: [
    [
      "oxford",
      "Oxford",
      "Lace-ups",
      "The pieces holding the laces are sewn underneath the front panel. The opening forms a neat, narrow V.",
      "Try black Oxfords with formal trousers for an interview. Check for pressure across the top of the foot.",
      "closed lacing work interview",
      "280019 280020 280018",
    ],
    [
      "derby",
      "Derby",
      "Lace-ups",
      "Two flaps holding the laces are stitched on top of the shoe and can lift apart.",
      "Try brown Derbies with chinos. The open laces let you adjust the space over the top of your foot.",
      "open lacing blucher",
      "d8",
    ],
    [
      "brogue",
      "Brogue",
      "Lace-ups",
      "Decorative punched holes follow the leather edges. Both Oxfords and Derbies can have broguing.",
      "Try a brown pair with plain trousers. A lot of decorative holes generally makes a shoe look more casual.",
      "wingtip perforations",
    ],
    [
      "loafers",
      "Loafers",
      "Slip-ons",
      "A low shoe slips on without laces. A leather strap or tassels may sit across the top.",
      "Walk several steps and check for heel slip. Try invisible socks for a bare-ankle look in warm weather.",
      "penny tassel moccasin",
      "e3 280021",
    ],
    [
      "monk-strap",
      "Monk Strap",
      "Slip-ons",
      "One or two buckled straps fasten across the foot in place of laces.",
      "Wear with a clean trouser hem so it clears the buckles. Check the strap when you bend your foot.",
      "double monk buckle",
    ],
    [
      "sneakers",
      "Sneakers",
      "Casual",
      "A flexible rubber sole and a casual upper make everyday sneakers easy to style.",
      "A plain white pair repeats a white tee nicely. Keep a second dry pair ready during the monsoon.",
      "trainers casual",
      "280027 280025 280026 280028 280022 280024 280023 280029",
    ],
    [
      "running",
      "Running",
      "Casual",
      "Running shoes are built for repeated strides, often with a breathable upper and a shaped foam sole.",
      "Try both shoes with your usual socks and walk in them. Leave space for your toes to move.",
      "sport trainers workout",
      "280030 280034 280032 280031 280033 280035",
    ],
    [
      "chelsea",
      "Chelsea",
      "Boots",
      "Elastic side panels let you pull the ankle boot on without laces.",
      "Let straight jeans fall just over the boot opening. If the hem catches at the top, try a wider opening.",
      "boot elastic",
      "280015 280016 280017",
    ],
    [
      "chukka",
      "Chukka",
      "Boots",
      "A simple ankle boot with just two or three pairs of lace holes often comes in suede.",
      "Try light brown chukkas with dark jeans in dry weather. Keep untreated suede away from heavy rain.",
      "desert boot suede",
    ],
    [
      "combat",
      "Combat",
      "Boots",
      "Tall lace-up fronts and thick, deeply patterned soles give combat boots a strong outline.",
      "Use relaxed straight trousers to balance the sole. Check the weight before choosing them for a long walk.",
      "military lace up",
    ],
    [
      "boat",
      "Boat",
      "Casual",
      "Laces wrap around the sides of a low shoe with a raised seam around the toe.",
      "Try with rolled chinos and a casual shirt on a dry weekend. Keep the hem clear of the side laces.",
      "deck",
    ],
    [
      "sandals",
      "Sandals",
      "Open shoes",
      "An open upper holds the foot with straps or a toe loop. Kolhapuris are one familiar example.",
      "Match brown leather sandals with an easy kurta or linen trousers. Check grip before stepping onto wet tiles.",
      "kolhapuri chappal flip flops",
      "d0 c9",
    ],
  ],
  grooming: [
    [
      "hairstyles",
      "Hairstyles",
      "Hair",
      "A haircut changes the outline around your temples, ears and forehead.",
      "Bring front and side photos to the barber. Say how many minutes you can spend styling it each morning.",
      "barber haircut hairstyle face shape",
      "care7",
    ],
    [
      "beard",
      "Beard",
      "Face",
      "Look at the length on the cheeks and chin, then check the line below your jaw.",
      "Comb in the direction of growth before trimming. Start with a longer guard and check both sides in daylight.",
      "shaving stubble moustache",
      "care5 care6 280054",
    ],
    [
      "skincare",
      "Skincare",
      "Face",
      "Build a simple routine around washing, moisturising and sun protection.",
      "Start with the morning routine below. Add one new product at a time so you can tell which one suits you.",
      "skin care sunscreen cleanser acne",
      "care0 care1 care2 care3 care4 280050 280051 280052 280053",
    ],
    [
      "haircare",
      "Haircare",
      "Hair",
      "Pay attention to your scalp and the ends of your hair separately. They can feel different on the same day.",
      "After a sweaty commute, check how your scalp feels before deciding when to wash. Let damp hair dry before putting on a cap.",
      "hair care shampoo conditioner scalp",
      "care8",
    ],
    [
      "fragrance",
      "Fragrance",
      "Everyday",
      "A fragrance can smell different after it settles. The first few seconds give only part of the picture.",
      "Test one scent on a paper strip and revisit it later. Keep it subtle for a crowded metro or office.",
      "perfume cologne scent",
      "care11 280044 280045 280046 280047 280048 280049",
    ],
    [
      "hygiene",
      "Hygiene",
      "Everyday",
      "Daily washing, oral care and clean clothes are the foundation of a grooming routine.",
      "Pack clean socks and a spare tee for the gym. Air your shoes between wears during humid weather.",
      "body odour oral teeth sweat",
      "care9 care10",
    ],
  ],
  accessories: [
    [
      "belts",
      "Belts",
      "Everyday",
      "Smooth narrow leather usually looks dressier. A wider woven belt suits casual trousers.",
      "Try matching the leather to your shoes for a formal outfit. Fasten near the middle hole for room to adjust.",
      "belt buckle",
      "280036 280037 280038 280039 280040 280041 280042 280043",
    ],
    [
      "sunglasses",
      "Sunglasses",
      "Outdoors",
      "Start with frame width and the bridge, the part that rests on your nose.",
      "Smile and look down. The frame should stay in place without pressing into your cheeks. Check the UV protection label.",
      "shades frames",
      "d1",
    ],
    [
      "wallets",
      "Wallets",
      "Everyday",
      "A card holder stays slim. A folding wallet creates more room for cash and receipts.",
      "Put your daily cards and notes inside before checking the shape in your trouser pocket.",
      "wallet cardholder",
      "d2",
    ],
    [
      "ties",
      "Ties",
      "Dress details",
      "A necktie draws a line from the collar down the front of your shirt.",
      "Start with a plain navy tie on a pale shirt. Adjust the wide tip to reach the top of the waistband.",
      "necktie interview silk",
    ],
    [
      "caps",
      "Caps",
      "Outdoors",
      "The front panels set the height of the crown. The projecting brim shades your face.",
      "Try a plain cap with the colour of your shoes. Adjust the back so the band sits level above your ears.",
      "baseball hat",
      "d7",
    ],
    [
      "jewellery",
      "Jewellery",
      "Dress details",
      "Rings, bracelets and chains add small highlights where metal catches light.",
      "Start with one piece. For a festive kurta with a detailed neckline, try a bracelet and leave the neck clear.",
      "jewelry bracelet ring chain necklace",
      "d3 d4 d5",
    ],
    [
      "bags",
      "Bags",
      "Everyday",
      "Backpacks carry weight on two shoulders. A small sling keeps just the essentials close.",
      "For a campus commute, check the laptop sleeve against your actual device. Pack a rain cover in monsoon season.",
      "backpack sling tote",
      "d6",
    ],
    [
      "socks",
      "Socks",
      "Everyday",
      "No-show socks hide inside the shoe. Crew socks reach the lower calf and longer dress socks cover more leg.",
      "For a formal outfit, repeat the trouser colour and sit down to check for a gap. Pack a dry pair on rainy days.",
      "sock crew no show",
    ],
  ],
};

const styles: Record<string, [string, string]> = {
  "smart-casual": [
    "Everyday",
    "Mix one tidy piece, such as chinos, with something relaxed like a tee or sneakers.",
  ],
  "old-money": [
    "Tailored",
    "Traditional leisurewear uses soft collars, pale neutrals and simple leather shoes.",
  ],
  streetwear: [
    "Street",
    "Roomy shapes, practical pockets and sneakers draw from everyday city and skate clothing.",
  ],
  "business-casual": [
    "Tailored",
    "A collared shirt and neat trousers work together without a matching suit.",
  ],
  "date-night": [
    "Occasion",
    "Choose one detail that stands out at the venue, such as a dark shirt with a clean collar.",
  ],
  "indian-ethnic": [
    "Occasion",
    "A kurta creates a long line over its lower half. Start with the occasion and local dress customs.",
  ],
  minimalist: [
    "Everyday",
    "Simple shapes and a short colour palette put the focus on fit and finish.",
  ],
  "quiet-luxury": [
    "Tailored",
    "Subtle colours and fine texture put fabric and tailoring ahead of visible logos.",
  ],
  "summer-fashion": [
    "Seasonal",
    "Airy fabrics and room around the body help on a hot afternoon.",
  ],
  "oversized-fashion": [
    "Street",
    "Wider sleeves and dropped shoulders give volume while the hem stays controlled.",
  ],
  formal: [
    "Tailored",
    "Structured shirts, tailored trousers and polished shoes form a crisp outline.",
  ],
  "korean-fashion": [
    "Street",
    "This example pairs a clean, boxy top with roomy trousers for a soft, long outline.",
  ],
  "winter-fashion": [
    "Seasonal",
    "Removable layers let you adjust between cold mornings and warm interiors.",
  ],
  athleisure: [
    "Everyday",
    "Sports fabrics and athletic shoes are worn as everyday separates.",
  ],
  vintage: [
    "Retro",
    "Details from earlier decades, such as retro stripes or washed denim, set the mood.",
  ],
  "wedding-fashion": [
    "Occasion",
    "Start with the invitation and the time of day. Adjust fabric, detail and footwear for the ceremony.",
  ],
  monochrome: [
    "Everyday",
    "Use a single colour family, with texture or a change in shade to separate pieces.",
  ],
  "college-casual": [
    "Everyday",
    "Practical, washable clothes and comfortable shoes suit long days on campus.",
  ],
  classic: [
    "Tailored",
    "Familiar proportions, a tucked shirt and simple leather shoes work across seasons.",
  ],
  "old-school": [
    "Retro",
    "Bring earlier everyday sportswear into a modern outfit with cuffed trousers, denim and retro trainers.",
  ],
  preppy: [
    "Tailored",
    "College sportswear meets tailoring through polo collars, blazers, chinos and loafers.",
  ],
  rugged: [
    "Everyday",
    "Work jackets, sturdy denim and boots give this practical style its weight and texture.",
  ],
  grunge: [
    "Street",
    "Faded colours, relaxed denim and heavier shoes recall the alternative music scene of the 1990s.",
  ],
  bohemian: [
    "Everyday",
    "Loose natural textures, open collars and handmade details create an easy, flowing shape.",
  ],
  "indo-western": [
    "Occasion",
    "Combine an Indian garment with a western piece, such as a kurta set with low sneakers.",
  ],
  y2k: [
    "Retro",
    "Early 2000s styling brings together wide denim, sporty trainers and a touch of shiny metal.",
  ],
  techwear: [
    "Street",
    "Utility pockets, adjustable layers and technical fabrics balance movement and weather protection.",
  ],
};
export const topics: Topic[] = [
  ...styleRecords.map((r): Topic => ({
    family: "styles",
    key: r.slug,
    title: r.style,
    group: styles[r.slug][0],
    cue: styles[r.slug][1],
    tip: r.description,
    aliases: r.occasion + " " + r.season,
    matches: [],
    guide: r.guideId,
    look: r.id,
  })),
  ...Object.entries(entries).flatMap(([family, list]) =>
    list.map(
      ([key, title, group, cue, tip, aliases = "", ids = ""]): Topic => ({
        family: family as Family,
        key,
        title,
        group,
        cue,
        tip,
        aliases,
        matches: ids
          .split(" ")
          .filter(Boolean)
          .map((x) => (/^\d+$/.test(x) ? "product-" + x : x)),
      }),
    ),
  ),
];
export const tag = (t: Topic) => t.family + "-" + t.key;
export const pathFor = (t: Topic) => "categories/" + t.family + "/" + t.key;
export const fold = (q: string) => q.toLowerCase().replace(/[^a-z0-9]+/g, "");
export function findTopics(q: string, scope: Topic[] = topics) {
  const term = fold(q);
  if (!term) return q.trim() ? [] : scope;
  const terms = q.toLowerCase().split(/\s+/).map(fold).filter(Boolean);
  const score = (t: Topic) => {
    const title = fold(t.title),
      name = fold(t.family);
    if (title === term) return 0;
    if (title.startsWith(term) || name === term) return 1;
    const text = fold([t.title, t.family, t.group, t.aliases].join(" "));
    if (text.includes(term) || terms.every((v) => text.includes(v))) return 2;
    if (terms.every((v) => (text + fold(t.cue + " " + t.tip)).includes(v)))
      return 3;
    return 4;
  };
  return scope
    .map((t) => ({ t, n: score(t) }))
    .filter((x) => x.n < 4)
    .sort((a, b) => a.n - b.n)
    .map((x) => x.t);
}
type Tagged = { id: string; topics?: string[] };
export const linked = (r: Tagged, t: Topic) =>
  r.topics?.includes(tag(t)) ?? t.matches.includes(r.id);
export const tagsFor = (r: Tagged) =>
  topics.filter((t) => linked(r, t)).map(tag);
export function completeProduct(r: {
  kind: string;
  price: number;
  url: string;
  brand: string;
  cat: string;
  slot: string;
}) {
  return (
    r.kind !== "product" ||
    (r.price > 0 &&
      /^https:\/\//i.test(r.url) &&
      !!r.brand &&
      !!r.cat &&
      !!r.slot)
  );
}
