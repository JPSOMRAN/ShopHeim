import "dotenv/config";
import mongoose from "mongoose";
import Product from "../models/Product.js";

async function run() {
  await mongoose.connect(process.env.MONGO_URI);

  const result = await Product.deleteMany({ source: "bulk-catalog" });
  console.log(`Removed ${result.deletedCount} bulk-catalog items. Original seeded items untouched.`);

  await mongoose.disconnect();
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
