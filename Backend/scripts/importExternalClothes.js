import "dotenv/config";
import mongoose from "mongoose";
import Product from "../models/Product.js";

const ENDPOINTS = [
  { url: "https://dummyjson.com/products/category/womens-dresses", gender: "Women", category: "Dresses" },
  { url: "https://dummyjson.com/products/category/tops", gender: "Women", category: "Tops" },
  { url: "https://dummyjson.com/products/category/mens-shirts", gender: "Men", category: "Shirts" },
];

async function run() {
  await mongoose.connect(process.env.MONGO_URI);

  let upserted = 0;
  for (const ep of ENDPOINTS) {
    const res = await fetch(ep.url);
    const { products = [] } = await res.json();

    for (const item of products) {
      const inrPrice = Math.max(499, Math.round((item.price * 85) / 100) * 100 - 1);
      await Product.updateOne(
        { name: item.title, brand: item.brand || "ShopHeim Studio" },
        {
          $setOnInsert: {
            name: item.title,
            brand: item.brand || "ShopHeim Studio",
            category: ep.category,
            gender: ep.gender,
            price: inrPrice,
            originalPrice: Math.round(inrPrice * 1.4),
            rating: Number((item.rating || 4.4).toFixed(1)),
            numReviews: item.reviews?.length ? item.reviews.length * 120 : 480,
            image: item.thumbnail || item.images?.[0],
            images: item.images || [item.thumbnail],
            description: item.description,
            countInStock: item.stock || 25,
            source: "dummyjson",
          },
        },
        { upsert: true }
      );
      upserted++;
    }
  }

  console.log(`Processed ${upserted} external clothing items without overwriting existing seeded products.`);
  await mongoose.disconnect();
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
