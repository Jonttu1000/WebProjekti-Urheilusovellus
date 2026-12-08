import pool from "../config/database.js";

const getOrderPricing = async (connection, items) => {
  const variantIds = items.map((item) => item.variantId);

  if (new Set(variantIds).size !== variantIds.length) {
    throw new Error("Duplicate product variants are not allowed.");
  }

  const placeholders = variantIds.map(() => "?").join(",");

  const [rows] = await connection.execute(
    `SELECT
      product_variants.id AS variantId,
      products.name AS productName,
      product_variants.sku,
      variant_prices.price_cents AS priceCents
    FROM product_variants
    INNER JOIN products
      ON products.id = product_variants.product_id
    INNER JOIN variant_prices
      ON variant_prices.variant_id = product_variants.id
    WHERE product_variants.id IN (${placeholders})
      AND product_variants.is_active = 1
      AND products.is_active = 1`,
    variantIds,
  );

  if (rows.length !== variantIds.length) {
    throw new Error("One or more product variants not found or inactive.");
  }

  const variants = new Map(rows.map((row) => [row.variantId, row]));

  const orderItems = items.map((item) => {
    const variant = variants.get(item.variantId);
    const unitPriceCents = Number(variant.priceCents);
    const productTotalCents = unitPriceCents * item.quantity;

    if (
      !Number.isSafeInteger(unitPriceCents) ||
      !Number.isSafeInteger(productTotalCents)
    ) {
      throw new Error("Order price exceeds the supported range.");
    }

    return {
      variantId: item.variantId,
      productName: variant.productName,
      sku: variant.sku,
      quantity: item.quantity,
      unitPriceCents,
      productTotalCents,
    };
  });

  const subTotalCents = orderItems.reduce(
    (sum, item) => sum + item.productTotalCents,
    0,
  );

  if (!Number.isSafeInteger(subTotalCents)) {
    throw new Error("Order total exceeds the supported range.");
  }

  return {
    items: orderItems,
    subTotalCents,
    totalCents: subTotalCents,
  };
};

// Luodaan uusi tilaus tietokantaan
export const createOrder = async (orderData) => {
  const connection = await pool.getConnection();
  let transactionStarted = false;

  try {
    await connection.beginTransaction();
    transactionStarted = true;

    const { customer, pickupPoint, items, userId = null } = orderData;
    const pricing = await getOrderPricing(connection, items);

    // Tallennetaan tilauksen tiedot orders-tauluun
    const [orderResult] = await connection.execute(
      `INSERT INTO orders (
        user_id,
        pickup_location_id,
        pickup_osm_id,
        first_name,
        last_name,
        email,
        phone,
        street_address,
        postal_code,
        city,
        country_code,
        subtotal_cents,
        total_cents,
        status
      ) VALUES (?, NULL, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'CONFIRMED')`,
      [
        userId,
        pickupPoint.id,
        customer.firstName,
        customer.lastName,
        customer.email,
        customer.phone,
        customer.streetAddress,
        customer.postalCode,
        customer.city,
        customer.countryCode || "FI",
        pricing.subTotalCents,
        pricing.totalCents,
      ],
    );

    const orderId = orderResult.insertId;

    for (const item of pricing.items) {
      await connection.execute(
        `INSERT INTO order_items (
          order_id,
          variant_id,
          product_name,
          variant_label,
          sku_snapshot,
          quantity,
          unit_price_cents
        ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          orderId,
          item.variantId,
          item.productName,
          item.sku,
          item.sku,
          item.quantity,
          item.unitPriceCents,
        ],
      );
    }

    await connection.commit();
    transactionStarted = false;

    return {
      id: orderId,
      status: "CONFIRMED",
      pickupOsmId: pickupPoint.id,
      ...pricing,
    };
  } catch (error) {
    if (transactionStarted) {
      await connection.rollback();
    }
    throw error;
  } finally {
    connection.release();
  }
};

export const getAllOrders = async () => {
    const [rows] = await pool.execute(`
        SELECT
            id,
            first_name AS firstName,
            last_name AS lastName,
            email,
            pickup_osm_id AS pickupOsmId,
            total_cents AS totalCents,
            status,
            created_at AS createdAt
        FROM orders
        ORDER BY id DESC
    `);

    return rows;
};

export const shipOrder = async (id) => {
    const [result] = await pool.execute(`
        UPDATE orders
        SET status = 'IN_TRANSIT'
        WHERE id = ?
        AND status = 'CONFIRMED'
    `, [id]);

    return result.affectedRows > 0;
};