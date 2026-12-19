// Shared WWL Sanctioned Tasting Event data (2026-27 season) — SINGLE SOURCE.
// This is the one place event/expression data lives. It is consumed by BOTH:
//   - the landing page's "Event Details" dialog + season list (the shim in
//     landing-src/shim.txt loads this file at runtime and adapts it), and
//   - the premium portal (portal.html), where tasters build a personal catalog.
// Edit event names/dates/specs here only; no rebuild is needed for the portal,
// and `build-landing.ps1` is only needed if you change the shim itself.
// `msrp` (optional) is the bottle price the portal uses to score a tasting in a
// taster's EU when they didn't enter one; without it the portal falls back to
// the matching xRBEU Catalog row.
// `time` (optional, e.g. "1pm CT") is appended to the date as " @ <time>" on the
// landing page's next-event box and Event Details dialog.
// `img` (optional) is a bottle photo URL; the portal's My Catalog shows it for
// tastings of that expression (before trying the xRBEU Catalog or an image search).
// `abbr` is the short code written on the event's sample vials (e.g. OAB for
// Over A Barrel); the landing page shows it in an upcoming event's dialog.
// `card` / `cardNote` (Whiskey Tarot) are the tarot card that stands in for the
// bottle; an upcoming event's dialog shows the card instead of the bottle name.
// `halftime: true` marks an extra pour served between rounds (the Optional
// Halftime Palate Cleanser); the dialog lists it last, labelled as such.
// `firstRound` / `finalRound` (optional, 1-4) are an expression's group ranking
// in each round; once set they show as "First Round: 2nd" etc. in the dialog.
window.WWL_EVENTS = [
  {
    name: "Wheated Whispers", abbr: "WW", date: "2026-10-18", time: "1pm CT",
    tag: "The subtler side of sipping, featuring distilling’s softer grain.",
    expressions: [
      { name: "Old Fitzgerald Bottled-in-Bond 7 Year Old Bourbon", category: "Kentucky Straight Bourbon (wheated)", mashbill: "68% corn / 20% wheat / 12% malted barley", age: "7 years", proof: "100", firstRound: 3, finalRound: 3, img: "https://www.totalwine.com/dynamic/x1000,sq/images/2126266799/2126266799-1-fr.png" },
      { name: "Ben Holladay 6 Year Soft Red Wheat Rickhouse Proof Straight Bourbon Whiskey", category: "Missouri Straight Bourbon (wheated)", mashbill: "73% corn / 15% wheat / 12% malted barley", age: "6 years", proof: "123.3", firstRound: 1, finalRound: 2, img: "https://unwindbottleshop.com/cdn/shop/files/BenHolladayBourbonRickhouseProof750ml_9f2f1d46-a762-4f64-8ff8-74a00353e3d5.png?v=1733886744" },
      { name: "Weller Special Reserve", category: "Kentucky Straight Bourbon (wheated)", mashbill: "Wheated; Buffalo Trace recipe, exact percentages undisclosed", age: "No age statement", proof: "90", firstRound: 4, finalRound: 4, img: "https://woodencork.com/cdn/shop/products/weller-special-reserve.png?v=1675959104" },
      { name: "Green River Full Proof Wheated Bourbon", category: "Kentucky Straight Bourbon (wheated)", mashbill: "70% corn / 21% wheat / 9% malted barley", age: "No age statement (aged 5-7 years)", proof: "109.3", firstRound: 2, finalRound: 1, img: "https://greenriverwhiskey.com/wp-content/uploads/2026/02/WFP_2-1-scaled.jpg" }
    ],
    pairing: "guides/wheated-whispers-food-pairing-guide.pdf"
  },
  {
    name: "Over A Barrel", abbr: "OAB", date: "2026-12-06", time: "1pm CT",
    tag: "How different oak species transform the taste of whiskey.",
    expressions: [
      { name: "Stillman’s Sonder 10 Year Straight Bourbon Whiskey", category: "Straight Bourbon (MGP-distilled; finished and bottled in Wisconsin)", mashbill: "Blend of MGP bourbon mashbills; exact percentages undisclosed", age: "10 years", proof: "94", barrel: "Andean oak (Quercus humboldtii)", firstRound: 4, finalRound: 4, img: "https://images.squarespace-cdn.com/content/v1/685d5b6c30fd1a6b6c67504f/d9b57c03-82d6-47bc-8a42-da2d9cab66a3/StillmansSonder_Bourbon_BottleandGlencairn_RickhouseTopView_April2026.jpeg" },
      { name: "Old Charter Oak Finest Oak Kentucky Straight Bourbon Whiskey", msrp: 149.99, category: "Kentucky Straight Bourbon", mashbill: "Buffalo Trace Mash Bill #1 (low-rye); exact percentages undisclosed", age: "No age statement", proof: "95", barrel: "Air-seasoned American white oak (Quercus alba) from Canton Cooperage", firstRound: 3, finalRound: 3, img: "https://cms.buffalotracedistillery.com/wp-content/uploads/2025/12/OLD_CHARTER_FINEST_OAK_BOTTLE.png" },
      { name: "Heaven Hill Grain to Glass Chinquapin LE Wheated Bourbon Whiskey", category: "Kentucky Straight Bourbon (wheated)", mashbill: "52% corn / 35% wheat / 13% malted barley", age: "7 years", proof: "105", barrel: "Chinquapin oak (Quercus muehlenbergii) from Independent Stave Company", firstRound: 2, finalRound: 2, img: "https://www.missionliquor.com/cdn/shop/files/Heaven-Hill-Grain-to-Glass-Chinquapin-Oak-Straight-Wheated-Bourbon-Whiskey-700ml.jpg?v=1762970428" },
      { name: "Found North Cask Strength Single Barrel, Season 4 French Oak", category: "Canadian Whisky (single barrel, cask strength)", mashbill: "71% corn / 29% wheat", age: "8 years (blend of 8- to 21-year components)", proof: "117.5", barrel: "Ex-bourbon casks, new American Oak, and French Oak toasting fuel by Kelvin Cooperage", firstRound: 1, finalRound: 1, img: "https://dewinespot.co/cdn/shop/files/PB_Found-North_Single-Barrel_Cask-Strength_White-BG_2983x2983_79167715-9ea7-4b6b-975c-2808602701a1.jpg?v=1733854673" },
      { name: "Coursey's Folly Nano-Batch No. 1 - Oaky Oak", halftime: true, category: "Double-oaked blend of bourbons and ryes", mashbill: "69% corn / 21% rye / 10% malted barley", age: "No age statement (blend of commercially available bourbons and ryes)", proof: "101.3", barrel: "5-liter new American charred barrel (Quercus alba) from Eden Mill Distillery", img: "https://jamescoursey1066.github.io/wwl-whiskey-journal/rbeu-catalog/_images_/courseys-folly-oaky-oak.png" }
    ],
    pairing: "guides/over-a-barrel-food-pairing-guide.pdf"
  },
  {
    name: "Against The Grain", abbr: "ATG", date: "2027-02-07", time: "1pm CT",
    tag: "A deep dive into non-traditional mashbills.",
    expressions: [
      { name: "Koval Millet Whiskey", msrp: 52.99, category: "Millet Whiskey (single barrel)", mashbill: "100% millet", age: "No age statement", proof: "80", img: "https://flaviar.com/cdn/shop/files/2018070411_koval_millet_single_barrel_whiskey_original_68c8e0f2-59e9-4de7-a905-e14b4a60afa2.png?v=1761195690" },
      { name: "Dettling Single Barrel Cask Strength", msrp: 99.99, category: "Alabama Straight Bourbon (single barrel, cask strength)", mashbill: "70% corn / 15% rye / 12% oats / 3% specialty malted grains", age: "51 months (4 years, 3 months)", proof: "110.4", img: "https://seelbachs.com/cdn/shop/files/DSCF2869_no.jpg?v=1715428908" },
      { name: "Middle West Dark Pumpernickel Cask Strength Straight Rye Whiskey", msrp: 69.99, category: "Ohio Straight Rye (cask strength)", mashbill: "80% dark pumpernickel rye / 10% yellow corn / 5% soft red winter wheat / 5% two-row barley", age: "4 years (minimum)", proof: "125.3", img: "https://www.thebarreltap.com/cdn/shop/files/Middle_West_Spirits_Cask_Strength_Dark_Pumpernickel_Rye_Whiskey.webp?v=1767735292" },
      { name: "Wiscy City Solo Cask 10 Year", category: "Straight Bourbon (single barrel, double oaked; bottled in Wisconsin)", mashbill: "75% corn / 21% sorghum / 4% malted barley", age: "10 years", proof: "112.4", img: "_images_/Wiscy City Solo 10.jpg" }
    ]
  },
  {
    name: "Whiskey Tarot", abbr: "Tarot", date: "2027-04-11", time: "1pm CT",
    tag: "Semi-blind tasting event: drawing four cards from the Deck of Drams.",
    expressions: [
      { name: "Jypsi Legacy Batch 001 Blended Whiskey", card: "The Magician", cardNote: "card I of the Major Arcana — mastery, manifestation, and the alchemical art of blending raw elements into something transcendent", msrp: 181.99, category: "", mashbill: "", age: "", proof: "", img: "https://woodencork.com/cdn/shop/products/BuyWhiskeyJYPSIBatch1TheJourneyOnline.jpg?v=1686184427" },
      { name: "Widow Jane Lucky 13 Small Batch Bourbon", card: "Death", cardNote: "card XIII of the Major Arcana — transformation, endings that become beginnings, the rebirth on the other side of the cycle", msrp: 119.99, category: "", mashbill: "", age: "", proof: "", img: "https://woodencork.com/cdn/shop/products/BuyWidowJaneLucky132023Online.jpg?v=1696383011" },
      { name: "Bowman Brothers Small Batch", card: "The Hierophant", cardNote: "card V of the Major Arcana — tradition, structure, and time-honored craft passed down through established institutions", msrp: 34.99, category: "", mashbill: "", age: "", proof: "", img: "https://www.blackwellswines.com/cdn/shop/files/Bowman_Brothers_Small_Batch_Bourbon_Whiskey_600x.heic?v=1745279651&format=jpg" },
      { name: "Still Austin Straight Bourbon Whiskey", card: "The Fool", cardNote: "card of youthful creativity, fresh perspective, and fearless experimentation", msrp: 42.99, category: "", mashbill: "", age: "", proof: "", img: "https://shop.stillaustin.com/cdn/shop/files/Website-Shop-Bottle-musician.webp?v=1718914739&width=764" }
    ]
  },
  {
    name: "Full-Proof", abbr: "FP", date: "2027-06-06", time: "1pm CT",
    tag: "Exploring how ABV affects our experience of the spirit.",
    expressions: [
      { name: "Basil Hayden Kentucky Straight Bourbon", msrp: 41.99, category: "Kentucky Straight Bourbon (high-rye)", mashbill: "63% corn / 27% rye / 10% malted barley", age: "No age statement", proof: "80", img: "https://woodencork.com/cdn/shop/products/00080686012405_C1N1_en-US0426_s01-US0426_s01.jpg?v=1679426543" },
      { name: "Heaven Hill Bottled in Bond", msrp: 49.99, category: "Kentucky Straight Bourbon (bottled-in-bond)", mashbill: "78% corn / 10% rye / 12% malted barley", age: "7 years", proof: "100", img: "https://sipwhiskey.com/cdn/shop/products/Buy_Heaven_Hill_Bottled_In_Bond_7_Year_Old_Online.jpg?v=1569331054" },
      { name: "New Riff Single Barrel 6 Year Old Kentucky Straight Bourbon", msrp: 59.99, category: "Kentucky Straight Bourbon (single barrel, barrel proof)", mashbill: "65% corn / 30% rye / 5% malted barley", age: "6 years", proof: "117.4", img: "https://cdn.shopify.com/s/files/1/0714/6559/9262/files/NRD_SINGLE_BARREL_4YR_GEN_SKU_FRONT_1_1_c3525d66-9e23-4405-a65d-a6fe93dc7ee0.png?v=1770823168" },
      { name: "Rare Character Single Barrel Series American Light Whiskey Barrel No. 20L-518", msrp: 139.99, category: "American Light Whiskey (single barrel; distilled in Indiana)", mashbill: "99% corn / 1% malted barley", age: "20 years, 11 months", proof: "142.1", img: "https://cdn.shopify.com/s/files/1/0680/1024/6313/files/RareCharacterLiquorBarnSingleBarrel20L-54020YearAmericanLightWhiskey750ML_x_dab9d4ef-8ec9-4eb7-b554-ac53bd7012b1.webp?v=1770169096" }
    ]
  },
  {
    name: "Double-Blind Experiment", abbr: "DBE", date: "2027-08-08", time: "1pm CT",
    tag: "WWL’s first true-blind tasting event, featuring four expressions from Buffalo Trace.",
    expressions: [
      { name: "Eagle Rare 10 Year Bourbon (2025, Japanese Export)", category: "Kentucky Straight Bourbon", mashbill: "Buffalo Trace Mash Bill #1 (low-rye); exact percentages undisclosed", age: "10 years", proof: "90", img: "https://cdn.shopify.com/s/files/1/0808/6326/5050/files/Eagle-Rare-10-Year-Old-Kentucky-Straight-Bourbon-Whiskey-Shadow_2cd2db20-0b7c-4f16-b7cf-879d670c3494.png?v=1769078680" },
      { name: "Buffalo Trace", category: "Kentucky Straight Bourbon", mashbill: "Buffalo Trace Mash Bill #1 (low-rye); exact percentages undisclosed", age: "No age statement", proof: "90", img: "https://cdn.shopify.com/s/files/1/0808/6326/5050/files/201704188_buffalo_trace_shadow_original.png?v=1769078727" },
      { name: "Colonel E.H. Taylor Small Batch Bourbon (2025)", category: "Kentucky Straight Bourbon (bottled-in-bond)", mashbill: "Buffalo Trace Mash Bill #1 (low-rye); exact percentages undisclosed", age: "No age statement (4 years minimum, per bottled-in-bond rules)", proof: "100", img: "https://cms.buffalotracedistillery.com/wp-content/uploads/2025/11/E.H.TAYLOR_SMALL_BATCH_BOTTLE.png" },
      { name: "Benchmark Bonded Bourbon", msrp: 19.99, category: "Kentucky Straight Bourbon (bottled-in-bond)", mashbill: "Buffalo Trace Mash Bill #1 (low-rye); exact percentages undisclosed", age: "4 years", proof: "100", img: "https://seelbachs.com/cdn/shop/files/benchmark-bonded-kentucky-straight-bourbon-whiskey-std-d29f05b22b99-f23c1.jpg?v=1790954387" }
    ]
  }
];
