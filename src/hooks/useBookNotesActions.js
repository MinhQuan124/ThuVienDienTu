
"use client";

import axiosClient from "@/api/axiosClient";

/**
 * Book Notes Actions + Hydration
 *
 * - Tải toàn bộ ghi chú của sách.
 * - Thêm highlight.
 * - Cập nhật nội dung ghi chú.
 * - Xóa highlight/ghi chú.
 * - Chuẩn hóa dữ liệu API ASP.NET Core.
 * - Cho phép bookId null trong chế độ đọc thử.
 */

export function useBookNotesActions(bookId, setNotesByPage) {
  /* =====================================================
     NORMALIZE ID
  ===================================================== */

  const normalizedBookId =
    bookId === null || bookId === undefined
      ? ""
      : String(bookId).trim();

  const hasBookId = Boolean(normalizedBookId);

  const ensureBookId = () => {
    if (!hasBookId) {
      throw new Error("Không xác định được sách để thao tác ghi chú.");
    }
  };

  const normalizeId = (value) => {
    if (value === null || value === undefined) {
      return "";
    }

    return String(value).trim();
  };

  /* =====================================================
     NORMALIZE NOTE
  ===================================================== */

  const normalizeNote = (raw = {}) => {
    const id = normalizeId(
      raw.id ?? raw.Id ?? raw.noteId ?? raw.NoteId
    );

    const pageValue = raw.pageNumber ?? raw.PageNumber;
    const startValue = raw.startOffset ?? raw.StartOffset;
    const endValue = raw.endOffset ?? raw.EndOffset;

    const pageNumber =
      pageValue === null || pageValue === undefined
        ? null
        : Number(pageValue);

    const startOffset =
      startValue === null || startValue === undefined
        ? null
        : Number(startValue);

    const endOffset =
      endValue === null || endValue === undefined
        ? null
        : Number(endValue);

    return {
      ...raw,
      id,
      pageNumber,
      startOffset,
      endOffset,
      selectedText: raw.selectedText ?? raw.SelectedText ?? "",
      content: raw.content ?? raw.Content ?? null,
      prefix: raw.prefix ?? raw.Prefix ?? "",
      suffix: raw.suffix ?? raw.Suffix ?? "",
      color: raw.color ?? raw.Color ?? "#fde047",
    };
  };

  /* =====================================================
     GROUP NOTES BY PAGE
  ===================================================== */

  const groupNotesByPage = (notes) => {
    const grouped = {};
    const source = Array.isArray(notes) ? notes : [];

    for (const raw of source) {
      const note = normalizeNote(raw);

      if (
        !note.id ||
        !Number.isInteger(note.pageNumber) ||
        !Number.isFinite(note.startOffset) ||
        !Number.isFinite(note.endOffset) ||
        note.startOffset < 0 ||
        note.endOffset <= note.startOffset
      ) {
        continue;
      }

      if (!grouped[note.pageNumber]) {
        grouped[note.pageNumber] = [];
      }

      const exists = grouped[note.pageNumber].some(
        (item) => normalizeId(item.id) === note.id
      );

      if (!exists) {
        grouped[note.pageNumber].push(note);
      }
    }

    Object.values(grouped).forEach((items) => {
      items.sort((a, b) => a.startOffset - b.startOffset);
    });

    return grouped;
  };

  /* =====================================================
     LOAD ALL NOTES
  ===================================================== */

  const loadAllNotes = async () => {
    if (!hasBookId) {
      return {};
    }

    const response = await axiosClient.get(
      `/api/book-notes/${encodeURIComponent(normalizedBookId)}/all`
    );

    const data = response?.data;

    const notes = Array.isArray(data)
      ? data
      : Array.isArray(data?.items)
        ? data.items
        : Array.isArray(data?.data)
          ? data.data
          : [];

    const grouped = groupNotesByPage(notes);

    setNotesByPage?.(grouped);

    return grouped;
  };

  /* =====================================================
     ADD NOTE / HIGHLIGHT
  ===================================================== */

  const addNote = async (payload) => {
    ensureBookId();

    const response = await axiosClient.post(
      `/api/book-notes/${encodeURIComponent(normalizedBookId)}`,
      payload
    );

    const note = normalizeNote(response?.data);

    if (!note.id) {
      throw new Error("API thêm ghi chú không trả về ID hợp lệ.");
    }

    if (
      !Number.isInteger(note.pageNumber) ||
      !Number.isFinite(note.startOffset) ||
      !Number.isFinite(note.endOffset)
    ) {
      throw new Error("Dữ liệu ghi chú trả về từ API không hợp lệ.");
    }

    setNotesByPage?.((previous) => {
      const next = { ...previous };
      const pageKey = String(note.pageNumber);
      const current = next[pageKey] || [];

      const exists = current.some(
        (item) => normalizeId(item.id) === note.id
      );

      const updated = exists
        ? current.map((item) =>
            normalizeId(item.id) === note.id ? note : item
          )
        : [...current, note];

      next[pageKey] = updated.sort(
        (a, b) => a.startOffset - b.startOffset
      );

      return next;
    });

    return note;
  };

  /* =====================================================
     UPDATE NOTE
  ===================================================== */

  const updateNote = async (id, payload) => {
    ensureBookId();

    const noteId = normalizeId(id);

    if (!noteId) {
      throw new Error("Không tìm thấy ID ghi chú cần cập nhật.");
    }

    const response = await axiosClient.put(
      `/api/book-notes/${encodeURIComponent(noteId)}`,
      payload
    );

    const updated = normalizeNote(response?.data);

    if (!updated.id) {
      updated.id = noteId;
    }

    setNotesByPage?.((previous) => {
      const next = { ...previous };
      let previousNote = null;

      for (const pageKey of Object.keys(next)) {
        const found = next[pageKey].find(
          (item) => normalizeId(item.id) === noteId
        );

        if (found) {
          previousNote = found;
          break;
        }
      }

      const merged = {
        ...previousNote,
        ...updated,
        id: noteId,
      };

      if (!Number.isInteger(merged.pageNumber)) {
        merged.pageNumber = previousNote?.pageNumber;
      }

      if (!Number.isInteger(merged.pageNumber)) {
        return previous;
      }

      for (const pageKey of Object.keys(next)) {
        next[pageKey] = next[pageKey].filter(
          (item) => normalizeId(item.id) !== noteId
        );
      }

      const pageKey = String(merged.pageNumber);
      const pageNotes = next[pageKey] || [];

      next[pageKey] = [...pageNotes, merged].sort(
        (a, b) => a.startOffset - b.startOffset
      );

      return next;
    });

    return updated;
  };

  /* =====================================================
     DELETE NOTE / HIGHLIGHT
  ===================================================== */

  const deleteNote = async (id) => {
    ensureBookId();

    const noteId = normalizeId(id);

    if (!noteId) {
      throw new Error("Không tìm thấy ID ghi chú cần xóa.");
    }

    await axiosClient.delete(
      `/api/book-notes/${encodeURIComponent(noteId)}`
    );

    setNotesByPage?.((previous) => {
      const next = {};

      for (const pageKey of Object.keys(previous)) {
        next[pageKey] = previous[pageKey].filter(
          (note) =>
            normalizeId(
              note.id ?? note.Id ?? note.noteId ?? note.NoteId
            ) !== noteId
        );
      }

      return next;
    });

    return true;
  };

  return {
    loadAllNotes,
    addNote,
    updateNote,
    deleteNote,
  };
}
