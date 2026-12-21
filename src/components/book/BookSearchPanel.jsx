"use client";

import { useEffect, useState } from "react";
import { Close, Search } from "@mui/icons-material";
import { motion, AnimatePresence } from "framer-motion";
import { createPortal } from "react-dom";

export default function BookSearchPanel({ allPages, onClose, onJump }) {
  const [keyword, setKeyword] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);

  /* ================= MOUNT ================= */
  useEffect(() => {
    setMounted(true);
  }, []);

  /* ================= LOCK BODY SCROLL ================= */
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = prev || "auto";
    };
  }, []);

  /* ================= ESC CLOSE ================= */
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleEsc);
    return () => document.removeEventListener("keydown", handleEsc);
  }, [onClose]);

  /* ================= SEARCH LOGIC ================= */
  useEffect(() => {
    if (!keyword.trim()) {
      setResults([]);
      return;
    }

    const delay = setTimeout(() => {
      handleSearch(keyword);
    }, 300);

    return () => clearTimeout(delay);
  }, [keyword]);

  const stripHtml = (html) => {
    return html.replace(/<[^>]+>/g, "");
  };

  const handleSearch = (kw) => {
    setLoading(true);

    const normalized = kw.toLowerCase();
    const found = [];

    allPages.forEach((page) => {
      if (page.type !== "content") return;

      const text = stripHtml(page.content || "");
      const lower = text.toLowerCase();
      const matchIndex = lower.indexOf(normalized);

      if (matchIndex !== -1) {
        const start = Math.max(matchIndex - 60, 0);
        const end = Math.min(matchIndex + 120, text.length);

        found.push({
          pageNumber: page.pageNumber,
          snippet: text.slice(start, end),
          keyword: kw,
        });
      }
    });

    setResults(found.slice(0, 50));
    setLoading(false);
  };

  const highlightSnippet = (text) => {
    if (!keyword) return text;

    const regex = new RegExp(`(${keyword})`, "gi");
    return text.replace(
      regex,
      `<mark class="bg-yellow-300 text-black px-1 rounded">$1</mark>`,
    );
  };

  /* ================= UI ================= */

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      <>
        {/* OVERLAY */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[9998]"
        />

        {/* PANEL */}
        <motion.div
          initial={{ x: 400 }}
          animate={{ x: 0 }}
          exit={{ x: 400 }}
          transition={{ duration: 0.25 }}
          className="fixed top-0 right-0 h-screen w-[380px] max-w-[90vw] bg-zinc-900 border-l border-zinc-700 shadow-2xl z-[9999] flex flex-col"
        >
          {/* HEADER */}
          <div className="flex items-center justify-between p-4 border-b border-zinc-700">
            <div className="flex items-center gap-2 text-green-400">
              <Search />
              <span className="font-semibold">Tìm kiếm nội dung</span>
            </div>

            <Close
              onClick={onClose}
              className="cursor-pointer hover:text-red-400"
            />
          </div>

          {/* INPUT */}
          <div className="p-4 border-b border-zinc-700">
            <input
              type="text"
              placeholder="Nhập từ khóa..."
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              className="w-full px-3 py-2 rounded bg-zinc-800 text-white outline-none focus:ring-2 focus:ring-green-400"
              autoFocus
            />
          </div>

          {/* RESULTS */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {loading && (
              <div className="text-sm text-zinc-400">Đang tìm...</div>
            )}

            {!loading && keyword && results.length === 0 && (
              <div className="text-sm text-zinc-400">
                Không tìm thấy kết quả
              </div>
            )}

            {results.map((r, i) => (
              <div
                key={i}
                onClick={() => onJump(r)}
                className="cursor-pointer p-3 rounded-lg bg-zinc-800 hover:bg-zinc-700 transition"
              >
                <div className="text-xs text-green-400 mb-1">
                  Trang {r.pageNumber}
                </div>

                <div
                  className="text-sm text-zinc-200 leading-relaxed"
                  dangerouslySetInnerHTML={{
                    __html: highlightSnippet(r.snippet),
                  }}
                />
              </div>
            ))}
          </div>
        </motion.div>
      </>
    </AnimatePresence>,
    document.body,
  );
}
