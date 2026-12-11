import type { ChatMessage, ConversationItem, DocumentItem, User } from "./types";

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const isForm = init.body instanceof FormData;
  const res = await fetch(`/api${path}`, {
    credentials: "same-origin",
    ...init,
    headers: { ...(init.body && !isForm ? { "Content-Type": "application/json" } : {}), ...init.headers },
  });
  if (res.status === 204) return undefined as T;
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(res.status, data?.error?.message ?? "Something went wrong. Please try again.");
  return data as T;
}

const json = (body: unknown): RequestInit => ({ method: "POST", body: JSON.stringify(body) });

export const api = {
  me: () => request<{ user: User }>("/auth/me").then((r) => r.user),
  login: (email: string, password: string) => request<{ user: User }>("/auth/login", json({ email, password })),
  register: (email: string, password: string) => request<{ user: User }>("/auth/register", json({ email, password })),
  logout: () => request<void>("/auth/logout", { method: "POST" }),
  deleteAccount: () => request<void>("/auth/me", { method: "DELETE" }),

  listDocuments: () => request<{ documents: DocumentItem[] }>("/documents").then((r) => r.documents),
  uploadDocument: (file: File) => {
    const form = new FormData();
    form.append("file", file);
    return request<{ document: DocumentItem }>("/documents", { method: "POST", body: form }).then((r) => r.document);
  },
  deleteDocument: (id: string) => request<void>(`/documents/${id}`, { method: "DELETE" }),

  listConversations: () => request<{ conversations: ConversationItem[] }>("/conversations").then((r) => r.conversations),
  getConversation: (id: string) => request<{ messages: ChatMessage[] }>(`/conversations/${id}`).then((r) => r.messages),
  deleteConversation: (id: string) => request<void>(`/conversations/${id}`, { method: "DELETE" }),
  ask: (message: string, conversationId?: string, documentIds?: string[]) =>
    request<{ conversationId: string; message: ChatMessage }>("/chat", json({ message, conversationId, documentIds })),
};
