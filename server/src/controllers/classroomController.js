import asyncHandler from "express-async-handler";
import jwt from "jsonwebtoken";
import { google } from "googleapis";
import { ApiError } from "../utils/ApiError.js";
import { getIntegrationStatus } from "../config/integrations.js";
import ClassroomConnection from "../models/ClassroomConnection.js";
import Course from "../models/Course.js";
import Task from "../models/Task.js";
import {
  getClassroomAuthUrl,
  exchangeCodeForTokens,
  saveConnection,
  disconnectClassroom,
  syncClassroomForUser,
} from "../services/classroomService.js";

function assertConfigured() {
  if (!getIntegrationStatus().classroom.configured) {
    throw ApiError.serviceUnavailable(
      "Google Classroom is not configured on this server yet. Add GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET to enable it."
    );
  }
}

export const getStatus = asyncHandler(async (req, res) => {
  const configured = getIntegrationStatus().classroom.configured;
  const connection = await ClassroomConnection.findOne({ user: req.user._id });
  const courseCount = connection ? await Course.countDocuments({ user: req.user._id }) : 0;

  res.json({
    success: true,
    data: {
      configured,
      connected: Boolean(connection && connection.status === "connected"),
      status: connection?.status || "disconnected",
      googleEmail: connection?.googleEmail || null,
      lastSyncedAt: connection?.lastSyncedAt || null,
      lastSyncError: connection?.lastSyncError || null,
      courseCount,
    },
  });
});

export const connect = asyncHandler(async (req, res) => {
  assertConfigured();
  const state = jwt.sign({ uid: req.user._id.toString() }, process.env.JWT_ACCESS_SECRET, { expiresIn: "10m" });
  const authUrl = getClassroomAuthUrl(state);
  res.redirect(authUrl);
});

export const callback = asyncHandler(async (req, res) => {
  assertConfigured();
  const { code, state, error } = req.query;

  if (error) {
    return res.redirect(`${process.env.CLIENT_URL}/classroom?error=${encodeURIComponent(error)}`);
  }
  if (!code || !state) throw ApiError.badRequest("Missing authorization code or state");

  let payload;
  try {
    payload = jwt.verify(state, process.env.JWT_ACCESS_SECRET);
  } catch {
    throw ApiError.badRequest("Classroom connection request expired, please try again");
  }

  const tokens = await exchangeCodeForTokens(code);

  let googleEmail = "";
  try {
    const client = new google.auth.OAuth2();
    client.setCredentials(tokens);
    const info = await google.oauth2({ version: "v2", auth: client }).userinfo.get();
    googleEmail = info.data.email || "";
  } catch {
    // Non-fatal — email is informational only.
  }

  await saveConnection(payload.uid, tokens, googleEmail);

  try {
    await syncClassroomForUser(payload.uid);
  } catch (err) {
    console.error("[Classroom] Initial sync failed:", err.message);
  }

  res.redirect(`${process.env.CLIENT_URL}/classroom?connected=1`);
});

export const sync = asyncHandler(async (req, res) => {
  assertConfigured();
  const result = await syncClassroomForUser(req.user._id);
  if (!result.synced) throw ApiError.badRequest("Connect your Google Classroom account first");
  res.json({ success: true, data: result });
});

export const disconnect = asyncHandler(async (req, res) => {
  await disconnectClassroom(req.user._id);
  res.json({ success: true, message: "Google Classroom disconnected" });
});

export const listCourses = asyncHandler(async (req, res) => {
  const courses = await Course.find({ user: req.user._id }).sort({ name: 1 });
  res.json({ success: true, data: { courses } });
});

export const listAssignments = asyncHandler(async (req, res) => {
  const assignments = await Task.find({ user: req.user._id, source: "classroom" }).sort({ dueDate: 1 });
  res.json({ success: true, data: { assignments } });
});
