import pool from "../config/database.js";

const getOrderPricing = async (items) => {
  const connection = await pool.getConnection();

  const variantIds = items.map((item) => item.variantId);

  const placeholders = variantIds.map(() => "?").join(",");

  //haetaan kentät product_variants, products ja variant_prices tauluista
  //Tarkistetaan samalla, että on oikeasti is_active = 1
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
    const unitPriceCents = variant.priceCents;

    return {
      variantId: item.variantId,
      productName: variant.productName,
      sku: variant.sku,
      quantity: item.quantity,
      unitPriceCents,
      productTotalCents: unitPriceCents * item.quantity,
    };
  });

  const subTotalCents = orderItems.reduce(
    (sum, item) => sum + item.productTotalCents,
    0,
  );

  return {
    items: orderItems,
    subTotalCents,
    totalCents: subTotalCents, // Additional taxes, fees or discounts can be added here.
  };
};

// Luodaan uusi tilaus tietokantaan
export const createOrder = async (orderData) => {
  const connection = await pool.getConnection();

  const { customer, pickupLocationId, items, userId = null } = orderData;

  try {
    connection.beginTransaction();

    // Tarkistetaan, että noutopaikka on olemassa ja aktiivinen
    const [locations] = await connection.execute(
      `SELECT id FROM pickup_locations WHERE id = ?
      AND is_active = 1`,
      [pickupLocationId],
    );

    if (locations.length === 0) {
      throw new Error("Pickup location not found or inactive.");
    }

    const pricing = await getOrderPricing(items);

    // Tallennetaan tilauksen tiedot orders-tauluun
    const [orderResult] = await connection.execute(
      `INSERT INTO orders (
        user_id,
        pickup_location_id,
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
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'PENDING_PAYMENT')`,
      [
        userId,
        pickupLocationId,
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

    // Tallennetaan tilauksen tuotteet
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


    // Tallennetaan tilauksen ensimmäinen status
    await connection.execute(
      `INSERT INTO order_status_history (
        order_id,
        changed_by_user_id,
        old_status,
        new_status
      ) VALUES (?, ?, NULL, 'PENDING_PAYMENT')`,
      [orderId, userId]
    );

    await connection.commit();

    return {
        id: orderId,
        userId,
        pickupLocationId,
        status: 'PENDING_PAYMENT',
        ...pricing,
    }
    
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};
