# AI Support Assistant

A full-stack AI customer support chatbot with real-time streaming responses, conversation history, and a modern glassmorphism UI — built with React, Node/Express, MongoDB, and the OpenAI API.

![Node](https://img.shields.io/badge/node-%3E%3D18-339933) ![License](https://img.shields.io/badge/license-MIT-blue)

---

## Features (Phase 1 — included in this build)

- **Authentication** — register, login, logout, forgot/reset password, JWT-protected routes
- **Real-time chat** — token-by-token streaming via Server-Sent Events, stop generating, regenerate response
- **Conversation management** — new chat, rename, delete, search, auto-generated titles
- **Rich messages** — Markdown rendering, syntax-highlighted code blocks, copy-to-clipboard
- **Modern UI** — dark/light mode, glassmorphism, responsive (mobile/tablet/desktop), animated with Framer Motion
- **Settings** — theme, AI model, font size, language, notification preferences
- **Security** — Helmet, rate limiting (general/auth/chat tiers), Mongo sanitization, JWT verification, bcrypt hashing
- **Clean architecture** — MVC backend, React Context state management, reusable components

## Deferred to Phase 2

These require external service credentials to be genuinely useful, so they're intentionally left out of this pass rather than shipped as non-functional scaffolding:

- Retrieval-Augmented Generation (RAG) + vector DB (Pinecone/Qdrant) for the Knowledge Base
- File uploads to Cloudinary (PDF/DOCX/TXT/image ingestion)
- Transactional email for password reset (currently returns a dev token in the API response instead)
- Full admin panel (user management, chat logs, analytics dashboard)
- Personal productivity suite (Notes, To-Do, Bookmarks, Reminders)

Ask and these can be built next, once you have the relevant API keys/accounts.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 (Vite), Tailwind CSS, React Router, Framer Motion, React Markdown, Highlight.js, React Hot Toast |
| Backend | Node.js, Express.js |
| Database | MongoDB (Mongoose) |
| Auth | JWT, bcrypt |
| AI | OpenAI API (or any OpenAI-compatible endpoint), streaming completions |

---

## Project Structure

```
ai-support-assistant/
├── client/                 # React + Vite frontend
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/           # Route-level pages
│   │   ├── layouts/         # Dashboard shell layout
│   │   ├── context/         # Auth, Theme, Chat state
│   │   ├── services/        # API client + SSE streaming
│   │   └── index.css
│   ├── tailwind.config.js
│   └── package.json
└── server/                 # Node/Express backend
    ├── controllers/
    ├── routes/
    ├── models/              # User, Chat, Message, Settings
    ├── middleware/          # auth, errors, rate limiting
    ├── services/            # OpenAI streaming service
    ├── config/              # DB connection
    └── server.js
```

---

## Getting Started

### Prerequisites

- Node.js 18+
- A MongoDB connection string (local or [MongoDB Atlas](https://www.mongodb.com/atlas))
- An OpenAI API key (or a compatible provider's key + base URL)

### 1. Clone and install

```bash
cd ai-support-assistant

# Backend
cd server
npm install
cp .env.example .env   # then fill in your values

# Frontend
cd ../client
npm install
cp .env.example .env   # then fill in your values
```

### 2. Configure environment variables

**`server/.env`**

```
NODE_ENV=development
PORT=5000
CLIENT_URL=http://localhost:5173
MONGO_URI=your-mongodb-connection-string
JWT_SECRET=a-long-random-string
JWT_EXPIRES_IN=7d
OPENAI_API_KEY=sk-...
OPENAI_BASE_URL=https://api.openai.com/v1
OPENAI_MODEL=gpt-4o-mini
```

**`client/.env`**

```
VITE_API_URL=http://localhost:5000/api
```

### 3. Run the app

```bash
# Terminal 1 — backend
cd server
npm run dev

# Terminal 2 — frontend
cd client
npm run dev
```

Visit `http://localhost:5173`, register an account, and start chatting.

---

## API Reference

All routes are prefixed with `/api`. Protected routes require `Authorization: Bearer <token>`.

### Auth

| Method | Route | Description |
|---|---|---|
| POST | `/auth/register` | Create an account |
| POST | `/auth/login` | Log in |
| POST | `/auth/logout` | Log out (protected) |
| GET | `/auth/profile` | Get current user (protected) |
| PUT | `/auth/profile` | Update current user (protected) |
| POST | `/auth/forgot-password` | Request a reset token |
| PUT | `/auth/reset-password/:token` | Reset password with token |

### Chat

| Method | Route | Description |
|---|---|---|
| GET | `/chat/history` | List conversations (supports `?search=`) |
| GET | `/chat/:id` | Get a conversation + its messages |
| POST | `/chat/new` | Create an empty conversation |
| PUT | `/chat/rename` | Rename a conversation |
| DELETE | `/chat/:id` | Delete a conversation |
| POST | `/chat/message` | Send a message; streams the AI reply via SSE |
| POST | `/chat/regenerate` | Regenerate the last assistant reply via SSE |

### Settings

| Method | Route | Description |
|---|---|---|
| GET | `/settings` | Get current user's settings |
| PUT | `/settings` | Update settings |

---

## Deployment

### Backend → Render

1. Push this repo to GitHub.
2. Create a new **Web Service** on [Render](https://render.com), pointing at the `server/` directory.
3. Build command: `npm install` · Start command: `npm start`.
4. Add the environment variables from `server/.env.example` in the Render dashboard.
5. Set `CLIENT_URL` to your deployed frontend URL (for CORS).

### Frontend → Vercel

1. Import the repo into [Vercel](https://vercel.com), setting the root directory to `client/`.
2. Framework preset: Vite.
3. Add `VITE_API_URL` pointing at your deployed Render backend, e.g. `https://your-api.onrender.com/api`.
4. Deploy.

---

## Security Notes

- Rotate `JWT_SECRET` and never commit real `.env` files.
- The forgot-password endpoint currently returns the reset token directly in development (`devResetToken`) since no email provider is wired up yet — remove this before going to production and connect a transactional email service (e.g. Resend, SendGrid, Postmark).
- Rate limits are tiered: general API (200 req/15 min), auth (20 req/15 min), chat messages (30 req/min) — tune these for your expected traffic.

---

## License

MIT — use this as a starting point for your own product.
