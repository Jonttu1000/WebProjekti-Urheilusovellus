import pool from "../config/database.js";
import { resolveVariantRule } from "../utils/variantRules.js";

// categories: [{ id, slug, parent_id }, ...] fetched from the DB.
// Returns { categoryId, inheritedFrom, attribute: { id, name, unit }, options: [{ attributeValueId, value, label }] } or null.
export const getCategoryVariantOptions = async (categoryId) => {
  const [categories] = await pool.execute(
    "SELECT id, slug, parent_id FROM categories"
  );
  const rule = resolveVariantRule(categoryId, categories);

  if (!rule) {
    return {
      categoryId: Number(categoryId),
      inheritedFrom: null,
      attribute: null,
      options: [{ attributeValueId: null, value: "Standard", label: "Standard" }],
    };
  }

  const [values] = await pool.execute(
    `SELECT a.id AS attributeId, a.name AS attributeName, a.unit,
            av.id AS attributeValueId, av.value
     FROM attributes a
     JOIN attribute_values av ON av.attribute_id = a.id
     WHERE a.name = ?
     ORDER BY av.sort_order, av.id`,
    [rule.attributeName]
  );

  const options = rule.allowedValues
    ? values.filter((row) => rule.allowedValues.includes(row.value))
    : values;

  if (!options.length) {
    throw new Error(`No seeded values for attribute: ${rule.attributeName}`);
  }

  return {
    categoryId: Number(categoryId),
    inheritedFrom: rule.inheritedFrom,
    attribute: {
      id: options[0].attributeId,
      name: rule.attributeName,
      unit: options[0].unit,
    },
    options: options.map((row) => ({
      attributeValueId: row.attributeValueId,
      value: row.value,
      label: row.unit ? `${row.value} ${row.unit}` : row.value,
    })),
  };
};
