"use client";
import { useState } from "react";
import { splitAroundQuote } from "@/lib/format";
import type { Citation } from "@/lib/types";

function CitationCard({ c }: { c: Citation }) {
  const [open, setOpen] = useState(false);
  const parts = splitAroundQuote(c.context, c.quote);
  return (
    <li className="rounded-md border border-rule bg-white p-3">
      <p className="text-xs text-muted">
        <span className="font-medium text-ink">{c.documentName}</span>
        {c.version > 1 && ` (v${c.version})`}
        {c.page !== null && ` · page ${c.page}`}
        <span className="ml-2 text-verified">quote matched in source</span>
      </p>
      <blockquote className="mt-1.5 font-serif text-[15px] leading-relaxed">
        <mark>{c.quote}</mark>
      </blockquote>
      <button className="mt-2 text-xs text-muted underline" aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? "Hide surrounding text" : "Show surrounding text"}
      </button>
      {open && (
        <p className="mt-2 whitespace-pre-wrap border-l-2 border-rule pl-3 font-serif text-sm leading-relaxed text-muted">
          {parts ? (<>{parts[0]}<mark>{parts[1]}</mark>{parts[2]}</>) : c.context}
        </p>
      )}
    </li>
  );
}

export function CitationList({ citations }: { citations: Citation[] }) {
  if (!citations.length) return null;
  return (
    <div className="mt-3">
      <p className="text-xs font-medium text-muted">Sources</p>
      <ul className="mt-1.5 space-y-2">
        {citations.map((c, i) => <CitationCard key={`${c.chunkId}-${i}`} c={c} />)}
      </ul>
    </div>
  );
}
