"use client";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { useDocuments } from "@/hooks/useDocuments";
import { api, ApiError } from "@/lib/api";
import type { ChatMessage, ConversationItem, User } from "@/lib/types";
import { ChatPanel } from "./ChatPanel";
import { ConversationList } from "./ConversationList";
import { DocumentPanel } from "./DocumentPanel";

export function Workspace() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [conversations, setConversations] = useState<ConversationItem[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [scope, setScope] = useState<Set<string>>(new Set());
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { documents, loading, refresh: refreshDocs } = useDocuments(user !== null);

  useEffect(() => {
    api.me().then(setUser).catch(() => router.replace("/login"));
  }, [router]);

  const refreshConversations = useCallback(async () => {
    const list = await api.listConversations().catch(() => null);
    if (list) setConversations(list);
    return list;
  }, []);

  useEffect(() => { if (user) void refreshConversations(); }, [user, refreshConversations]);

  async function select(id: string | null) {
    setError(null);
    setActiveId(id);
    setSidebarOpen(false);
    setMessages(id ? await api.getConversation(id).catch(() => []) : []);
  }

  async function send(text: string) {
    setError(null);
    setSending(true);
    const pending: ChatMessage = { id: `tmp-${Date.now()}`, role: "user", content: text, citations: [], refused: false, createdAt: "" };
    setMessages((m) => [...m, pending]);
    try {
      const ready = documents.filter((d) => d.status === "ready").map((d) => d.id);
      const ids = [...scope].filter((id) => ready.includes(id));
      const res = await api.ask(text, activeId ?? undefined, ids.length ? ids : undefined);
      setActiveId(res.conversationId);
      setMessages((m) => [...m, res.message]);
      void refreshConversations();
      return true;
    } catch (e) {
      setMessages((m) => m.filter((x) => x.id !== pending.id));
      if (e instanceof ApiError && e.status === 401) router.replace("/login");
      setError(e instanceof Error ? e.message : "Something went wrong.");
      return false;
    } finally {
      setSending(false);
    }
  }

  async function removeConversation(id: string) {
    await api.deleteConversation(id).catch(() => {});
    if (id === activeId) await select(null);
    await refreshConversations();
  }

  // Deleting a document also deletes conversations that quoted it, so resync everything.
  async function documentsChanged() {
    await refreshDocs();
    const list = await refreshConversations();
    if (activeId && list && !list.some((c) => c.id === activeId)) await select(null);
  }

  async function signOut() {
    await api.logout().catch(() => {});
    router.replace("/login");
  }

  async function deleteAccount() {
    if (!window.confirm("Permanently delete your account and everything you uploaded? This cannot be undone.")) return;
    await api.deleteAccount();
    router.replace("/register");
  }

  if (!user) return <main className="grid min-h-screen place-items-center text-sm text-muted">Loading…</main>;

  const hasReady = documents.some((d) => d.status === "ready");

  return (
    <div className="flex h-screen">
      <aside className={`${sidebarOpen ? "flex" : "hidden"} z-10 w-full flex-col border-r border-rule bg-paper md:flex md:w-80 md:shrink-0`}>
        <header className="flex items-center justify-between px-4 py-3">
          <span className="font-serif text-lg">DocChat</span>
          <div className="relative">
            <button className="btn-ghost text-xs" onClick={() => setMenuOpen(!menuOpen)} aria-expanded={menuOpen}>{user.email}</button>
            {menuOpen && (
              <div className="absolute right-0 z-20 mt-1 w-48 rounded-md border border-rule bg-white p-1 text-sm shadow-md">
                <button className="block w-full rounded px-3 py-2 text-left hover:bg-ink/5" onClick={signOut}>Sign out</button>
                <button className="block w-full rounded px-3 py-2 text-left text-alert hover:bg-ink/5" onClick={deleteAccount}>Delete account and data</button>
              </div>
            )}
          </div>
        </header>
        <div className="flex min-h-0 flex-1 flex-col">
          <DocumentPanel documents={documents} loading={loading} scope={scope} onScopeChange={setScope} onChanged={documentsChanged} />
        </div>
        <ConversationList items={conversations} activeId={activeId} onSelect={select} onDelete={removeConversation} />
      </aside>

      <main className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center border-b border-rule px-4 py-2 md:hidden">
          <button className="btn-ghost" onClick={() => setSidebarOpen(!sidebarOpen)}>{sidebarOpen ? "Back to chat" : "Documents and history"}</button>
        </div>
        <ChatPanel messages={messages} sending={sending} error={error} hasDocuments={hasReady} scopeCount={scope.size} onSend={send} />
      </main>
    </div>
  );
}
