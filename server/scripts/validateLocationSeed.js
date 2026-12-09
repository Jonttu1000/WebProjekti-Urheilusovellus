import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { TARGET_DISTRIBUTION, validateLocations } from "./generateLocationSeed.js";

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(scriptDirectory, "../..");
const sourcePath = path.join(projectRoot, "database", "location_seed_source.json");
const sqlPath = path.join(projectRoot, "database", "seed_locations.sql");
const schemaPath = path.join(projectRoot, "database", "urheilukauppa_schema.sql");

function validateSchema(schema) {
  const table = schema.match(/CREATE TABLE locations\s*\(([\s\S]*?)\)\s*ENGINE=/i)?.[1];
  if (!table) {
    return ["Could not find the existing locations table in the schema."];
  }

  const fields = [
    "name",
    "location_type",
    "street_address",
    "postal_code",
    "city",
    "latitude",
    "longitude",
    "default_pickup_days",
    "is_active",
  ];
  const errors = fields
    .filter((field) => !new RegExp(`\\b${field}\\s+`, "i").test(table))
    .map((field) => `Existing locations schema is missing ${field}.`);

  if (!/latitude\s+DECIMAL\s*\(\s*9\s*,\s*6\s*\)/i.test(table)) {
    errors.push("Existing locations.latitude is not DECIMAL(9,6).");
  }
  if (!/longitude\s+DECIMAL\s*\(\s*9\s*,\s*6\s*\)/i.test(table)) {
    errors.push("Existing locations.longitude is not DECIMAL(9,6).");
  }

  return errors;
}

function validateSql(sql, expectedRows) {
  const errors = [];
  const requiredColumns = [
    "name",
    "location_type",
    "street_address",
    "postal_code",
    "city",
    "latitude",
    "longitude",
    "default_pickup_days",
    "is_active",
  ];
  const insertColumns = sql.match(/INSERT INTO locations\s*\(([^)]+)\)/i)?.[1];
  if (!insertColumns) {
    errors.push("Generated SQL has no INSERT INTO locations statement.");
  } else {
    const foundColumns = insertColumns.split(",").map((column) => column.trim());
    if (requiredColumns.some((column) => !foundColumns.includes(column))) {
      errors.push("Generated SQL does not insert all required locations columns.");
    }
  }

  const seedRows = (sql.match(/^\s*(?:UNION ALL )?SELECT '/gm) ?? []).length;
  if (seedRows !== expectedRows) {
    errors.push(`Generated SQL contains ${seedRows} seed rows; expected ${expectedRows}.`);
  }

  if (!/WHERE NOT EXISTS\s*\(/i.test(sql)) {
    errors.push("Generated SQL is not idempotent (missing NOT EXISTS guard).");
  }
  if (!/existing\.location_type\s*=\s*'PICKUP_POINT'/i.test(sql)) {
    errors.push("Generated SQL does not scope duplicate checks to pickup points.");
  }
  if (/UPDATE\s+locations|DELETE\s+FROM\s+locations/i.test(sql)) {
    errors.push("Generated SQL must not update or delete existing locations.");
  }
  if (!/START TRANSACTION/i.test(sql) || !/COMMIT/i.test(sql)) {
    errors.push("Generated SQL is missing transaction boundaries.");
  }
  return errors;
}

async function main() {
  const [dataText, sql, schema] = await Promise.all([
    fs.readFile(sourcePath, "utf8"),
    fs.readFile(sqlPath, "utf8"),
    fs.readFile(schemaPath, "utf8"),
  ]);
  const data = JSON.parse(dataText);
  const result = validateLocations(data);
  const errors = [
    ...result.errors,
    ...validateSchema(schema),
    ...validateSql(sql, data.locations.length),
  ];

  console.log(`Total locations: ${data.locations.length}`);
  for (const [municipality, expected] of Object.entries(TARGET_DISTRIBUTION)) {
    console.log(`${municipality}: ${result.counts[municipality] ?? 0}/${expected}`);
  }
  for (const warning of result.warnings) {
    console.warn(`WARN: ${warning}`);
  }
  if (errors.length) {
    for (const error of errors) {
      console.error(`ERROR: ${error}`);
    }
    process.exitCode = 1;
    return;
  }

  console.log("Seed dataset, generated SQL, and locations schema validation passed.");
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
