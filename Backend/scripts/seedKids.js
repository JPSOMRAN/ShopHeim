// File: /workspaces/ShopHeim/Backend/seedKids.js
// Run from Backend/: node seedKids.js
const API_URL = "https://shopheim.onrender.com/api/products";
const ADMIN_TOKEN = process.env.ADMIN_TOKEN; // pass via env if POST requires auth

const kidsProducts = [
  {
    name: "Boys Graphic Cotton T-Shirt (3–6 Yrs)",
    brand: "H&M",
    category: "T-Shirts",
    gender: "Boys",
    image: "/products/boys/tshirt1.jpg", // replace with your real path or https:// URL
    images: ["/products/boys/tshirt1.jpg"],
    description: "Soft breathable cotton T-shirt designed for boys aged 3 to 6 years.",
    price: 499,
    rating: 4.5,
    stock: 25,
  },
];

async function seed() {
  for (const item of kidsProducts) {
    const validImg =
      item.image &&
      !item.image.includes("REPLACE_WITH") &&
      (item.image.startsWith("http") || item.image.startsWith("/products/"));

    if (!validImg) {
      throw new Error(`Add a real image path/URL for: ${item.name}`);
    }

    const payload = {
      ...item,
      images: item.images?.length ? item.images : [item.image],
    };

    const res = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(ADMIN_TOKEN ? { Authorization: `Bearer ${ADMIN_TOKEN}` } : {}),
      },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      throw new Error(`Failed (${res.status}) for ${item.name}: ${await res.text()}`);
    }
    console.log("Added:", item.name);
  }
}

seed().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
