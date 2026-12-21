"use client";

import { useEffect, useState } from "react";
import axiosClient from "@/api/axiosClient";

export function useBookNotes(bookId, pages = []) {
  const [notesByPage, setNotesByPage] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  /* =====================
     FETCH NOTES (MULTI PAGE)
  ====================== */
  useEffect(() => {
    if (!bookId || !pages.length) return;

    let cancelled = false;
    setLoading(true);
    setError(false);

    axiosClient
      .get(`/api/book-notes/${bookId}`, {
        params: { pages },
      })
      .then((res) => {
        if (cancelled) return;

        const notes = res.data || [];

        const grouped = {};
        for (const n of notes) {
          if (!grouped[n.pageNumber]) grouped[n.pageNumber] = [];
          grouped[n.pageNumber].push(n);
        }

        setNotesByPage((prev) => ({
          ...prev,
          ...grouped, // overwrite only fetched pages
        }));
      })
      .catch(() => {
        if (!cancelled) setError(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [bookId, JSON.stringify(pages)]);

  /* =====================
     ADD NOTE (NO MERGE)
  ====================== */
  const addNote = async (payload) => {
    if (!bookId) throw new Error("Missing bookId");

    try {
      setError(false);

      const res = await axiosClient.post(`/api/book-notes/${bookId}`, payload);

      const note = res.data;

      setNotesByPage((prev) => ({
        ...prev,
        [note.pageNumber]: [...(prev[note.pageNumber] || []), note].sort(
          (a, b) => a.startOffset - b.startOffset,
        ),
      }));

      return note;
    } catch (err) {
      setError(true);
      throw err;
    }
  };

  /* =====================
     UPDATE NOTE
  ====================== */
  const updateNote = async (id, payload) => {
    const res = await axiosClient.put(`/api/book-notes/${id}`, payload);
    const updated = res.data;

    setNotesByPage((prev) => ({
      ...prev,
      [updated.pageNumber]: prev[updated.pageNumber].map((n) =>
        n.id === updated.id ? updated : n,
      ),
    }));

    return updated;
  };

  /* =====================
     DELETE NOTE
  ====================== */
  const deleteNote = async (id, pageNumber) => {
    await axiosClient.delete(`/api/book-notes/${id}`);

    setNotesByPage((prev) => ({
      ...prev,
      [pageNumber]: prev[pageNumber].filter((n) => n.id !== id),
    }));
  };

  return {
    notesByPage,
    loading,
    error,
    addNote,
    updateNote,
    deleteNote,
  };
}
