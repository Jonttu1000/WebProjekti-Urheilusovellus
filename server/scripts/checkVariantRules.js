import pool from "../src/config/database.js";
import { getCategoryVariantOptions } from "../src/models/categoryVariantModel.js";

const sampleSlugs = [
  "t-shirts",
  "hoodies",
  "shoes",
  "protein-powders",
  "protein-bars",
  "drinks",
  "creatine",
  "dumbbells",
  "shakers",
];

try {
  for (const slug of sampleSlugs) {
    const [categories] = await pool.execute(
      "SELECT id FROM categories WHERE slug = ?",
      [slug],
    );
    if (!categories.length) {
      console.warn(`Missing category: ${slug}`);
      continue;
    }
    const result = await getCategoryVariantOptions(categories[0].id);
    console.log(
      `${slug} (rule from: ${result.inheritedFrom ?? "default"}) ` +
        `=> ${result.options.map((x) => x.label).join(", ")}`,
    );
  }
} catch (error) {
  console.error(error);
  process.exitCode = 1;
} finally {
  await pool.end();
}
