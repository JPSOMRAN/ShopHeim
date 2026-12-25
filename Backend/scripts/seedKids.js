// File: /workspaces/ShopHeim/Backend/scripts/seedKids.js
// Run from /workspaces/ShopHeim/Backend with: node scripts/seedKids.js

import dotenv from "dotenv";
import mongoose from "mongoose";
import Product from "../models/Product.js";

dotenv.config();

const kidsProducts = [
  // ================= BOYS (3–6 Yrs) =================
  {
    name: "Boys Graphic Cotton T-Shirt (3–6 Yrs)",
    brand: "H&M",
    category: "T-Shirts",
    gender: "Boys",
    image: "/products/boys/tshirt1.jpg",
    images: ["/products/boys/tshirt1.jpg"],
    description: "Soft breathable 100% cotton graphic tee designed for everyday play (ages 3–6).",
    price: 499,
    rating: 4.5,
    stock: 40,
  },
  {
    name: "Boys Elastic-Waist Denim Jeans (3–6 Yrs)",
    brand: "Levis",
    category: "Jeans",
    gender: "Boys",
    image: "/products/boys/jeans1.jpg",
    images: ["/products/boys/jeans1.jpg"],
    description: "Stretchable soft denim jeans with an easy elastic waistband for kids aged 3–6.",
    price: 799,
    rating: 4.6,
    stock: 35,
  },
  {
    name: "Boys Festive Kurta Pyjama Set (3–6 Yrs)",
    brand: "Van Heusen",
    category: "Ethnic Wear",
    gender: "Boys",
    image: "/products/boys/ethnic1.jpg",
    images: ["/products/boys/ethnic1.jpg"],
    description: "Lightweight cotton-blend festive kurta pyjama set for boys aged 3–6.",
    price: 999,
    rating: 4.7,
    stock: 25,
  },
  {
    name: "Boys Velcro Running Sneakers (3–6 Yrs)",
    brand: "Puma",
    category: "Sneakers",
    gender: "Boys",
    image: "/products/boys/sneakers1.jpg",
    images: ["/products/boys/sneakers1.jpg"],
    description: "Cushioned lightweight sneakers with easy Velcro straps for boys aged 3–6.",
    price: 899,
    rating: 4.6,
    stock: 30,
  },

  // ================= BOYS (7–10 Yrs) =================
  {
    name: "Boys Colorblock Cotton Polo (7–10 Yrs)",
    brand: "ZARA",
    category: "T-Shirts",
    gender: "Boys",
    image: "/products/boys/polo1.jpg",
    images: ["/products/boys/polo1.jpg"],
    description: "Breathable piqué cotton colorblock polo t-shirt for boys aged 7–10.",
    price: 599,
    rating: 4.5,
    stock: 40,
  },
  {
    name: "Boys Regular Fit Cargo Pants (7–10 Yrs)",
    brand: "Wrogn",
    category: "Cargo Pants",
    gender: "Boys",
    image: "/products/boys/cargo1.jpg",
    images: ["/products/boys/cargo1.jpg"],
    description: "Durable multi-pocket cotton twill cargo pants tailored for boys aged 7–10.",
    price: 1099,
    rating: 4.4,
    stock: 30,
  },
  {
    name: "Boys Cricket Practice Jersey (7–10 Yrs)",
    brand: "Adidas",
    category: "Cricket Jerseys",
    gender: "Boys",
    image: "/products/boys/jersey1.jpg",
    images: ["/products/boys/jersey1.jpg"],
    description: "Sweat-wicking athletic cricket practice jersey for junior players aged 7–10.",
    price: 699,
    rating: 4.8,
    stock: 50,
  },
  {
    name: "Boys Lightweight Hooded Jacket (7–10 Yrs)",
    brand: "Nike",
    category: "Jackets",
    gender: "Boys",
    image: "/products/boys/jacket1.jpg",
    images: ["/products/boys/jacket1.jpg"],
    description: "Wind-resistant zip-up hooded jacket built for active boys aged 7–10.",
    price: 1299,
    rating: 4.6,
    stock: 25,
  },

  // ================= BOYS (11–15 Yrs) =================
  {
    name: "Boys Casual Checked Shirt (11–15 Yrs)",
    brand: "Louis Philippe",
    category: "Shirts",
    gender: "Boys",
    image: "/products/boys/shirt1.jpg",
    images: ["/products/boys/shirt1.jpg"],
    description: "Classic brushed cotton checked shirt for pre-teens and teens aged 11–15.",
    price: 899,
    rating: 4.5,
    stock: 35,
  },
  {
    name: "Boys Athletic Track Set (11–15 Yrs)",
    brand: "Nike",
    category: "Sportswear",
    gender: "Boys",
    image: "/products/boys/track1.jpg",
    images: ["/products/boys/track1.jpg"],
    description: "Breathable quick-dry training tee and track pant combo for boys aged 11–15.",
    price: 1499,
    rating: 4.7,
    stock: 30,
  },
  {
    name: "Boys Washed Denim Jacket (11–15 Yrs)",
    brand: "Levis",
    category: "Denim Jackets",
    gender: "Boys",
    image: "/products/boys/denim1.jpg",
    images: ["/products/boys/denim1.jpg"],
    description: "Mid-wash structured denim jacket with button cuffs for boys aged 11–15.",
    price: 1599,
    rating: 4.6,
    stock: 20,
  },
  {
    name: "Boys Junior Sports Shoes (11–15 Yrs)",
    brand: "Asics",
    category: "Sports Shoes",
    gender: "Boys",
    image: "/products/boys/shoes1.jpg",
    images: ["/products/boys/shoes1.jpg"],
    description: "Lightweight mesh running shoes with cushioned midsole for ages 11–15.",
    price: 1699,
    rating: 4.8,
    stock: 28,
  },

  // ================= GIRLS (3–6 Yrs) =================
  {
    name: "Girls Printed Cotton Top (3–6 Yrs)",
    brand: "H&M",
    category: "Tops",
    gender: "Girls",
    image: "/products/girls/top1.jpg",
    images: ["/products/girls/top1.jpg"],
    description: "Soft everyday printed cotton top tailored for girls aged 3–6.",
    price: 499,
    rating: 4.6,
    stock: 40,
  },
  {
    name: "Girls Festive Lehenga Set (3–6 Yrs)",
    brand: "ZARA",
    category: "Ethnic Wear",
    gender: "Girls",
    image: "/products/girls/ethnic1.jpg",
    images: ["/products/girls/ethnic1.jpg"],
    description: "Comfortable flared festive lehenga choli set with soft lining for ages 3–6.",
    price: 1199,
    rating: 4.8,
    stock: 20,
  },
  {
    name: "Girls Floral A-Line Skirt (3–6 Yrs)",
    brand: "H&M",
    category: "Skirts",
    gender: "Girls",
    image: "/products/girls/skirt1.jpg",
    images: ["/products/girls/skirt1.jpg"],
    description: "Lightweight floral A-line cotton skirt with elastic waist for ages 3–6.",
    price: 699,
    rating: 4.5,
    stock: 32,
  },
  {
    name: "Girls Cushioned Daily Sandals (3–6 Yrs)",
    brand: "Puma",
    category: "Sandals",
    gender: "Girls",
    image: "/products/girls/sandals1.jpg",
    images: ["/products/girls/sandals1.jpg"],
    description: "Flexible cushioned strap sandals designed for comfortable daily wear (ages 3–6).",
    price: 649,
    rating: 4.5,
    stock: 35,
  },

  // ================= GIRLS (7–10 Yrs) =================
  {
    name: "Girls Casual Graphic T-Shirt (7–10 Yrs)",
    brand: "ZARA",
    category: "T-Shirts",
    gender: "Girls",
    image: "/products/girls/tshirt1.jpg",
    images: ["/products/girls/tshirt1.jpg"],
    description: "Relaxed-fit breathable cotton graphic t-shirt for girls aged 7–10.",
    price: 549,
    rating: 4.6,
    stock: 40,
  },
  {
    name: "Girls Stretch Denim Jeans (7–10 Yrs)",
    brand: "Levis",
    category: "Jeans",
    gender: "Girls",
    image: "/products/girls/jeans1.jpg",
    images: ["/products/girls/jeans1.jpg"],
    description: "Soft stretch denim jeans with adjustable waist tabs for girls aged 7–10.",
    price: 949,
    rating: 4.5,
    stock: 30,
  },
  {
    name: "Girls Comfort Activewear Set (7–10 Yrs)",
    brand: "Adidas",
    category: "Sportswear",
    gender: "Girls",
    image: "/products/girls/active1.jpg",
    images: ["/products/girls/active1.jpg"],
    description: "Breathable sports tee and legging set made for active girls aged 7–10.",
    price: 1199,
    rating: 4.7,
    stock: 28,
  },
  {
    name: "Girls Classic Slip-On Sneakers (7–10 Yrs)",
    brand: "New Balance",
    category: "Sneakers",
    gender: "Girls",
    image: "/products/girls/sneakers1.jpg",
    images: ["/products/girls/sneakers1.jpg"],
    description: "Cushioned everyday slip-on sneakers with non-slip grip for ages 7–10.",
    price: 999,
    rating: 4.7,
    stock: 30,
  },

  // ================= GIRLS (11–15 Yrs) =================
  {
    name: "Girls Pleated Midi Skirt (11–15 Yrs)",
    brand: "ZARA",
    category: "Skirts",
    gender: "Girls",
    image: "/products/girls/skirt2.jpg",
    images: ["/products/girls/skirt2.jpg"],
    description: "Flowy pleated midi skirt with soft inner lining for girls aged 11–15.",
    price: 899,
    rating: 4.6,
    stock: 25,
  },
  {
    name: "Girls Embroidered Kurti Set (11–15 Yrs)",
    brand: "Van Heusen",
    category: "Ethnic Wear",
    gender: "Girls",
    image: "/products/girls/ethnic2.jpg",
    images: ["/products/girls/ethnic2.jpg"],
    description: "Breathable cotton embroidered kurti with matching palazzo for ages 11–15.",
    price: 1399,
    rating: 4.8,
    stock: 24,
  },
  {
    name: "Girls Cropped Denim Jacket (11–15 Yrs)",
    brand: "Levis",
    category: "Denim Jackets",
    gender: "Girls",
    image: "/products/girls/denim1.jpg",
    images: ["/products/girls/denim1.jpg"],
    description: "Everyday light-wash cropped denim jacket styled for ages 11–15.",
    price: 1499,
    rating: 4.7,
    stock: 22,
  },
  {
    name: "Girls Junior Running Shoes (11–15 Yrs)",
    brand: "Nike",
    category: "Sports Shoes",
    gender: "Girls",
    image: "/products/girls/shoes1.jpg",
    images: ["/products/girls/shoes1.jpg"],
    description: "Responsive cushioned running shoes with breathable mesh upper for ages 11–15.",
    price: 1799,
    rating: 4.8,
    stock: 26,
  },
];

async function seedKids() {
  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is missing in Backend/.env");
  }

  await mongoose.connect(process.env.MONGO_URI);
  let upserted = 0;

  for (const item of kidsProducts) {
    const res = await Product.updateOne(
      { name: item.name, gender: item.gender },
      { $setOnInsert: item },
      { upsert: true }
    );
    if (res.upsertedCount > 0) upserted += 1;
  }

  console.log(`Done. Inserted ${upserted} new Boys & Girls products (skipped ${kidsProducts.length - upserted} existing).`);
  await mongoose.disconnect();
}

seedKids().catch((err) => {
  console.error("Seed failed:", err.message);
  process.exit(1);
});
