import "dotenv/config";
import mongoose from "mongoose";
import Product from "../models/Product.js";

const ITEMS_PER_SECTION = 25;

const SECTIONS = [
  {
    category: "Ethnic Wear",
    gender: "Men",
    brands: ["Manyavar", "Fabindia", "Peter England", "Raymond", "Louis Philippe", "Tasva"],
    adjectives: ["Embroidered", "Silk Blend", "Festive", "Cotton", "Printed", "Classic"],
    nouns: ["Kurta Set", "Sherwani", "Nehru Jacket", "Pathani Suit", "Short Kurta", "Bandhgala"],
    endpoints: ["https://dummyjson.com/products/category/mens-shirts"],
    minPrice: 999,
    maxPrice: 3999,
  },
  {
    category: "Casual Wear",
    gender: "Men",
    brands: ["Levis", "ZARA", "H&M", "Wrogn", "U.S. Polo Assn.", "Roadster"],
    adjectives: ["Slim Fit", "Checked", "Cotton", "Oversized", "Relaxed", "Printed"],
    nouns: ["Casual Shirt", "Denim Jacket", "Chino Trouser", "Graphic Tee", "Polo T-Shirt", "Cargo Pant"],
    endpoints: ["https://dummyjson.com/products/category/mens-shirts"],
    minPrice: 599,
    maxPrice: 2499,
  },
  {
    category: "Men's Activewear",
    gender: "Men",
    brands: ["Nike", "Adidas", "Puma", "Under Armour", "HRX", "Reebok"],
    adjectives: ["Dry-Fit", "Compression", "Performance", "Breathable", "Quick-Dry", "Training"],
    nouns: ["Gym T-Shirt", "Track Pant", "Running Shorts", "Training Hoodie", "Athletic Tank", "Warmup Jacket"],
    endpoints: ["https://dummyjson.com/products/category/mens-shirts"],
    minPrice: 699,
    maxPrice: 2999,
  },
  {
    category: "Women's Activewear",
    gender: "Women",
    brands: ["Nike", "Adidas", "Puma", "HRX", "Reebok", "Cultsport"],
    adjectives: ["High-Waist", "Seamless", "Stretch", "Moisture-Wicking", "Yoga", "Studio"],
    nouns: ["Sports Bra", "Leggings", "Workout Top", "Running Shorts", "Track Jacket", "Training Tee"],
    endpoints: ["https://dummyjson.com/products/category/tops"],
    minPrice: 699,
    maxPrice: 2799,
  },
  {
    category: "Western Wear",
    gender: "Women",
    brands: ["ZARA", "H&M", "Vero Moda", "Only", "Mango", "Forever 21"],
    adjectives: ["Tailored", "Pleated", "Satin", "High-Rise", "Bodycon", "Belted"],
    nouns: ["Blazer", "Midi Dress", "Wide-Leg Jeans", "Crop Top", "Wrap Skirt", "Jumpsuit"],
    endpoints: ["https://dummyjson.com/products/category/womens-dresses", "https://dummyjson.com/products/category/tops"],
    minPrice: 899,
    maxPrice: 3499,
  },
  {
    category: "Sports",
    gender: "Unisex",
    brands: ["Adidas", "Nike", "Puma", "ASICS", "Nivia", "SG"],
    adjectives: ["Pro Match", "Team Edition", "AeroFit", "Lightweight", "Cricket", "Athletic"],
    nouns: ["Bat", "Ball", "Gloves", "Helmet", "Training Kit", "Stumps"],
    endpoints: ["https://dummyjson.com/products/category/sports-accessories"],
    minPrice: 799,
    maxPrice: 3299,
  },
  {
    category: "Loungewear",
    gender: "Men",
    brands: ["Jockey", "Marks & Spencer", "H&M", "Uniqlo", "Jack & Jones", "Van Heusen"],
    adjectives: ["Soft Cotton", "Relaxed Fit", "Fleece", "Everyday", "Cozy", "Breathable"],
    nouns: ["Pyjama Set", "Joggers", "Lounge Tee", "Night Suit", "Sweatshirt", "Shorts Set"],
    endpoints: ["https://dummyjson.com/products/category/mens-shirts"],
    minPrice: 499,
    maxPrice: 1899,
  },
  {
    category: "Innerwear",
    gender: "Men",
    brands: ["Calvin Klein", "Jockey", "Van Heusen", "Tommy Hilfiger", "U.S. Polo Assn.", "Lux Cozi"],
    adjectives: ["Combed Cotton", "Microfiber", "Seamless", "Tagless", "Ultra-Soft", "Stretch"],
    nouns: ["Boxer Briefs", "Trunks", "Cotton Vest", "Pack of 3 Briefs", "Thermal Top", "Gym Vest"],
    endpoints: ["https://dummyjson.com/products/category/mens-shirts"],
    minPrice: 299,
    maxPrice: 1499,
  },
  {
    category: "Watches",
    gender: "Men",
    brands: ["Fossil", "Titan", "Casio", "Timex", "Daniel Wellington", "Seiko"],
    adjectives: ["Chronograph", "Leather Strap", "Minimalist", "Analog", "Water-Resistant", "Stainless Steel"],
    nouns: ["Wrist Watch", "Dress Watch", "Quartz Watch", "Sport Watch", "Classic Watch", "Edition Watch"],
    endpoints: ["https://dummyjson.com/products/category/mens-watches"],
    minPrice: 1499,
    maxPrice: 6999,
  },
  {
    category: "Grooming",
    gender: "Men",
    brands: ["Beardo", "The Man Company", "Nivea Men", "Gillette", "Philips", "Bombay Shaving Co."],
    adjectives: ["Charcoal", "Daily", "Hydrating", "Refresh", "Pro", "Essential"],
    nouns: ["Face Wash", "Beard Oil", "Trimmer Kit", "Shaving Foam", "Grooming Combo", "Eau De Parfum"],
    endpoints: ["https://dummyjson.com/products/category/fragrances"],
    minPrice: 299,
    maxPrice: 1999,
  },
  {
    category: "Beauty & Makeup",
    gender: "Women",
    brands: ["Maybelline", "Lakme", "L'Oreal Paris", "Nykaa", "Minimalist", "Plum"],
    adjectives: ["Vitamin C", "Matte Finish", "Hydrating", "SPF 50", "Long-Wear", "Glow"],
    nouns: ["Face Serum", "Liquid Lipstick", "Sunscreen", "Foundation", "Moisturizer", "Mascara"],
    endpoints: ["https://dummyjson.com/products/category/beauty", "https://dummyjson.com/products/category/skin-care"],
    minPrice: 249,
    maxPrice: 1599,
  },
  {
    category: "Footwear",
    gender: "Men",
    brands: ["Nike", "Adidas", "Puma", "Woodland", "Red Tape", "Skechers"],
    adjectives: ["Running", "Casual", "High-Top", "Air Cushion", "Leather", "Slip-On"],
    nouns: ["Sneakers", "Sports Shoes", "Loafers", "Walking Shoes", "Training Shoes", "Boots"],
    endpoints: ["https://dummyjson.com/products/category/mens-shoes"],
    minPrice: 999,
    maxPrice: 4999,
  },
];

async function fetchPool(urls) {
  const images = [];
  for (const url of urls) {
    try {
      const res = await fetch(url);
      if (!res.ok) continue;
      const data = await res.json();
      for (const p of data.products || []) {
        if (p.thumbnail) images.push(p.thumbnail);
        if (Array.isArray(p.images) && p.images[0]) images.push(p.images[0]);
      }
    } catch {
      // skip if one endpoint times out
    }
  }
  return [...new Set(images)];
}

function priceInRange(min, max, seed) {
  const step = Math.round((min + ((seed * 37) % Math.max(100, max - min))) / 100) * 100;
  return Math.max(min, step - 1);
}

async function run() {
  await mongoose.connect(process.env.MONGO_URI);

  let totalUpserted = 0;

  for (const section of SECTIONS) {
    const imagePool = await fetchPool(section.endpoints);
    if (imagePool.length === 0) {
      console.log(`Skipped ${section.category} (no images fetched)`);
      continue;
    }

    for (let i = 0; i < ITEMS_PER_SECTION; i++) {
      const brand = section.brands[i % section.brands.length];
      const adj = section.adjectives[i % section.adjectives.length];
      const noun = section.nouns[Math.floor(i / section.brands.length) % section.nouns.length];
      const name = `${adj} ${noun} #${i + 1}`;
      const price = priceInRange(section.minPrice, section.maxPrice, i + 7);
      const originalPrice = Math.round(price * (1.35 + (i % 4) * 0.1));
      const img = imagePool[i % imagePool.length];

      await Product.updateOne(
        { name, brand, category: section.category },
        {
          $setOnInsert: {
            name,
            brand,
            category: section.category,
            gender: section.gender,
            price,
            originalPrice,
            rating: Number((4.0 + ((i * 3) % 9) / 10).toFixed(1)),
            numReviews: 120 + i * 35,
            image: img,
            images: [img],
            description: `${brand} ${adj} ${noun} in our ${section.category} collection.`,
            countInStock: 15 + (i % 30),
            source: "bulk-catalog",
          },
        },
        { upsert: true }
      );
      totalUpserted++;
    }
    console.log(`Seeded ${ITEMS_PER_SECTION} items for ${section.category}`);
  }

  console.log(`Done! Processed ${totalUpserted} products.`);
  await mongoose.disconnect();
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
