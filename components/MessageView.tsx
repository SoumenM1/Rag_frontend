import type { ChatMessage } from "@/lib/types";
import { CitationList } from "./CitationList";

export function MessageView({ m }: { m: ChatMessage }) {
  if (m.role === "user") {
    return (
      <div className="flex justify-end">
        <p className="max-w-[85%] whitespace-pre-wrap rounded-lg bg-ink px-4 py-2.5 text-sm text-white">{m.content}</p>
      </div>
    );
  }
  return (
    <article className="max-w-[46rem]" aria-label="Answer">
      {m.refused ? (
        <p className="rounded-md border border-rule bg-white px-4 py-3 text-sm text-muted">{m.content}</p>
      ) : (
        <p className="whitespace-pre-wrap font-serif text-[17px] leading-relaxed">{m.content}</p>
      )}
      <CitationList citations={m.citations} />
    </article>
  );
}
