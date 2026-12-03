import { Router } from "express";
import { body } from "express-validator";

import { postLogin, getMe } from "../controllers/authController.js";
import { authenticateToken } from "../middlewares/authentication.js";
import { validateRequest } from "../middlewares/validation.js";
import { validateLogin } from "../middlewares/validateLogin.js";

const router = Router();

// POST /api/auth/login
router.post(validateLogin, postLogin);

// GET /api/auth/me
router.get("/me", authenticateToken, getMe);

export default router;
