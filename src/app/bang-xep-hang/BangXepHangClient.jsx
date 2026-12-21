"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";

import { useBooks } from "@/hooks/useBooks";
import { useTopFavorites } from "@/hooks/useTopFavorites";

import BookCard from "@/components/book/BookCard";
import Pagination from "@/components/Pagination";
import BouncingDots from "@/components/BouncingDots";

const PAGE_SIZE = 20;

const TAB_OPTIONS = [
  {
    label: "Đọc nhiều",
    description: "Những cuốn sách điện tử được đọc nhiều nhất.",
  },
  {
    label: "Nghe nhiều",
    description: "Những cuốn sách nói được nghe nhiều nhất.",
  },
  {
    label: "Sách được yêu thích nhất",
    description: "Những cuốn sách được độc giả yêu thích nhất.",
  },
];

export default function BangXepHangClient() {
  const [activeTab, setActiveTab] = useState("Đọc nhiều");
  const [page, setPage] = useState(1);

  // API: Sách điện tử được đọc nhiều
  const readBooks = useBooks(PAGE_SIZE, {
    type: "ebook",
    sortBy: "views",
    page,
  });

  // API: Sách nói được nghe nhiều
  const audioBooks = useBooks(PAGE_SIZE, {
    type: "audiobook",
    sortBy: "views",
    page,
  });

  // API: Sách được yêu thích
  const favoriteBooks = useTopFavorites(PAGE_SIZE, page);

  // Dữ liệu theo tab đang chọn
  const tabs = useMemo(
    () => ({
      "Đọc nhiều": readBooks,
      "Nghe nhiều": audioBooks,
      "Sách được yêu thích nhất": favoriteBooks,
    }),
    [readBooks, audioBooks, favoriteBooks],
  );

  const currentData = tabs[activeTab] || readBooks;

  const { data, loading } = currentData;
  const books = data?.books || [];
  const totalPages = data?.totalPages || 1;

  // Chuyển trang thì đưa giao diện lên đầu
  useEffect(() => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }, [page]);

  // Chuyển tab và quay về trang đầu tiên
  const handleTabChange = (tab) => {
    if (tab === activeTab) return;

    setActiveTab(tab);
    setPage(1);
  };

  const currentTabDescription =
    TAB_OPTIONS.find((tab) => tab.label === activeTab)?.description || "";

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-blue-50/40 text-slate-800 py-12 sm:py-14 px-4">
      <div className="container mx-auto max-w-7xl">
        {/* PAGE HEADER */}
        <header className="text-center mb-10 sm:mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 mb-4 rounded-full bg-blue-50 border border-blue-100 text-blue-700 text-sm font-semibold">
            <span className="w-2 h-2 rounded-full bg-blue-500" />
            Khám phá tri thức
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight mb-4 bg-gradient-to-r from-blue-700 via-indigo-600 to-purple-600 bg-clip-text text-transparent">
            Bảng Xếp Hạng Sách
          </h1>

          <p className="text-slate-600 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
            Khám phá những cuốn sách điện tử được đọc nhiều, sách nói được nghe
            nhiều và các tác phẩm được độc giả yêu thích nhất tại Thư viện điện
            tử tỉnh Phú Thọ.
          </p>
        </header>

        {/* TABS */}
        <nav
          className="flex justify-center gap-2 sm:gap-3 mb-7 overflow-x-auto pb-3"
          aria-label="Danh mục bảng xếp hạng"
          role="tablist"
        >
          {TAB_OPTIONS.map((tab, index) => {
            const isActive = activeTab === tab.label;

            return (
              <button
                key={tab.label}
                id={`ranking-tab-${index}`}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-controls="ranking-content"
                onClick={() => handleTabChange(tab.label)}
                className={`px-4 sm:px-5 py-2.5 rounded-xl text-sm sm:text-base font-semibold whitespace-nowrap transition-all duration-300 border ${
                  isActive
                    ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white border-transparent shadow-lg shadow-blue-200/70"
                    : "bg-white text-slate-600 border-slate-200 hover:border-blue-300 hover:text-blue-700 hover:bg-blue-50/50"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>

        {/* TAB DESCRIPTION */}
        <p className="text-center text-sm text-slate-500 mb-8">
          {currentTabDescription}
        </p>

        {/* CONTENT */}
        <section
          id="ranking-content"
          role="tabpanel"
          aria-labelledby={`ranking-tab-${TAB_OPTIONS.findIndex(
            (tab) => tab.label === activeTab,
          )}`}
          aria-live="polite"
        >
          {loading ? (
            <div className="flex justify-center py-20">
              <BouncingDots />
            </div>
          ) : books.length > 0 ? (
            <>
              {/* BOOK GRID */}
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6">
                {books.map((book, index) => (
                  <Link
                    key={book.id}
                    href={`/books/${book.type}/${book.slug}`}
                    className="block min-w-0 rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
                    aria-label={`Xem sách ${book.title || book.name || ""}`}
                  >
                    <BookCard book={book} index={index} />
                  </Link>
                ))}
              </div>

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
                  <path d="M12 7v5l3 2" />
                  <circle cx="12" cy="12" r="10" />
                </svg>
              </div>

              <h2 className="text-lg font-semibold text-slate-700 mb-2">
                Chưa có dữ liệu
              </h2>

              <p className="text-sm text-slate-500 max-w-md">
                Hiện tại chưa có sách trong danh mục xếp hạng này. Vui lòng quay
                lại sau.
              </p>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
