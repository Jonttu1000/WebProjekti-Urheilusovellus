
import { body } from "express-validator";
import { validateRequest } from "./validation.js";

export const validateRegister = [
  body("firstName")
    .isString()
    .bail()
    .trim()
    .notEmpty()
    .withMessage("First name is required")
    .isLength({ max: 100 }),

  body("lastName")
    .isString()
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Last name is required")
    .isLength({ max: 100 }),

  body("email")
    .isString()
    .bail()
    .trim()
    .isEmail()
    .withMessage("Valid email is required")
    .isLength({ max: 255 }),

  body("password")
    .isString()
    .bail()
    .isLength({ min: 5, max: 72 })
    .withMessage("Password must be 5–72 characters"),

  body("phone")
    .optional({ values: "falsy" })
    .isString()
    .bail()
    .trim()
    .isLength({ max: 30 }),

  validateRequest,
];
