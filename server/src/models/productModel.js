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
      p.is_active AS productIsActive,
      v.id AS variantId,
      v.is_active AS isActive,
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

export const updateProductPrice = async (variantId, priceCents) => {
    const [result] = await pool.execute(
        `UPDATE variant_prices
         SET price_cents = ?
         WHERE variant_id = ?`,
        [priceCents, variantId]
    );

    return result.affectedRows > 0;
};

export const updateProductVariantActiveStatus = async (variantId, isActive) => {
    const [result] = await pool.execute(
        `UPDATE product_variants
         SET is_active = ?
         WHERE id = ?`,
        [Number(isActive), variantId]
    );

    return result.affectedRows > 0;
};

export const deleteProduct = async (productId) => {
    const connection = await pool.getConnection();

    try {
        await connection.beginTransaction();

        // Haetaan tuotteen variantit
        const [variants] = await connection.execute(
            "SELECT id FROM product_variants WHERE product_id = ?",
            [productId]
        );

        // Poistetaan tuotteeseen liittyvät kuvat
        await connection.execute(
            "DELETE FROM product_images WHERE product_id = ?",
            [productId]
        );

        // Poistetaan variantit ja niiden riippuvuudet
        for (const variant of variants) {

            await connection.execute(
                "DELETE FROM product_variants WHERE id = ?",
                [variant.id]
            );
        }

        // Poistetaan itse tuote
        await connection.execute(
            "DELETE FROM products WHERE id = ?",
            [productId]
        );

        await connection.commit();

        return "deleted";

    } catch (error) {
        await connection.rollback();

        // Jos viiteavain estää poistamisen, deaktivoidaan tuote
        if (error.code === "ER_ROW_IS_REFERENCED_2") {
            const [result] = await connection.execute(
                "UPDATE products SET is_active = 0 WHERE id = ?",
                [productId]
            );

            return result.affectedRows > 0
                ? "deactivated"
                : null;
        }

        throw error;

    } finally {
        connection.release();
    }
};