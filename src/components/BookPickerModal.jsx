"use client";

import { useState, useEffect, useRef } from "react";
import { useBooks } from "@/hooks/useBooks";

export default function BookPickerModal({ open, onClose, onSelect }) {
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);

  const inputRef = useRef(null);
  const listRef = useRef(null);

  // ⭐ Debounce search
  useEffect(() => {
    const t = setTimeout(() => {
      setQuery(search.trim());
      setPage(1);
    }, 400);

    return () => clearTimeout(t);
  }, [search]);

  const { data, loading } = useBooks(30, {
    page,
    q: query,
    sortBy: "views", // ⭐ sách phổ biến khi chưa search
  });

  const books = data.books || [];
  const totalPages = data.totalPages || 1;

  // ⭐ Reset khi mở
  useEffect(() => {
    if (open) {
      setSearch("");
      setQuery("");
      setPage(1);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [open]);

  // ⭐ Infinite scroll
  const handleScroll = () => {
    const el = listRef.current;
    if (!el) return;

    if (
      el.scrollTop + el.clientHeight >= el.scrollHeight - 50 &&
      !loading &&
      page < totalPages
    ) {
      setPage((p) => p + 1);
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 bg-black/40 flex items-center justify-center z-50"
      onClick={onClose}
    >
      <div
        className="bg-white w-full max-w-lg rounded-xl shadow-lg p-5"
        onClick={(e) => e.stopPropagation()}
      >
        {/* HEADER */}
        <h2 className="text-xl font-semibold mb-3">Chọn sách</h2>

        {/* SEARCH */}
        <input
          ref={inputRef}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Tìm theo tên sách..."
          className="w-full border rounded p-2 mb-4"
        />

        {/* RESULTS */}
        <div
          ref={listRef}
          onScroll={handleScroll}
          className="max-h-96 overflow-y-auto space-y-2"
        >
          {books.length === 0 && !loading ? (
            <p className="text-center py-6 text-gray-400">Không có sách</p>
          ) : (
            books.map((b) => (
              <div
                key={b.id}
                onClick={() => {
                  onSelect(b);
                  onClose();
                }}
                className="flex items-center gap-3 p-2 hover:bg-gray-100 rounded cursor-pointer"
              >
                <img
                  src={b.imageUrl || "/default-book.png"}
                  className="w-12 h-16 object-cover rounded"
                />

                <div className="flex-1">
                  <p className="font-medium line-clamp-1">{b.title}</p>

                  <p className="text-xs text-gray-500">
                    {b.author?.name || b.authorName}
                  </p>
                </div>
              </div>
            ))
          )}

          {loading && (
            <p className="text-center py-3 text-gray-500">Đang tải...</p>
          )}
        </div>

        {/* FOOTER */}
        <div className="text-right mt-4">
          <button onClick={onClose} className="text-gray-500 hover:text-black">
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
}
