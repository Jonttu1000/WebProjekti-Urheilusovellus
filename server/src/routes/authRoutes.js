import { Router } from "express";

import { postLogin, getMe, postRegister } from "../controllers/authController.js";
import { authenticateToken } from "../middlewares/authentication.js";
import { validateLogin } from "../middlewares/validateLogin.js";
import { validateRegister } from "../middlewares/validateRegister.js";

const router = Router();

// POST /api/auth/register
router.post("/register", validateRegister, postRegister);

// POST /api/auth/login
router.post("/login", validateLogin, postLogin);

// GET /api/auth/me
router.get("/me", authenticateToken, getMe);

export default router;
