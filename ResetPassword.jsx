import React, { useEffect, useState } from "react";
import { NavLink, useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { useChat } from "../context/ChatContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useTheme } from "../context/ThemeContext.jsx";

const icons = {
  chat: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.38 8.38 0 01-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.38 8.38 0 013.8-.9h.5a8.48 8.48 0 018 8v.5z" />
    </svg>
  ),
  history: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M3 3v5h5" />
      <path d="M3.05 13A9 9 0 106 5.3L3 8" />
      <path d="M12 7v5l4 2" />
    </svg>
  ),
  documents: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
      <path d="M14 2v6h6" />
    </svg>
  ),
  settings: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 11-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 11-2.83-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 112.83-2.83l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 112.83 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" />
    </svg>
  ),
  profile: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  ),
  plus: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 5v14M5 12h14" />
    </svg>
  ),
  sun: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
    </svg>
  ),
  moon: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" />
    </svg>
  ),
  trash: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M3 6h18M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2m3 0v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6h14z" />
    </svg>
  ),
  edit: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
      <path d="M18.5 2.5a2.12 2.12 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  ),
};

const NAV_ITEMS = [
  { to: "/chat", label: "AI Chat", icon: icons.chat, end: false },
  { to: "/settings", label: "Settings", icon: icons.settings, end: false },
  { to: "/profile", label: "Profile", icon: icons.profile, end: false },
];

const Sidebar = ({ onClose }) => {
  const { chats, activeChatId, loadChats, openChat, startNewChat, renameChat, removeChat } = useChat();
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editValue, setEditValue] = useState("");
  const navigate = useNavigate();
  const params = useParams();

  useEffect(() => {
    loadChats();
  }, [loadChats]);

  useEffect(() => {
    const delay = setTimeout(() => loadChats(search), 300);
    return () => clearTimeout(delay);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const handleNewChat = () => {
    startNewChat();
    navigate("/chat");
    onClose?.();
  };

  const handleOpenChat = (id) => {
    openChat(id);
    navigate(`/chat/${id}`);
    onClose?.();
  };

  const handleRename = async (id) => {
    if (!editValue.trim()) {
      setEditingId(null);
      return;
    }
    try {
      await renameChat(id, editValue.trim());
    } catch {
      toast.error("Could not rename conversation");
    }
    setEditingId(null);
  };

  const handleDelete = async (id) => {
    try {
      await removeChat(id);
      if (params.id === id) navigate("/chat");
      toast.success("Conversation deleted");
    } catch {
      toast.error("Could not delete conversation");
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <div className="h-full w-72 flex flex-col bg-base-soft light:bg-white border-r border-white/10 light:border-slate-200">
      {/* Brand */}
      <div className="p-4 flex items-center gap-2.5">
        <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-accent-violet to-accent-teal flex items-center justify-center font-display font-bold text-white text-sm">
          AI
        </div>
        <span className="font-display font-semibold text-white light:text-slate-800">Support Assistant</span>
      </div>

      {/* New chat */}
      <div className="px-4">
        <button
          onClick={handleNewChat}
          className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-gradient-to-r from-accent-violet to-accent-violet-soft text-white font-medium text-sm shadow-glow hover:opacity-90 transition-all"
        >
          {icons.plus} New Chat
        </button>
      </div>

      {/* Nav */}
      <div className="px-4 mt-4 space-y-1">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              `flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors ${
                isActive
                  ? "bg-accent-violet/15 text-accent-violet-soft"
                  : "text-slate-400 hover:text-slate-100 hover:bg-white/5 light:hover:bg-slate-100"
              }`
            }
          >
            {item.icon}
            {item.label}
          </NavLink>
        ))}
      </div>

      {/* Search */}
      <div className="px-4 mt-4">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search chats..."
          className="w-full px-3 py-2 rounded-lg bg-white/5 light:bg-slate-100 border border-white/10 light:border-slate-200 text-sm text-slate-100 light:text-slate-800 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-accent-violet/50"
        />
      </div>

      {/* Conversation list */}
      <div className="flex-1 overflow-y-auto px-2 mt-3 space-y-0.5">
        <p className="px-2 text-xs uppercase tracking-wide text-slate-500 font-medium mb-1.5">
          Recent
        </p>
        {chats.length === 0 && (
          <p className="px-3 py-4 text-sm text-slate-500">No conversations yet. Start a new chat!</p>
        )}
        {chats.map((chat) => (
          <div
            key={chat._id}
            className={`group flex items-center gap-1 px-1 rounded-lg ${
              activeChatId === chat._id ? "bg-white/10 light:bg-slate-100" : "hover:bg-white/5 light:hover:bg-slate-50"
            }`}
          >
            {editingId === chat._id ? (
              <input
                autoFocus
                value={editValue}
                onChange={(e) => setEditValue(e.target.value)}
                onBlur={() => handleRename(chat._id)}
                onKeyDown={(e) => e.key === "Enter" && handleRename(chat._id)}
                className="flex-1 min-w-0 px-2 py-2 bg-transparent text-sm text-slate-100 light:text-slate-800 focus:outline-none"
              />
            ) : (
              <button
                onClick={() => handleOpenChat(chat._id)}
                className="flex-1 min-w-0 text-left px-2 py-2 text-sm text-slate-300 light:text-slate-700 truncate"
              >
                {chat.title}
              </button>
            )}
            <div className="hidden group-hover:flex items-center gap-1 pr-1">
              <button
                onClick={() => {
                  setEditingId(chat._id);
                  setEditValue(chat.title);
                }}
                className="p-1 text-slate-500 hover:text-accent-violet-soft"
                title="Rename"
              >
                {icons.edit}
              </button>
              <button
                onClick={() => handleDelete(chat._id)}
                className="p-1 text-slate-500 hover:text-accent-rose"
                title="Delete"
              >
                {icons.trash}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Footer: user + theme + logout */}
      <div className="p-4 border-t border-white/10 light:border-slate-200 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="h-8 w-8 rounded-full bg-accent-teal/20 text-accent-teal flex items-center justify-center text-sm font-semibold shrink-0">
              {user?.name?.[0]?.toUpperCase() || "U"}
            </div>
            <div className="min-w-0">
              <p className="text-sm text-slate-100 light:text-slate-800 truncate">{user?.name}</p>
              <p className="text-xs text-slate-500 truncate">{user?.email}</p>
            </div>
          </div>
          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg text-slate-400 hover:text-accent-violet-soft hover:bg-white/5 transition-colors shrink-0"
            title="Toggle theme"
          >
            {theme === "dark" ? icons.sun : icons.moon}
          </button>
        </div>
        <button
          onClick={handleLogout}
          className="w-full py-2 rounded-lg text-sm text-slate-400 hover:text-accent-rose hover:bg-white/5 light:hover:bg-slate-100 transition-colors"
        >
          Log out
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
