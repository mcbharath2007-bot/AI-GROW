import React, { useRef, useState } from "react";

const SendIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M22 2L11 13" />
    <path d="M22 2l-7 20-4-9-9-4 20-7z" />
  </svg>
);

const StopIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
    <rect x="6" y="6" width="12" height="12" rx="2" />
  </svg>
);

const ChatInput = ({ onSend, isStreaming, onStop }) => {
  const [value, setValue] = useState("");
  const textareaRef = useRef(null);

  const handleInput = (e) => {
    setValue(e.target.value);
    const el = textareaRef.current;
    if (el) {
      el.style.height = "auto";
      el.style.height = `${Math.min(el.scrollHeight, 200)}px`;
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!value.trim() || isStreaming) return;
    onSend(value.trim());
    setValue("");
    if (textareaRef.current) textareaRef.current.style.height = "auto";
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="px-4 pb-4 md:pb-6">
      <div className="max-w-3xl mx-auto glass rounded-2xl p-2 flex items-end gap-2 shadow-glass">
        <textarea
          ref={textareaRef}
          value={value}
          onChange={handleInput}
          onKeyDown={handleKeyDown}
          rows={1}
          placeholder="Message AI Support Assistant..."
          className="flex-1 bg-transparent resize-none px-3 py-2.5 text-slate-100 placeholder:text-slate-500 focus:outline-none max-h-[200px]"
        />
        {isStreaming ? (
          <button
            type="button"
            onClick={onStop}
            className="shrink-0 h-10 w-10 rounded-xl bg-white/10 hover:bg-white/15 flex items-center justify-center text-slate-200 transition-colors"
            title="Stop generating"
          >
            <StopIcon />
          </button>
        ) : (
          <button
            type="submit"
            disabled={!value.trim()}
            className="shrink-0 h-10 w-10 rounded-xl bg-gradient-to-br from-accent-violet to-accent-violet-soft disabled:opacity-40 flex items-center justify-center text-white transition-all"
            title="Send message"
          >
            <SendIcon />
          </button>
        )}
      </div>
      <p className="text-center text-xs text-slate-500 mt-2">
        AI can make mistakes. Verify important information.
      </p>
    </form>
  );
};

export default ChatInput;
