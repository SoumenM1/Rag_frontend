"use client";
import type { ConversationItem } from "@/lib/types";

interface Props {
  items: ConversationItem[];
  activeId: string | null;
  onSelect: (id: string | null) => void;
  onDelete: (id: string) => void;
}

export function ConversationList({ items, activeId, onSelect, onDelete }: Props) {
  return (
    <section aria-labelledby="conv-h" className="flex min-h-0 flex-col border-t border-rule">
      <div className="flex items-center justify-between px-4 pt-3">
        <h2 id="conv-h" className="text-sm font-semibold">Conversations</h2>
        <button className="text-xs underline" onClick={() => onSelect(null)}>New chat</button>
      </div>
      <ul className="mt-2 max-h-56 space-y-0.5 overflow-y-auto px-2 pb-3">
        {items.length === 0 && <li className="px-2 py-2 text-sm text-muted">No conversations yet.</li>}
        {items.map((c) => (
          <li key={c.id} className={`group flex items-center rounded-md ${c.id === activeId ? "bg-ink/10" : "hover:bg-ink/5"}`}>
            <button className="min-w-0 flex-1 truncate px-2 py-1.5 text-left text-sm" onClick={() => onSelect(c.id)} aria-current={c.id === activeId}>
              {c.title}
            </button>
            <button className="px-2 text-xs text-muted opacity-0 hover:text-alert focus:opacity-100 group-hover:opacity-100" onClick={() => onDelete(c.id)} aria-label={`Delete conversation ${c.title}`}>
              Delete
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
