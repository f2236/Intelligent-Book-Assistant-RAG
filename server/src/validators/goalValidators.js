import { body } from "express-validator";

export const createGoalValidator = [
  body("title").trim().isLength({ min: 1, max: 200 }).withMessage("Title is required (max 200 chars)"),
  body("description").optional().trim().isLength({ max: 2000 }),
  body("category").optional().trim().isLength({ max: 80 }),
  body("targetDate").optional({ nullable: true }).isISO8601(),
  body("milestones").optional().isArray(),
  body("milestones.*.title").optional().isString().isLength({ min: 1, max: 150 }),
];

export const updateGoalValidator = [
  body("title").optional().trim().isLength({ min: 1, max: 200 }),
  body("description").optional().trim().isLength({ max: 2000 }),
  body("category").optional().trim().isLength({ max: 80 }),
  body("targetDate").optional({ nullable: true }).isISO8601(),
  body("progress").optional().isInt({ min: 0, max: 100 }),
  body("status").optional().isIn(["active", "completed", "archived"]),
  body("milestones").optional().isArray(),
];
