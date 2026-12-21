"use client";
import React from "react";

/**
 * Component phân trang ngắn gọn, tái sử dụng được.
 * @param {number} page - Trang hiện tại
 * @param {number} totalPages - Tổng số trang
 * @param {function} onPageChange - Callback khi đổi trang
 */
export default function Pagination({ page, totalPages, onPageChange }) {
  if (!totalPages || totalPages <= 1) return null;

  // Tạo danh sách trang ngắn gọn (có "..." khi cần)
  const getPagination = () => {
    const pages = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else if (page <= 4) {
      pages.push(1, 2, 3, 4, 5, "...", totalPages);
    } else if (page >= totalPages - 3) {
      pages.push(
        1,
        "...",
        totalPages - 4,
        totalPages - 3,
        totalPages - 2,
        totalPages - 1,
        totalPages
      );
    } else {
      pages.push(1, "...", page - 1, page, page + 1, "...", totalPages);
    }
    return pages;
  };

  return (
    <div className="flex justify-center items-center text-2xl mt-10 gap-2 select-none">
      {/* Nút Previous */}
      <button
        onClick={() => onPageChange(Math.max(1, page - 1))}
        disabled={page === 1}
        className={`w-12 h-12 flex items-center justify-center rounded-full border transition-all duration-200
          ${
            page === 1
              ? "border-gray-200 text-gray-400 cursor-not-allowed bg-gray-100"
              : "border-gray-300 text-gray-700 hover:bg-blue-50 hover:border-blue-500"
          }`}
      >
        ‹
      </button>

      {/* Nút số trang */}
      {getPagination().map((p, i) =>
        p === "..." ? (
          <span key={`dots-${i}`} className="px-2 text-gray-400 select-none ">
            ...
          </span>
        ) : (
          <button
            key={p}
            onClick={() => onPageChange(p)}
            className={`w-12 h-12 flex items-center justify-center rounded-full text-sm font-medium cursor-pointer transition-all duration-200
              ${
                page === p
                  ? "bg-blue-600 text-white shadow-md"
                  : "text-gray-700 border border-transparent hover:border-blue-500 hover:bg-blue-50"
              }`}
          >
            {p}
          </button>
        )
      )}

      {/* Nút Next */}
      <button
        onClick={() => onPageChange(Math.min(totalPages, page + 1))}
        disabled={page === totalPages}
        className={`w-12 h-12 flex items-center justify-center rounded-full border transition-all duration-200
          ${
            page === totalPages
              ? "border-gray-200 text-gray-400 cursor-not-allowed bg-gray-100"
              : "border-gray-300 text-gray-700 hover:bg-blue-50 hover:border-blue-500"
          }`}
      >
        ›
      </button>
    </div>
  );
}
