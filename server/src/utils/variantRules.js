// Category inheritance rules for product variant generation.
// Keys are categories.slug, NOT database IDs (which change between databases).
// A child category overrides the closest ancestor rule.
// No rule => exactly one default variant ("Standard").

export const CATEGORY_VARIANT_RULES = Object.freeze({
  clothing: { attributeName: "Clothing Size" },
  shoes: { attributeName: "Shoe Size" },

  food: { attributeName: "Flavor" },
  drinks: { attributeName: "Volume" },
  creatine: {
    attributeName: "Weight",
    allowedValues: ["250 g", "500 g", "1 kg", "2 kg"],
  },

  dumbbells: {
    attributeName: "Weight",
    allowedValues: ["5 kg", "10 kg", "15 kg", "20 kg"],
  },
  kettlebells: {
    attributeName: "Weight",
    allowedValues: ["5 kg", "10 kg", "15 kg", "20 kg"],
  },
});

const indexCategoriesById = (categories) => {
  const map = new Map();
  for (const category of categories) {
    map.set(String(category.id), category);
  }
  return map;
};

// categories: [{ id, slug, parent_id }, ...] fetched from the DB.
// Returns { attributeName, allowedValues, inheritedFrom } or null.
export const resolveVariantRule = (categoryId, categories) => {
  const byId = indexCategoriesById(categories);
  const visited = new Set();
  let current = byId.get(String(categoryId));

  if (!current) {
    throw new Error(`Unknown category ID: ${categoryId}`);
  }

  while (current) {
    const id = String(current.id);
    if (visited.has(id)) {
      throw new Error(`Category hierarchy contains a cycle at ID ${id}`);
    }
    visited.add(id);

    const rule = CATEGORY_VARIANT_RULES[current.slug];
    if (rule) {
      return {
        attributeName: rule.attributeName,
        allowedValues: rule.allowedValues ?? null,
        inheritedFrom: current.slug,
      };
    }

    if (current.parent_id == null) {
      current = null;
    } else {
      current = byId.get(String(current.parent_id));
    }
  }

  return null;
};
