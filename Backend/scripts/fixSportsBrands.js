import "dotenv/config";
import mongoose from "mongoose";
import Product from "../models/Product.js";

const SPORTS_BRAND_RULES = [
  {
    match: /cricket helmet/i,
    brand: "Masuri",
    name: "Masuri C-Line Titanium Cricket Helmet",
  },
  {
    match: /cricket ball/i,
    brand: "Kookaburra",
    name: "Kookaburra Turf Leather Cricket Ball",
  },
  {
    match: /cricket bat/i,
    brand: "SG",
    name: "SG Sunny Tonny English Willow Cricket Bat",
  },
  {
    match: /cricket wicket/i,
    brand: "Slazenger",
    name: "Slazenger Pro Wooden Cricket Stumps Set",
  },
  {
    match: /football|soccer/i,
    brand: "Adidas",
    name: "Adidas Classic Match Football",
  },
  {
    match: /golf ball/i,
    brand: "Titleist",
    name: "Titleist Pro V1 Golf Ball",
  },
  {
    match: /shuttlecock/i,
    brand: "Yonex",
    name: "Yonex Aerosensa Feather Shuttlecock",
  },
  {
    match: /basketball rim/i,
    brand: "Spalding",
    name: "Spalding Heavy-Duty Basketball Rim & Net",
  },
  {
    match: /basketball/i,
    brand: "Wilson",
    name: "Wilson NBA Official Game Basketball",
  },
  {
    match: /tennis racket/i,
    brand: "Wilson",
    name: "Wilson Blade Pro Tennis Racket",
  },
  {
    match: /tennis ball/i,
    brand: "Wilson",
    name: "Wilson Championship Tennis Ball",
  },
  {
    match: /baseball glove/i,
    brand: "Rawlings",
    name: "Rawlings Heart of the Hide Baseball Glove",
  },
  {
    match: /baseball/i,
    brand: "Rawlings",
    name: "Rawlings Official League Baseball",
  },
  {
    match: /american football/i,
    brand: "Wilson",
    name: "Wilson GST Leather American Football",
  },
  {
    match: /volleyball/i,
    brand: "Mikasa",
    name: "Mikasa V200W Pro Volleyball",
  },
];

async function run() {
  await mongoose.connect(process.env.MONGO_URI);

  // 1. Remove sports gear that leaked into Men's Activewear
  const gearPattern =
    /helmet|cricket|football|golf|shuttlecock|basketball|tennis|baseball|volleyball/i;
  const removed = await Product.collection.deleteMany({
    category: "Men's Activewear",
    name: gearPattern,
  });
  console.log(`Removed ${removed.deletedCount} sports gear duplicates from Men's Activewear.`);

  // 2. Update Sports items with real brands & names
  const sportsItems = await Product.collection
    .find({ category: "Sports" })
    .toArray();

  let updated = 0;
  for (const item of sportsItems) {
    const rule = SPORTS_BRAND_RULES.find((r) => r.match.test(item.name || ""));
    if (!rule) continue;

    await Product.collection.updateOne(
      { _id: item._id },
      {
        $set: {
          brand: rule.brand,
          name: rule.name,
          gender: "Unisex",
          description: `${rule.brand} ${rule.name} — official match & training gear.`,
        },
      }
    );
    updated++;
  }

  console.log(`Updated ${updated} Sports items with real brands (Masuri, Kookaburra, SG, Adidas, etc.).`);
  await mongoose.disconnect();
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
