import { body, query } from "express-validator";

export const createTaskValidator = [
  body("title").trim().isLength({ min: 1, max: 200 }).withMessage("Title is required (max 200 chars)"),
  body("description").optional().trim().isLength({ max: 2000 }),
  body("subject").optional().trim().isLength({ max: 80 }),
  body("priority").optional().isIn(["low", "medium", "high"]),
  body("dueDate").optional({ nullable: true }).isISO8601().withMessage("dueDate must be a valid date"),
  body("status").optional().isIn(["todo", "in-progress", "done"]),
];

export const updateTaskValidator = [
  body("title").optional().trim().isLength({ min: 1, max: 200 }),
  body("description").optional().trim().isLength({ max: 2000 }),
  body("subject").optional().trim().isLength({ max: 80 }),
  body("priority").optional().isIn(["low", "medium", "high"]),
  body("dueDate").optional({ nullable: true }).isISO8601(),
  body("status").optional().isIn(["todo", "in-progress", "done"]),
];

export const listTaskValidator = [
  query("status").optional().isIn(["todo", "in-progress", "done"]),
  query("priority").optional().isIn(["low", "medium", "high"]),
  query("subject").optional().isString(),
  query("search").optional().isString(),
  query("from").optional().isISO8601(),
  query("to").optional().isISO8601(),
];
