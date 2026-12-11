export interface User {
  id: string;
  email: string;
}

export type DocStatus = "processing" | "ready" | "failed" | "superseded";

export interface DocumentItem {
  id: string;
  name: string;
  version: number;
  status: DocStatus;
  error: string | null;
  warning: string | null;
  sizeBytes: number;
  pageCount: number | null;
  chunkCount: number | null;
  createdAt: string;
}

export interface Citation {
  chunkId: string;
  documentId: string;
  documentName: string;
  version: number;
  page: number | null;
  quote: string;
  context: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  citations: Citation[];
  refused: boolean;
  createdAt: string;
}

export interface ConversationItem {
  id: string;
  title: string;
  updatedAt: string;
}
