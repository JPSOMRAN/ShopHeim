import "dotenv/config";
import mongoose from "mongoose";
import Product from "../models/Product.js";

const TARGET_PER_SECTION = 25;
const MAX_PER_IMAGE = 2;

const SECTIONS = [
  {
    category: "Ethnic Wear",
    gender: "Men",
    endpoints: ["https://dummyjson.com/products/category/mens-shirts"],
    minPrice: 999,
    maxPrice: 3999,
  },
  {
    category: "Casual Wear",
    gender: "Men",
    endpoints: ["https://dummyjson.com/products/category/mens-shirts"],
    minPrice: 599,
    maxPrice: 2499,
  },
  {
    category: "Men's Activewear",
    gender: "Men",
    endpoints: [
      "https://dummyjson.com/products/category/mens-shirts",
      "https://dummyjson.com/products/category/sports-accessories",
    ],
    minPrice: 699,
    maxPrice: 2999,
  },
  {
    category: "Women's Activewear",
    gender: "Women",
    endpoints: ["https://dummyjson.com/products/category/tops"],
    minPrice: 699,
    maxPrice: 2799,
  },
  {
    category: "Western Wear",
    gender: "Women",
    endpoints: [
      "https://dummyjson.com/products/category/womens-dresses",
      "https://dummyjson.com/products/category/tops",
    ],
    minPrice: 899,
    maxPrice: 3499,
  },
  {
    category: "Sports",
    gender: "Unisex",
    endpoints: ["https://dummyjson.com/products/category/sports-accessories"],
    minPrice: 799,
    maxPrice: 3299,
  },
  {
    category: "Loungewear",
    gender: "Men",
    endpoints: ["https://dummyjson.com/products/category/mens-shirts"],
    minPrice: 499,
    maxPrice: 1899,
  },
  {
    category: "Innerwear",
    gender: "Men",
    endpoints: ["https://dummyjson.com/products/category/mens-shirts"],
    minPrice: 299,
    maxPrice: 1499,
  },
  {
    category: "Watches",
    gender: "Men",
    endpoints: ["https://dummyjson.com/products/category/mens-watches"],
    minPrice: 1499,
    maxPrice: 6999,
  },
  {
    category: "Grooming",
    gender: "Men",
    endpoints: [
      "https://dummyjson.com/products/category/fragrances",
      "https://dummyjson.com/products/category/skin-care",
    ],
    minPrice: 299,
    maxPrice: 1999,
  },
  {
    category: "Beauty & Makeup",
    gender: "Women",
    endpoints: [
      "https://dummyjson.com/products/category/beauty",
      "https://dummyjson.com/products/category/skin-care",
    ],
    minPrice: 249,
    maxPrice: 1599,
  },
  {
    category: "Footwear",
    gender: "Men",
    endpoints: ["https://dummyjson.com/products/category/mens-shoes"],
    minPrice: 999,
    maxPrice: 4999,
  },
];

async function fetchRawProducts(urls) {
  const items = [];
  for (const url of urls) {
    try {
      const res = await fetch(`${url}?limit=100`);
      if (!res.ok) continue;
      const data = await res.json();
      for (const p of data.products || []) {
        const img = p.thumbnail || p.images?.[0];
        if (!p.title || !img) continue;
        items.push({
          title: p.title.trim(),
          brand: (p.brand || "ShopHeim").trim(),
          description: (p.description || "").trim(),
          price: p.price,
          rating: p.rating,
          image: img,
          images: Array.isArray(p.images) && p.images.length ? p.images : [img],
        });
      }
    } catch {
      // ignore transient network errors
    }
  }
  return items;
}

function mapPrice(min, max, index) {
  const span = Math.max(100, max - min);
  const raw = min + ((index * 197) % span);
  return Math.round(raw / 50) * 50 - 1;
}

async function run() {
  await mongoose.connect(process.env.MONGO_URI);

  const imageUsage = new Map();
  const seenKeys = new Set();
  let insertedOrMatched = 0;

  for (const section of SECTIONS) {
    const rawItems = await fetchRawProducts(section.endpoints);
    let addedForSection = 0;

    for (let i = 0; i < rawItems.length && addedForSection < TARGET_PER_SECTION; i++) {
      const item = rawItems[i];
      const usedCount = imageUsage.get(item.image) || 0;
      if (usedCount >= MAX_PER_IMAGE) continue;

      const key = `${section.category}::${item.title.toLowerCase()}::${item.image}`;
      if (seenKeys.has(key)) continue;

      seenKeys.add(key);
      imageUsage.set(item.image, usedCount + 1);

      const price = mapPrice(section.minPrice, section.maxPrice, i + addedForSection);
      const originalPrice = Math.round(price * 1.45);

      await Product.updateOne(
        { name: item.title, category: section.category },
        {
          $setOnInsert: {
            name: item.title,
            brand: item.brand,
            category: section.category,
            gender: section.gender,
            price,
            originalPrice,
            rating: Number((item.rating || 4.3).toFixed(1)),
            numReviews: 120 + addedForSection * 18,
            image: item.image,
            images: item.images,
            description:
              item.description || `${item.brand} ${item.title} in ${section.category}.`,
            countInStock: 20,
            source: "dummyjson-real",
          },
        },
        { upsert: true }
      );

      addedForSection++;
      insertedOrMatched++;
    }

    console.log(`${section.category}: processed ${addedForSection} real items`);
  }

  console.log(`Done. Total processed: ${insertedOrMatched}`);
  await mongoose.disconnect();
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
