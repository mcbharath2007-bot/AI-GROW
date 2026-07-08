import api, { API_BASE } from "./api.js";

export const getChatHistory = async (search = "") => {
  const { data } = await api.get("/chat/history", { params: { search } });
  return data.data;
};

export const getChatMessages = async (chatId) => {
  const { data } = await api.get(`/chat/${chatId}`);
  return data.data;
};

export const createChat = async () => {
  const { data } = await api.post("/chat/new", {});
  return data.data;
};

export const renameChat = async (chatId, title) => {
  const { data } = await api.put("/chat/rename", { chatId, title });
  return data.data;
};

export const deleteChat = async (chatId) => {
  const { data } = await api.delete(`/chat/${chatId}`);
  return data;
};

/**
 * Streams an AI response using Server-Sent Events over fetch.
 * @param {{chatId?: string, content: string}} payload
 * @param {{onMeta?: Function, onToken: Function, onDone?: Function, onError?: Function}} handlers
 * @param {string} endpoint - API path to POST to (defaults to sending a new message)
 * @returns {() => void} abort function
 */
export const streamMessage = (payload, { onMeta, onToken, onDone, onError }, endpoint = "/chat/message") => {
  const controller = new AbortController();
  const token = localStorage.getItem("token");

  (async () => {
    try {
      const response = await fetch(`${API_BASE}${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: token ? `Bearer ${token}` : "",
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      if (!response.ok || !response.body) {
        const errBody = await response.json().catch(() => ({}));
        throw new Error(errBody.message || "Failed to reach the AI service");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split("\n\n");
        buffer = events.pop();

        for (const rawEvent of events) {
          const lines = rawEvent.split("\n");
          const eventLine = lines.find((l) => l.startsWith("event:"));
          const dataLine = lines.find((l) => l.startsWith("data:"));
          if (!eventLine || !dataLine) continue;

          const eventName = eventLine.replace("event:", "").trim();
          const data = JSON.parse(dataLine.replace("data:", "").trim() || "{}");

          if (eventName === "meta") onMeta?.(data);
          if (eventName === "token") onToken?.(data.token);
          if (eventName === "done") onDone?.(data);
          if (eventName === "error") onError?.(new Error(data.message));
        }
      }
    } catch (error) {
      if (error.name !== "AbortError") {
        onError?.(error);
      }
    }
  })();

  return () => controller.abort();
};

export const regenerateResponse = (chatId, handlers) => {
  return streamMessage({ chatId }, handlers, "/chat/regenerate");
};
