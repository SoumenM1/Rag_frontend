"use client";
import { useRef, useState } from "react";
import { api } from "@/lib/api";
import { formatBytes } from "@/lib/format";
import type { DocumentItem } from "@/lib/types";

interface Props {
  documents: DocumentItem[];
  loading: boolean;
  scope: Set<string>;
  onScopeChange: (next: Set<string>) => void;
  onChanged: () => Promise<void> | void;
}

export function DocumentPanel({ documents, loading, scope, onScopeChange, onChanged }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(0);
  const [notice, setNotice] = useState<string | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);

  async function upload(files: FileList | File[]) {
    setNotice(null);
    for (const file of Array.from(files)) {
      setUploading((n) => n + 1);
      try {
        await api.uploadDocument(file);
      } catch (e) {
        setNotice(`${file.name}: ${e instanceof Error ? e.message : "upload failed"}`);
      } finally {
        setUploading((n) => n - 1);
      }
    }
    await onChanged();
  }

  async function remove(id: string) {
    setConfirmId(null);
    try {
      await api.deleteDocument(id);
      const next = new Set(scope);
      next.delete(id);
      onScopeChange(next);
    } catch (e) {
      setNotice(e instanceof Error ? e.message : "Could not delete.");
    }
    await onChanged();
  }

  function toggle(id: string) {
    const next = new Set(scope);
    next.has(id) ? next.delete(id) : next.add(id);
    onScopeChange(next);
  }

  return (
    <section aria-labelledby="docs-h" className="flex min-h-0 flex-col">
      <div className="flex items-center justify-between px-4 pt-4">
        <h2 id="docs-h" className="text-sm font-semibold">Documents</h2>
        {scope.size > 0 && (
          <button className="text-xs text-muted underline" onClick={() => onScopeChange(new Set())}>
            Search all
          </button>
        )}
      </div>

      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => { e.preventDefault(); setDragging(false); void upload(e.dataTransfer.files); }}
        className={`mx-4 mt-3 rounded-md border border-dashed p-4 text-center text-sm ${dragging ? "border-ink bg-marker/30" : "border-rule bg-white"}`}
      >
        <button className="btn-primary" onClick={() => input.current?.click()} disabled={uploading > 0}>
          {uploading > 0 ? "Uploading…" : "Upload documents"}
        </button>
        <p className="mt-2 text-xs text-muted">PDF, Word, TXT or Markdown. Drop files here. Uploading a file with the same name replaces the older version.</p>
        <input ref={input} type="file" multiple hidden accept=".pdf,.docx,.txt,.md" onChange={(e) => { if (e.target.files) void upload(e.target.files); e.target.value = ""; }} />
      </div>

      {notice && <p role="alert" className="mx-4 mt-2 text-xs text-alert">{notice}</p>}

      <ul className="mt-3 min-h-0 flex-1 space-y-1 overflow-y-auto px-2 pb-2">
        {!loading && documents.length === 0 && <li className="px-2 py-3 text-sm text-muted">Nothing uploaded yet.</li>}
        {documents.map((d) => (
          <li key={d.id} className="rounded-md px-2 py-2 hover:bg-ink/5">
            <div className="flex items-start gap-2">
              <input
                type="checkbox"
                aria-label={`Only search ${d.name}`}
                className="mt-1"
                disabled={d.status !== "ready"}
                checked={scope.has(d.id)}
                onChange={() => toggle(d.id)}
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium" title={d.name}>{d.name}</p>
                <p className="text-xs text-muted">
                  {d.status === "ready" && `${d.pageCount ? `${d.pageCount} pages · ` : ""}${formatBytes(d.sizeBytes)}`}
                  {d.status === "processing" && "Reading and indexing…"}
                  {d.version > 1 && d.status === "ready" && ` · version ${d.version}`}
                </p>
                {d.status === "failed" && <p role="alert" className="text-xs text-alert">{d.error}</p>}
                {d.warning && <p className="mt-1 rounded bg-marker/40 px-1.5 py-1 text-xs">{d.warning}</p>}
              </div>
              {confirmId === d.id ? null : (
                <button className="text-xs text-muted hover:text-alert" onClick={() => setConfirmId(d.id)} aria-label={`Delete ${d.name}`}>Delete</button>
              )}
            </div>
            {confirmId === d.id && (
              <div className="mt-2 rounded border border-alert/30 bg-white p-2 text-xs">
                <p>Permanently delete this document, all its versions, and any chat that quoted it?</p>
                <div className="mt-2 flex gap-2">
                  <button className="btn bg-alert text-white" onClick={() => remove(d.id)}>Delete permanently</button>
                  <button className="btn-ghost" onClick={() => setConfirmId(null)}>Cancel</button>
                </div>
              </div>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
