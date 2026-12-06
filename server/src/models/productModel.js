import pool from "../config/database.js";

const buildVariantSku = (baseSku, option, hasAttribute) => {
  if (!hasAttribute) {
    return baseSku;
  }

  const sufix = option.label
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `${baseSku}-${sufix}`;
};

export const createProduct = async (product) => {
  const { variantConfig } = product;

  const hasAttribute = Boolean(variantConfig.attribute);

  const variants = variantConfig.options.map((option) => ({
    ...option,
    sku: buildVariantSku(product.sku, option, hasAttribute),
  }));

  if (new Set(variants.map((v) => v.sku)).size !== variants.length) {
    throw new Error("Duplicate SKUs generated for product variants.");
  }

  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    //Luodaan yhteinen product rivi
    const [productResult] = await connection.execute(
      `
            INSERT INTO products
            (name, description, brand_id, category_id, is_active)
            VALUES (?, ?, ?, ?, ?)
            `,
      [
        product.name,
        product.description,
        product.brandId,
        product.categoryId,
        Number(product.isActive),
      ],
    );

    const productId = productResult.insertId;
    const variantIds = [];

    //Luodaan jokainen variantti rivi
    for (const variant of variants) {
      const [variantResult] = await connection.execute(
        `INSERT INTO product_variants
                (product_id, sku, is_active)
                VALUES (?, ?, ?)`,
        [productId, variant.sku, Number(product.isActive)],
      );

      const variantId = variantResult.insertId;
      variantIds.push(variantId);

      //Tallennetaan variantin hinta
      await connection.execute(
        `
                INSERT INTO variant_prices
                (variant_id, price_cents)
                VALUES (?, ?)`,
        [variantId, product.priceCents],
      );

      if (hasAttribute) {
        await connection.execute(
          `INSERT INTO variant_attribute_values
                (variant_id, attribute_id, attribute_value_id)
                VALUES (?, ?, ?)`,
          [variantId, variantConfig.attribute.id, variant.attributeValueId],
        );
      }
    }

    //Yhteinen kuva tuotteelle, ei variantille
    if (product.imageUrl) {
      await connection.execute(
        `INSERT INTO product_images
              (product_id, image_url, alt_text)
              VALUES (?, ?, ?)`,
        [productId, product.imageUrl, product.name],
      );
    }

    await connection.commit();

    return {
      id: productId,
      name: product.name,
      imageUrl: product.imageUrl,
      variants,
      variantCount: variants.length,
    };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

export const getAllProducts = async () => {
  const [rows] = await pool.execute(
    `SELECT
      p.id,
      p.name,
      p.is_active AS isActive,
      v.id AS variantId,
      v.sku,
      vp.price_cents AS priceCents
    FROM products p
    JOIN product_variants v
      ON v.product_id = p.id
    JOIN variant_prices vp
      ON vp.variant_id = v.id
    ORDER BY p.id DESC, v.id ASC`,
  );

  return rows;
};
