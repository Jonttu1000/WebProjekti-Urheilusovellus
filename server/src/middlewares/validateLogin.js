import { body } from "express-validator";
import { validateRequest } from "./validation.js";

export const validateLogin = [
  body("email")
    .isString()
    .bail()
    .trim()
    .isEmail()
    .withMessage("Valid email is required"),

  body("password")
    .isString()
    .bail()
    .notEmpty()
    .withMessage("Password is required"),

  validateRequest,
];
