
import { body } from "express-validator";
import { validateRequest } from "./validation.js";

export const validateOrder = [
  // Asiakkaan tiedot
  body("customer")
    .isObject({ strict: true })
    .withMessage("Customer information is required"),

  body("customer.firstName")
    .isString()
    .bail()
    .trim()
    .notEmpty()
    .isLength({ max: 100 }),

  body("customer.lastName")
    .isString()
    .bail()
    .trim()
    .notEmpty()
    .isLength({ max: 100 }),

  body("customer.email")
    .isString()
    .bail()
    .trim()
    .isEmail()
    .isLength({ max: 255 })
    .withMessage("Valid email is required"),

  body("customer.phone")
    .isString()
    .bail()
    .trim()
    .notEmpty()
    .isLength({ max: 30 }),

  body("customer.streetAddress")
    .isString()
    .bail()
    .trim()
    .notEmpty()
    .isLength({ max: 255 }),

  body("customer.postalCode")
    .matches(/^\d{5}$/)
    .withMessage("Valid Finnish postal code is required"),

  body("customer.city")
    .isString()
    .bail()
    .trim()
    .notEmpty()
    .isLength({ max: 100 }),

  body("customer.countryCode")
    .optional()
    .isIn(["FI"])
    .withMessage("Only Finland is supported"),

  // Noutopiste
  body("pickupPoint")
    .optional({ values: "null" })
    .isObject({ strict: true })
    .withMessage("Invalid pickup point"),

  body("pickupPoint.id")
    .if((value, { req }) => req.body.pickupPoint != null)
    .isString()
    .bail()
    .matches(/^(node|way)-[0-9]+$/)
    .isLength({ max: 40 })
    .withMessage("Valid pickup point ID is required"),

  // Tilausrivit
  body("items")
    .isArray({ min: 1 })
    .withMessage("Order must contain at least one item"),

  body("items.*.variantId")
    .isInt({ min: 1 })
    .withMessage("Valid variant ID is required")
    .toInt(),

  body("items.*.quantity")
    .isInt({ min: 1 })
    .withMessage("Quantity must be a positive integer")
    .toInt(),

  body("items")
    .custom((items) => {
      if (!Array.isArray(items)) {
        return true;
      }

      const variantIds = items.map((item) => item?.variantId);
      return new Set(variantIds).size === variantIds.length;
    })
    .withMessage("Duplicate product variants are not allowed"),

  validateRequest,
];
