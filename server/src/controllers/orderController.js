import { createOrder, getAllOrders, shipOrder } from '../models/orderModel.js';

export const postOrder = async (req, res, next) => {
  try {
    const { customer, pickupPoint, items } = req.body;
    const createdOrder = await createOrder({
      customer,
      pickupPoint,
      items,
      userId: res.locals.user?.id ?? null,
    });

    res.status(201).json(createdOrder);
  } catch (error) {
    if (error.status === 400) {
      return res.status(400).json({ error: error.message });
    }

    next(error);
  }
};

export const getOrders = async (req, res, next) => {
    try {
        const orders = await getAllOrders();
        res.json(orders);
    } catch (error) {
        next(error);
    }
};

export const patchShipOrder = async (req, res, next) => {
    try {
        const updated = await shipOrder(req.params.id);

        if (!updated) {
            return res.status(409).json({
                error: "Order not found or cannot be shipped."
            });
        }

        res.json({
            message: "Order shipped successfully",
            status: "IN_TRANSIT"
        });

    } catch (error) {
        next(error);
    }
};