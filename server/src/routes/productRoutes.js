import { Router } from "express";
import { body } from "express-validator";

import { validateRequest } from "../middlewares/validation.js";
import { uploadProductImage } from "../middlewares/productUpload.js";
import { postProduct, getProducts } from "../controllers/productController.js";
import { authenticateToken } from "../middlewares/authentication.js";
import { requireAdmin } from "../middlewares/requireAdmin.js";

const router = Router();

const productFields = [
  body("name")
    .isString()
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Product name is required")
    .bail()
    .isLength({ max: 200 }),

  body("description")
    .optional({ values: "falsy" })
    .isString()
    .isLength({ max: 10000 }),

  body("categoryId")
    .isInt({ min: 1 })
    .withMessage("Valid category is required"),

  body("brandId")
    .optional({ values: "falsy" })
    .isInt({ min: 1 })
    .withMessage("Invalid brand ID"),

  body("sku")
    .isString()
    .bail()
    .trim()
    .notEmpty()
    .withMessage("SKU is required")
    .bail()
    .isLength({ max: 80 }),

  body("price")
    .isString()
    .bail()
    .matches(/^\d{1,6}(\.\d{1,2})?$/)
    .withMessage("Invalid price"),

  body("isActive")
    .isIn(["true", "false"])
    .withMessage("Invalid active status"),
];

router.post("/",
  authenticateToken,
  requireAdmin,
  uploadProductImage,
  productFields,
  validateRequest,
  postProduct
);

router.get("/", getProducts);

export default router;