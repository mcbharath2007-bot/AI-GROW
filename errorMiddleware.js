import asyncHandler from "express-async-handler";
import Chat from "../models/Chat.js";
import Message from "../models/Message.js";
import { streamChatCompletion, generateCompletion } from "../services/openaiService.js";

// @desc    Get all conversations for the current user
// @route   GET /api/chat/history
// @access  Private
export const getChatHistory = asyncHandler(async (req, res) => {
  const { search, page = 1, limit = 20 } = req.query;

  const query = { user: req.user._id };
  if (search) {
    query.title = { $regex: search, $options: "i" };
  }

  const chats = await Chat.find(query)
    .sort({ isPinned: -1, lastMessageAt: -1 })
    .skip((Number(page) - 1) * Number(limit))
    .limit(Number(limit));

  const total = await Chat.countDocuments(query);

  res.json({
    success: true,
    data: chats,
    pagination: { page: Number(page), limit: Number(limit), total },
  });
});

// @desc    Get a single conversation's messages
// @route   GET /api/chat/:id
// @access  Private
export const getChatMessages = asyncHandler(async (req, res) => {
  const chat = await Chat.findOne({ _id: req.params.id, user: req.user._id });
  if (!chat) {
    res.status(404);
    throw new Error("Conversation not found");
  }

  const messages = await Message.find({ chat: chat._id }).sort({ createdAt: 1 });

  res.json({ success: true, data: { chat, messages } });
});

// @desc    Create a new empty conversation
// @route   POST /api/chat/new
// @access  Private
export const createChat = asyncHandler(async (req, res) => {
  const chat = await Chat.create({
    user: req.user._id,
    title: "New Chat",
    model: req.body.model,
  });

  res.status(201).json({ success: true, data: chat });
});

// @desc    Rename a conversation
// @route   PUT /api/chat/rename
// @access  Private
export const renameChat = asyncHandler(async (req, res) => {
  const { chatId, title } = req.body;

  if (!chatId || !title) {
    res.status(400);
    throw new Error("chatId and title are required");
  }

  const chat = await Chat.findOneAndUpdate(
    { _id: chatId, user: req.user._id },
    { title },
    { new: true }
  );

  if (!chat) {
    res.status(404);
    throw new Error("Conversation not found");
  }

  res.json({ success: true, data: chat });
});

// @desc    Delete a conversation and its messages
// @route   DELETE /api/chat/:id
// @access  Private
export const deleteChat = asyncHandler(async (req, res) => {
  const chat = await Chat.findOne({ _id: req.params.id, user: req.user._id });

  if (!chat) {
    res.status(404);
    throw new Error("Conversation not found");
  }

  await Message.deleteMany({ chat: chat._id });
  await chat.deleteOne();

  res.json({ success: true, message: "Conversation deleted" });
});

// @desc    Send a message and stream back the AI response (Server-Sent Events)
// @route   POST /api/chat/message
// @access  Private
export const sendMessage = asyncHandler(async (req, res) => {
  const { chatId, content } = req.body;

  if (!content?.trim()) {
    res.status(400);
    throw new Error("Message content is required");
  }

  let chat = chatId ? await Chat.findOne({ _id: chatId, user: req.user._id }) : null;

  if (!chat) {
    chat = await Chat.create({ user: req.user._id, title: "New Chat" });
  }

  // Save the user's message
  await Message.create({
    chat: chat._id,
    user: req.user._id,
    role: "user",
    content,
  });

  // Build conversation history for context
  const history = await Message.find({ chat: chat._id }).sort({ createdAt: 1 });
  const conversation = [
    { role: "system", content: chat.systemPrompt },
    ...history.map((m) => ({ role: m.role, content: m.content })),
  ];

  // Set up Server-Sent Events
  res.writeHead(200, {
    "Content-Type": "text/event-stream",
    "Cache-Control": "no-cache",
    Connection: "keep-alive",
  });
  res.write(`event: meta\ndata: ${JSON.stringify({ chatId: chat._id })}\n\n`);

  let assembled = "";
  let clientClosed = false;
  req.on("close", () => {
    clientClosed = true;
  });

  try {
    const { fullText } = await streamChatCompletion(conversation, chat.model, (token) => {
      assembled += token;
      if (!clientClosed) {
        res.write(`event: token\ndata: ${JSON.stringify({ token })}\n\n`);
      }
    });

    await Message.create({
      chat: chat._id,
      user: req.user._id,
      role: "assistant",
      content: fullText,
    });

    chat.lastMessageAt = new Date();

    // Auto-generate a title from the first exchange
    if (chat.title === "New Chat" && history.length <= 1) {
      try {
        const generatedTitle = await generateCompletion(
          [
            {
              role: "system",
              content: "Summarize the following user message into a short 4-6 word chat title. Reply with only the title, no punctuation.",
            },
            { role: "user", content },
          ],
          chat.model
        );
        if (generatedTitle) chat.title = generatedTitle.slice(0, 60);
      } catch {
        // Title generation is best-effort; ignore failures
      }
    }

    await chat.save();

    if (!clientClosed) {
      res.write(`event: done\ndata: ${JSON.stringify({ title: chat.title })}\n\n`);
      res.end();
    }
  } catch (error) {
    if (!clientClosed) {
      res.write(`event: error\ndata: ${JSON.stringify({ message: error.message })}\n\n`);
      res.end();
    }
  }
});

// @desc    Regenerate the last assistant response
// @route   POST /api/chat/regenerate
// @access  Private
export const regenerateResponse = asyncHandler(async (req, res) => {
  const { chatId } = req.body;
  const chat = await Chat.findOne({ _id: chatId, user: req.user._id });

  if (!chat) {
    res.status(404);
    throw new Error("Conversation not found");
  }

  const lastMessage = await Message.findOne({ chat: chat._id, role: "assistant" }).sort({
    createdAt: -1,
  });

  if (lastMessage) {
    await lastMessage.deleteOne();
  }

  const history = await Message.find({ chat: chat._id }).sort({ createdAt: 1 });
  const conversation = [
    { role: "system", content: chat.systemPrompt },
    ...history.map((m) => ({ role: m.role, content: m.content })),
  ];

  res.writeHead(200, {
    "Content-Type": "text/event-stream",
    "Cache-Control": "no-cache",
    Connection: "keep-alive",
  });

  let assembled = "";
  let clientClosed = false;
  req.on("close", () => {
    clientClosed = true;
  });

  try {
    const { fullText } = await streamChatCompletion(conversation, chat.model, (token) => {
      assembled += token;
      if (!clientClosed) {
        res.write(`event: token\ndata: ${JSON.stringify({ token })}\n\n`);
      }
    });

    await Message.create({
      chat: chat._id,
      user: req.user._id,
      role: "assistant",
      content: fullText,
    });

    if (!clientClosed) {
      res.write(`event: done\ndata: {}\n\n`);
      res.end();
    }
  } catch (error) {
    if (!clientClosed) {
      res.write(`event: error\ndata: ${JSON.stringify({ message: error.message })}\n\n`);
      res.end();
    }
  }
});
