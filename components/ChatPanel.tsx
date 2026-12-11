"use client";
import { useEffect, useRef, useState } from "react";
import type { ChatMessage } from "@/lib/types";
import { MessageView } from "./MessageView";

interface Props {
  messages: ChatMessage[];
  sending: boolean;
  error: string | null;
  hasDocuments: boolean;
  scopeCount: number;
  onSend: (text: string) => Promise<boolean>;
}

export function ChatPanel({ messages, sending, error, hasDocuments, scopeCount, onSend }: Props) {
  const [text, setText] = useState("");
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => { end.current?.scrollIntoView({ block: "end" }); }, [messages, sending]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const q = text.trim();
    if (!q || sending) return;
    setText("");
    if (!(await onSend(q))) setText(q); // restore the question if sending failed
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-6 md:px-10" aria-live="polite">
        <div className="mx-auto max-w-3xl space-y-6">
          {messages.length === 0 && (
            <div className="pt-16 text-center">
              <h2 className="font-serif text-2xl">{hasDocuments ? "What do you want to know?" : "Start by uploading a document"}</h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-muted">
                {hasDocuments
                  ? "Ask in plain language. Each answer shows the exact passage it came from, or says it can't find one."
                  : "Add a contract, policy or report on the left, then ask it questions."}
              </p>
            </div>
          )}
          {messages.map((m) => <MessageView key={m.id} m={m} />)}
          {sending && <p className="text-sm text-muted">Searching your documents…</p>}
          {error && <p role="alert" className="text-sm text-alert">{error}</p>}
          <div ref={end} />
        </div>
      </div>

      <form onSubmit={submit} className="border-t border-rule bg-paper px-4 py-3 md:px-10">
        <div className="mx-auto flex max-w-3xl items-end gap-2">
          <label htmlFor="q" className="sr-only">Your question</label>
          <textarea
            id="q"
            rows={1}
            value={text}
            maxLength={2000}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); e.currentTarget.form?.requestSubmit(); } }}
            placeholder={scopeCount ? `Ask about the ${scopeCount} selected document${scopeCount > 1 ? "s" : ""}…` : "Ask about your documents…"}
            className="input max-h-40 resize-none"
          />
          <button type="submit" className="btn-primary" disabled={sending || !text.trim()}>Ask</button>
        </div>
      </form>
    </div>
  );
}
