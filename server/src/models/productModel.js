import pool from "../config/database.js";

export const createProduct = async (product) => {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    //Luodaan tuote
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

    //Luodaan tuotteelle 1 perusvariantti
    const [variantResult] = await connection.execute(
      `INSERT INTO product_variants
            (product_id, sku, is_active)
            VALUES (?, ?, ?)`,
      [productId, product.sku, Number(product.isActive)],
    );

    const variantId = variantResult.insertId;

    //Luodaan tuotteelle 1 perusvariaatiohinta
    await connection.execute(
      `
            INSERT INTO variant_prices
            (variant_id, price_cents)
            VALUES (?, ?)`,
      [variantId, product.priceCents],
    );

    //Tallenteen mahdollinen kuva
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
      varaintId: variantId,
      name: product.name,
      imageUrl: product.imageUrl,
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
