@tailwind base;
@tailwind components;
@tailwind utilities;

html,
body,
#root {
  height: 100%;
}

body {
  @apply font-body antialiased bg-base text-slate-100 transition-colors duration-200;
}

body.light {
  @apply bg-base-light text-slate-800;
}

::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}
::-webkit-scrollbar-track {
  background: transparent;
}
::-webkit-scrollbar-thumb {
  background: rgba(124, 92, 252, 0.35);
  border-radius: 999px;
}
::-webkit-scrollbar-thumb:hover {
  background: rgba(124, 92, 252, 0.55);
}

.glass {
  @apply bg-white/5 backdrop-blur-lg border border-white/10;
}

.light .glass {
  @apply bg-white/70 backdrop-blur-lg border border-slate-200;
}

/* Markdown content inside chat bubbles */
.prose-chat p {
  margin: 0.5em 0;
  line-height: 1.65;
}
.prose-chat p:first-child {
  margin-top: 0;
}
.prose-chat p:last-child {
  margin-bottom: 0;
}
.prose-chat pre {
  @apply bg-black/40 border border-white/10 rounded-xl p-4 overflow-x-auto text-sm my-3;
}
.light .prose-chat pre {
  @apply bg-slate-900 border-slate-800;
}
.prose-chat code {
  @apply font-mono text-[0.85em];
}
.prose-chat :not(pre) > code {
  @apply bg-accent-violet/15 text-accent-violet-soft px-1.5 py-0.5 rounded-md;
}
.prose-chat ul,
.prose-chat ol {
  @apply pl-5 my-2 space-y-1;
}
.prose-chat ul {
  list-style-type: disc;
}
.prose-chat ol {
  list-style-type: decimal;
}
.prose-chat a {
  @apply text-accent-teal underline underline-offset-2;
}
.prose-chat blockquote {
  @apply border-l-2 border-accent-violet/50 pl-3 italic opacity-80;
}
.prose-chat h1,
.prose-chat h2,
.prose-chat h3 {
  @apply font-display font-semibold mt-4 mb-2;
}
.prose-chat table {
  @apply w-full text-sm my-3 border-collapse;
}
.prose-chat th,
.prose-chat td {
  @apply border border-white/10 px-3 py-1.5 text-left;
}

/* Typing indicator dots */
.typing-dot {
  animation: blink 1.2s infinite;
}
.typing-dot:nth-child(2) {
  animation-delay: 0.2s;
}
.typing-dot:nth-child(3) {
  animation-delay: 0.4s;
}
