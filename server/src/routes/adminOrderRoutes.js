import { Router } from "express";
import { param } from "express-validator";

import {
    getOrders,
    patchShipOrder
} from "../controllers/orderController.js";

import { authenticateToken } from "../middlewares/authentication.js";
import { requireAdmin } from "../middlewares/requireAdmin.js";
import { validateRequest } from "../middlewares/validation.js";

const router = Router();

router.use(authenticateToken, requireAdmin);

router.get("/", getOrders);

router.patch(
    "/:id/ship",
    param("id").isInt({ min: 1 }),
    validateRequest,
    patchShipOrder
);

export default router;