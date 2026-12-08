import { createOrder } from '../models/orderModel.js';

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
    next(error);
  }
};