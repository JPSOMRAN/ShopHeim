import "dotenv/config";
import mongoose from "mongoose";
import Product from "../models/Product.js";

async function run() {
  await mongoose.connect(process.env.MONGO_URI);

  const filter = {
    $or: [
      { source: "bulk-catalog" },
      { name: /\s#\d+$/ }, // matches "Item Name #1" through "#25"
    ],
  };

  const totalBefore = await Product.collection.countDocuments();
  const matchCount = await Product.collection.countDocuments(filter);
  const samples = await Product.collection
    .find(filter, { projection: { name: 1, brand: 1, category: 1 } })
    .limit(5)
    .toArray();

  console.log(`Total products before: ${totalBefore}`);
  console.log(`Matched synthetic items: ${matchCount}`);
  console.log("Samples:", samples.map((p) => `${p.brand} - ${p.name} (${p.category})`));

  if (matchCount > 0) {
    const result = await Product.collection.deleteMany(filter);
    console.log(`Deleted ${result.deletedCount} synthetic items.`);
  }

  const totalAfter = await Product.collection.countDocuments();
  console.log(`Total products after: ${totalAfter}`);

  await mongoose.disconnect();
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
