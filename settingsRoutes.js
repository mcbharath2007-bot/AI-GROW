import mongoose from "mongoose";

const chatSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: {
      type: String,
      default: "New Chat",
      trim: true,
      maxlength: 120,
    },
    model: {
      type: String,
      default: process.env.OPENAI_MODEL || "gpt-4o-mini",
    },
    systemPrompt: {
      type: String,
      default: "You are a helpful, friendly AI customer support assistant.",
    },
    isPinned: {
      type: Boolean,
      default: false,
    },
    lastMessageAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

chatSchema.index({ user: 1, lastMessageAt: -1 });

const Chat = mongoose.model("Chat", chatSchema);
export default Chat;
