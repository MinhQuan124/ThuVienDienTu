"use client";

import { useEffect, useMemo, useState } from "react";
import axiosClient from "@/api/axiosClient";

/**
 * bookId: string
 * pages: number[] (PHẢI là pageNumber THẬT)
 */
export function useBookNotesQuery(bookId, pages = []) {
  const [notesByPage, setNotesByPage] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  // 🔑 normalize + stable pages
  const normalizedPages = useMemo(() => {
    return Array.from(new Set(pages))
      .filter((p) => typeof p === "number" && p > 0)
      .sort((a, b) => a - b);
  }, [pages]);

  const pageKey = normalizedPages.join(",");

  useEffect(() => {
    if (!bookId) return;
    if (normalizedPages.length === 0) return;

    let cancelled = false;
    setLoading(true);
    setError(false);

    axiosClient
      .get(`/api/book-notes/${bookId}`, {
        params: { pages: normalizedPages },
      })
      .then((res) => {
        if (cancelled) return;

        const rawNotes = Array.isArray(res.data) ? res.data : [];
        const grouped = {};

        for (const n of rawNotes) {
          const pageNumber = n.pageNumber ?? n.PageNumber;
          const startOffset = n.startOffset ?? n.StartOffset;
          const endOffset = n.endOffset ?? n.EndOffset;

          if (
            typeof pageNumber !== "number" ||
            typeof startOffset !== "number" ||
            typeof endOffset !== "number"
          ) {
            continue;
          }

          const note = {
            ...n,
            pageNumber,
            startOffset,
            endOffset,
            color: n.color ?? "#fde047",
          };

          if (!grouped[pageNumber]) grouped[pageNumber] = [];
          grouped[pageNumber].push(note);
        }

        Object.values(grouped).forEach((arr) =>
          arr.sort((a, b) => a.startOffset - b.startOffset),
        );

        // ✅ CHỈ merge những page API trả về
        setNotesByPage((prev) => ({
          ...prev,
          ...grouped,
        }));
      })
      .catch((err) => {
        if (!cancelled) {
          console.error("❌ fetch book notes failed", err);
          setError(true);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [bookId, pageKey]);

  return { notesByPage, setNotesByPage, loading, error };
}
