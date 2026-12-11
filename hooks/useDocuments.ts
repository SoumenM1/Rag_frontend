"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { api } from "@/lib/api";
import type { DocumentItem } from "@/lib/types";

/** Loads documents and polls while any are still being processed. */
export function useDocuments(enabled: boolean) {
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const refresh = useCallback(async () => {
    try {
      setDocuments(await api.listDocuments());
    } catch {
      /* keep the previous list; the next poll or action will surface real errors */
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (enabled) void refresh();
  }, [enabled, refresh]);

  const processing = documents.some((d) => d.status === "processing");
  useEffect(() => {
    if (!processing) return;
    timer.current = setTimeout(refresh, 2000);
    return () => clearTimeout(timer.current);
  }, [processing, documents, refresh]);

  return { documents, loading, refresh };
}
