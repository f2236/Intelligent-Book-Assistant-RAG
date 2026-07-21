import { body } from "express-validator";

export const updateMeValidator = [
  body("name").optional().trim().isLength({ min: 2, max: 80 }).withMessage("Name must be 2-80 characters"),
  body("university").optional().trim().isLength({ max: 120 }),
  body("bio").optional().trim().isLength({ max: 280 }),
  body("timezone").optional().trim().isLength({ max: 60 }),
];
