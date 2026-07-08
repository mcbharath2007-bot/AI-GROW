import React, { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import TypingIndicator from "./TypingIndicator.jsx";

const CopyIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="9" y="9" width="13" height="13" rx="2" />
    <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
  </svg>
);

const RegenerateIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M23 4v6h-6M1 20v-6h6" />
    <path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15" />
  </svg>
);

const MessageBubble = ({ message, isLast, onRegenerate, isStreaming }) => {
  const isUser = message.role === "user";
  const isEmptyStreaming = message._id === "streaming" && !message.content;

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content);
    toast.success("Copied to clipboard");
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className={`flex ${isUser ? "justify-end" : "justify-start"} px-4 md:px-0`}
    >
      <div className={`group max-w-[85%] md:max-w-[70%] ${isUser ? "order-2" : ""}`}>
        <div
          className={`rounded-2xl px-4 py-3 ${
            isUser
              ? "bg-gradient-to-br from-accent-violet to-accent-violet-soft text-white rounded-br-sm"
              : "glass rounded-bl-sm text-slate-100 light:text-slate-800"
          }`}
        >
          {isEmptyStreaming ? (
            <TypingIndicator />
          ) : isUser ? (
            <p className="whitespace-pre-wrap leading-relaxed">{message.content}</p>
          ) : (
            <div className="prose-chat">
              <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeHighlight]}>
                {message.content}
              </ReactMarkdown>
            </div>
          )}
        </div>

        {!isEmptyStreaming && message.content && (
          <div
            className={`flex gap-2 mt-1.5 opacity-0 group-hover:opacity-100 transition-opacity ${
              isUser ? "justify-end" : "justify-start"
            }`}
          >
            <button
              onClick={handleCopy}
              className="flex items-center gap-1 text-xs text-slate-500 hover:text-accent-violet-soft transition-colors"
            >
              <CopyIcon /> Copy
            </button>
            {!isUser && isLast && !isStreaming && (
              <button
                onClick={onRegenerate}
                className="flex items-center gap-1 text-xs text-slate-500 hover:text-accent-violet-soft transition-colors"
              >
                <RegenerateIcon /> Regenerate
              </button>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default MessageBubble;
