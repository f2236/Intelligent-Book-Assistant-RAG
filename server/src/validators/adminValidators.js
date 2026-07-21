import { body } from "express-validator";

export const setStudentActiveValidator = [body("isActive").isBoolean().withMessage("isActive must be true or false")];
