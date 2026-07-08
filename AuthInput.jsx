import express from "express";
import {
  getChatHistory,
  getChatMessages,
  createChat,
  renameChat,
  deleteChat,
  sendMessage,
  regenerateResponse,
} from "../controllers/chatController.js";
import { protect } from "../middleware/authMiddleware.js";
import { chatLimiter } from "../middleware/rateLimiter.js";

const router = express.Router();

router.use(protect);

router.get("/history", getChatHistory);
router.get("/:id", getChatMessages);
router.post("/new", createChat);
router.put("/rename", renameChat);
router.delete("/:id", deleteChat);
router.post("/message", chatLimiter, sendMessage);
router.post("/regenerate", chatLimiter, regenerateResponse);

export default router;
