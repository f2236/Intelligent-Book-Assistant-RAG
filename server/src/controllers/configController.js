import asyncHandler from "express-async-handler";
import { getIntegrationStatus } from "../config/integrations.js";

export const getIntegrations = asyncHandler(async (_req, res) => {
  const status = getIntegrationStatus();
  res.json({
    success: true,
    data: {
      google: status.google.configured,
      classroom: status.classroom.configured,
      cloudinary: status.cloudinary.configured,
      email: status.email.configured,
      ai: status.ai.configured,
    },
  });
});
