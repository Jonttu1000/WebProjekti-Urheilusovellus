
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
  body("pickupLocationId")
    .isInt({ min: 1 })
    .withMessage("Valid pickup location ID is required")
    .toInt(),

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

  validateRequest,
];
