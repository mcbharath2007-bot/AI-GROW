import asyncHandler from "express-async-handler";
import Settings from "../models/Settings.js";

// @desc    Get current user's settings
// @route   GET /api/settings
// @access  Private
export const getSettings = asyncHandler(async (req, res) => {
  let settings = await Settings.findOne({ user: req.user._id });

  if (!settings) {
    settings = await Settings.create({ user: req.user._id });
  }

  res.json({ success: true, data: settings });
});

// @desc    Update current user's settings
// @route   PUT /api/settings
// @access  Private
export const updateSettings = asyncHandler(async (req, res) => {
  const allowedFields = ["theme", "aiModel", "fontSize", "language", "notifications"];
  const updates = {};

  for (const field of allowedFields) {
    if (req.body[field] !== undefined) updates[field] = req.body[field];
  }

  const settings = await Settings.findOneAndUpdate(
    { user: req.user._id },
    { $set: updates },
    { new: true, upsert: true }
  );

  res.json({ success: true, data: settings });
});
