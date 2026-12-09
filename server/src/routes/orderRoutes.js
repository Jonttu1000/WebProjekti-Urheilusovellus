import { Router } from "express";

import { postOrder } from "../controllers/orderController.js";
import { optionalAuthenticateToken } from "../middlewares/authentication.js";
import { validateOrder } from "../middlewares/validateOrder.js";

const router = Router();

router.post("/", optionalAuthenticateToken, validateOrder, postOrder);

export default router;
