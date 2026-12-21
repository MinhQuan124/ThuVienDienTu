"use client";

import { useMemo, useState, useEffect } from "react";
import NoteDetailModal from "./NoteDetailModal";

export default function BookNotePanel({
  notesByPage,
  currentPages = [], // [3,4] khi PC, [4] khi mobile
  onClose,
  onJump,
  onDelete,
}) {
  const [viewMode, setViewMode] = useState("page");
  const [expanded, setExpanded] = useState(null);
  const [selectedNote, setSelectedNote] = useState(null);

  // reset expand khi đổi tab
  useEffect(() => {
    setExpanded(null);
  }, [viewMode]);

  const toggleExpand = (id) => setExpanded((prev) => (prev === id ? null : id));

  // ===== TOÀN BỘ SÁCH =====
  const allNotes = useMemo(() => {
    return Object.entries(notesByPage)
      .flatMap(([page, notes]) =>
        notes.map((n) => ({
          ...n,
          pageNumber: Number(page),
        })),
      )
      .sort((a, b) => a.pageNumber - b.pageNumber);
  }, [notesByPage]);

  {
    /* ===== MODAL CHI TIẾT ===== */
  }

  return (
    <div className="fixed inset-y-0 right-0 w-96 text-xl bg-zinc-900 text-white z-[9999] shadow-2xl flex flex-col">
      {/* ================= HEADER ================= */}
      <div className="px-4 py-3  border-b border-zinc-700 space-y-2">
        <div className="flex items-center  justify-between">
          <h2 className="font-semibold">Ghi chú của bạn</h2>
          <button
            onClick={onClose}
            className="text-zinc-400 text-2xl cursor-pointer hover:text-white"
          >
            ✕
          </button>
        </div>

        <div className="flex bg-zinc-800 rounded-lg p-1 text-xs">
          <button
            onClick={() => setViewMode("page")}
            className={`flex-1 py-1 rounded-md cursor-pointer ${
              viewMode === "page"
                ? "bg-zinc-700 text-white"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            Theo trang
          </button>
          <button
            onClick={() => setViewMode("all")}
            className={`flex-1 py-1 rounded-md cursor-pointer ${
              viewMode === "all"
                ? "bg-zinc-700 text-white"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            Toàn bộ sách
          </button>
        </div>
      </div>
      {/* ================= CONTENT ================= */}
      <div className="flex-1 overflow-y-auto">
        {/* ===== THEO TRANG ===== */}
        {viewMode === "page" &&
          (currentPages.length === 0 ? (
            <div className="p-4 text-sm text-zinc-400">
              Không xác định được trang hiện tại
            </div>
          ) : (
            currentPages.map((page) => {
              const notes = notesByPage[page] || [];

              return (
                <div key={page} className="border-b border-zinc-800">
                  <div className="px-4 py-2 text-xs font-semibold text-yellow-400 bg-zinc-800/40">
                    Trang {page}
                  </div>

                  {notes.length === 0 && (
                    <div className="px-4 py-3 text-sm text-zinc-400">
                      Trang này chưa có ghi chú
                    </div>
                  )}

                  {notes.map((n) => {
                    const isLong = n.content?.length > 120;
                    const isOpen = expanded === n.id;

                    return (
                      <div key={n.id} className="px-4 py-3 space-y-2">
                        {/* CLICK ĐỂ JUMP */}
                        <div
                          onClick={() => setSelectedNote(n)}
                          className="hover:bg-zinc-800 cursor-pointer rounded-md p-2"
                        >
                          <div className="flex items-start gap-2">
                            <span className="mt-1">🟨</span>
                            <p className="text-sm text-zinc-100 line-clamp-2">
                              {n.selectedText}
                            </p>
                          </div>
                        </div>

                        {n.content && (
                          <div className="bg-zinc-800/60 rounded-md p-2 text-xs text-zinc-300">
                            <p className={isOpen ? "" : "line-clamp-2"}>
                              📝 {n.content}
                            </p>

                            {isLong && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleExpand(n.id);
                                }}
                                className="mt-1 text-yellow-400 hover:underline"
                              >
                                {isOpen ? "Thu gọn" : "Xem thêm"}
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              );
            })
          ))}

        {/* ===== TOÀN BỘ SÁCH ===== */}
        {viewMode === "all" &&
          (allNotes.length === 0 ? (
            <div className="p-4 text-sm text-zinc-400">Chưa có ghi chú nào</div>
          ) : (
            <div className="divide-y divide-zinc-800">
              {allNotes.map((n) => {
                const isLong = n.content?.length > 120;
                const isOpen = expanded === n.id;

                return (
                  <div key={n.id} className="px-4 py-3 space-y-1">
                    <div
                      onClick={() => {
                        onJump(n);

                        setTimeout(() => {
                          setSelectedNote(n);
                        }, 600); // khớp animation flip
                      }}
                      className="hover:bg-zinc-800 cursor-pointer rounded-md p-2"
                    >
                      <div className="flex justify-between items-start gap-2">
                        <p className="text-sm text-zinc-200 line-clamp-2">
                          {n.selectedText}
                        </p>
                        <span className="text-[11px] bg-zinc-800 px-2 py-0.5 rounded-full text-zinc-400 shrink-0">
                          tr.{n.pageNumber}
                        </span>
                      </div>
                    </div>

                    {n.content && (
                      <div className="text-xs text-zinc-400">
                        <p className={isOpen ? "" : "line-clamp-2"}>
                          📝 {n.content}
                        </p>

                        {isLong && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleExpand(n.id);
                            }}
                            className="text-yellow-400 hover:underline mt-1"
                          >
                            {isOpen ? "Thu gọn" : "Xem thêm"}
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
      </div>
      <NoteDetailModal
        note={selectedNote}
        onClose={() => setSelectedNote(null)}
        onJump={onJump}
      />
      ;
    </div>
  );
}
