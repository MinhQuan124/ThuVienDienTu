"use client";

import { useState, useEffect } from "react";

import { useBooks } from "@/hooks/useBooks";
import BookCard from "@/components/book/BookCard";
import BouncingDots from "@/components/BouncingDots";
import Pagination from "@/components/Pagination";

const PAGE_SIZE = 20;

export default function NewestClient() {
  const [page, setPage] = useState(1);

  const { data, loading, error } = useBooks(PAGE_SIZE, {
    sortBy: "newest",
    page,
  });

  const books = data?.books || [];
  const totalPages = data?.totalPages || 1;

  // Chuyển trang thì đưa giao diện lên đầu
  useEffect(() => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }, [page]);

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-blue-50/40 text-slate-800 py-12 sm:py-14 px-4">
      <div className="container mx-auto max-w-7xl">
        {/* PAGE HEADER */}
        <header className="text-center mb-10 sm:mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 mb-4 rounded-full bg-blue-50 border border-blue-100 text-blue-700 text-sm font-semibold">
            <span className="w-2 h-2 rounded-full bg-blue-500" />
            Cập nhật thường xuyên
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight mb-4 bg-gradient-to-r from-blue-700 via-indigo-600 to-purple-600 bg-clip-text text-transparent">
            Sách Mới Nhất
          </h1>

          <p className="text-slate-600 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
            Khám phá những cuốn sách và tài liệu mới được cập nhật trên hệ thống
            Thư viện điện tử tỉnh Phú Thọ.
          </p>
        </header>

        {/* CONTENT */}
        {loading ? (
          <div className="flex justify-center py-20">
            <BouncingDots />
          </div>
        ) : error ? (
          /* ERROR STATE */
          <div className="flex flex-col items-center justify-center text-center py-16 px-4 bg-white rounded-2xl border border-red-100 shadow-sm">
            <div className="w-14 h-14 rounded-full bg-red-50 flex items-center justify-center mb-4">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="28"
                height="28"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="text-red-500"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="10" />
                <path d="m15 9-6 6" />
                <path d="m9 9 6 6" />
              </svg>
            </div>

            <h2 className="text-lg font-semibold text-slate-700 mb-2">
              Không thể tải dữ liệu
            </h2>

            <p className="text-sm text-slate-500 max-w-md">
              Đã xảy ra lỗi khi tải danh sách sách mới nhất. Vui lòng thử lại
              sau.
            </p>
          </div>
        ) : books.length > 0 ? (
          <>
            {/* BOOK COUNT */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
              <div>
                <h2 className="text-lg sm:text-xl font-bold text-slate-800">
                  Danh sách sách mới cập nhật
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  Những ấn phẩm mới nhất trong thư viện
                </p>
              </div>

              <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-slate-200 shadow-sm">
                <span className="w-2 h-2 rounded-full bg-blue-500" />
                <span className="text-sm font-medium text-slate-600">
                  Trang <span className="text-blue-700 font-bold">{page}</span>
                  {" / "}
                  {totalPages}
                </span>
              </div>
            </div>

            {/* BOOK GRID */}
            <section aria-label="Danh sách sách mới nhất">
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6">
                {books.map((book, index) => (
                  <BookCard key={book.id} book={book} index={index} />
                ))}
              </div>
            </section>

            {/* PAGINATION */}
            {totalPages > 1 && (
              <div className="mt-10 flex justify-center">
                <Pagination
                  page={page}
                  totalPages={totalPages}
                  onPageChange={setPage}
                />
              </div>
            )}
          </>
        ) : (
          /* EMPTY STATE */
          <div className="flex flex-col items-center justify-center text-center py-20 px-4 bg-white rounded-2xl border border-slate-100 shadow-sm">
            <div className="w-16 h-16 rounded-full bg-blue-50 flex items-center justify-center mb-4">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="30"
                height="30"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="text-blue-500"
                aria-hidden="true"
              >
                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z" />
              </svg>
            </div>

            <h2 className="text-lg font-semibold text-slate-700 mb-2">
              Chưa có dữ liệu
            </h2>

            <p className="text-sm text-slate-500 max-w-md">
              Hiện tại chưa có sách mới được cập nhật. Vui lòng quay lại sau.
            </p>
          </div>
        )}
      </div>
    </main>
  );
}
