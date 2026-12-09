import { Router } from "express";
import { validateRequest } from "../middlewares/validation.js";
import { uploadProductImage } from "../middlewares/productUpload.js";
import {
  postProduct,
  getProducts,
  patchProductPrice,
  patchProductActiveStatus,
  removeProduct,
} from "../controllers/productController.js";
import { authenticateToken } from "../middlewares/authentication.js";
import { requireAdmin } from "../middlewares/requireAdmin.js";
import { body, param } from "express-validator";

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

const priceFields = [
    param("variantId")
        .isInt({ min: 1 })
        .toInt(),

    body("priceCents")
        .isInt({ min: 0, max: 99999999 })
        .toInt()
];

const activeStatusFields = [
  param("variantId").isInt({ min: 1 }).toInt(),
  body("isActive")
    .isBoolean({ strict: true })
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

router.patch(
    "/variants/:variantId/price",
    authenticateToken,
    requireAdmin,
    priceFields,
    validateRequest,
    patchProductPrice
);

router.patch(
  "/variants/:variantId/active",
  authenticateToken,
  requireAdmin,
  activeStatusFields,
  validateRequest,
  patchProductActiveStatus
);

router.delete(
    "/:id",
    authenticateToken,
    requireAdmin,
    param("id").isInt({ min: 1 }).toInt(),
    validateRequest,
    removeProduct
);

router.get("/", getProducts);

export default router;