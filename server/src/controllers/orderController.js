import { createOrder } from '../models/orderModel.js';

const orderRequestExample = {
  "customer": {
    "firstName": "Matti",
    "lastName": "Meikäläinen",
    "email": "matti@example.com",
    "phone": "0401234567",
    "streetAddress": "Esimerkkikatu 5",
    "postalCode": "02700",
    "city": "Kauniainen"
  },
  "pickupLocationId": 3,
  "items": [
    {
      "variantId": 18,
      "quantity": 2
    },
    {
      "variantId": 25,
      "quantity": 1
    }
  ]
}

const postOrder = async (req, res, next) => {
    const orderData = req.body;

    try {
        const { customer, pickupLocationId, items } = orderData;

        const createdOrder = await createOrder({
            customer,
            pickupLocationId,
            items,
            userId: null,
        });
        
        res.status(201).json(createdOrder);
    } catch (error) {
        console.error("Error creating order:", error);
        res.status(500).json({ error: "An error occurred while creating the order." });
        next(error);
    }
};