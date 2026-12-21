"use client";

import { useMemo, useState, useId } from "react";
import Link from "next/link";

import { ChevronLeft, ChevronRight } from "@mui/icons-material";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation } from "swiper/modules";

import { useBooks } from "@/hooks/useBooks";
import { useTopFavorites } from "@/hooks/useTopFavorites";

import BookCard from "./BookCard";
import BouncingDots from "../BouncingDots";

import "swiper/css";
import "swiper/css/navigation";

export default function BookRankingTabs() {
  const [activeTab, setActiveTab] = useState("Đọc nhiều");
  const navigationId = useId().replace(/:/g, "");

  // Giữ nguyên các nguồn dữ liệu và cách lấy dữ liệu hiện tại.
  const readBooks = useBooks(10, { type: "ebook" });
  const audioBooks = useBooks(10, { type: "audiobook" });
  const favoriteBooks = useTopFavorites(10);

  const tabs = useMemo(
    () => ({
      "Đọc nhiều": readBooks,
      "Nghe nhiều": audioBooks,
      "Yêu thích nhất": favoriteBooks,
    }),
    [readBooks, audioBooks, favoriteBooks],
  );

  const { data, loading, error } = tabs[activeTab] || readBooks;
  const books = data?.books || [];

  return (
    <section
      aria-labelledby={`${navigationId}-title`}
      className="relative w-full min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5 lg:p-6"
    >
      {/* Heading */}
      <div className="mb-5 flex flex-col gap-3 border-b border-slate-100 pb-5 sm:mb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <span className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-blue-700 sm:text-xs">
            Khám phá nổi bật
          </span>
          <h2
            id={`${navigationId}-title`}
            className="mt-1.5 text-xl font-bold leading-tight tracking-tight text-slate-900 sm:text-2xl"
          >
            Bảng xếp hạng tài liệu
          </h2>
          <p className="mt-1.5 max-w-xl text-xs leading-5 text-slate-500 sm:text-sm">
            Những tài liệu được đọc, nghe và yêu thích nhiều nhất trong thư
            viện.
          </p>
        </div>

        <Link
          href="/bang-xep-hang"
          className="inline-flex min-h-9 w-fit shrink-0 items-center gap-1 rounded-full border border-blue-100 bg-blue-50 px-4 py-2 text-xs font-semibold text-blue-700 transition hover:border-blue-200 hover:bg-blue-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 sm:text-sm"
        >
          Xem tất cả
          <ChevronRight fontSize="small" />
        </Link>
      </div>

      {/* Tabs */}
      <div
        className="mb-5 flex w-full flex-wrap gap-1.5 rounded-xl bg-slate-50 p-1 sm:mb-6 sm:w-fit"
        role="tablist"
        aria-label="Loại bảng xếp hạng"
      >
        {Object.keys(tabs).map((tab) => {
          const selected = activeTab === tab;

          return (
            <button
              key={tab}
              id={`${navigationId}-${tab}`}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={`${navigationId}-panel`}
              onClick={() => setActiveTab(tab)}
              className={`min-h-9 rounded-lg px-3 py-2 text-xs font-semibold transition sm:px-4 sm:text-sm ${
                selected
                  ? "bg-white text-blue-700 shadow-sm ring-1 ring-slate-200"
                  : "text-slate-500 hover:bg-white/80 hover:text-slate-800"
              }`}
            >
              {tab}
            </button>
          );
        })}
      </div>

      {/* Content */}
      <div
        id={`${navigationId}-panel`}
        role="tabpanel"
        aria-labelledby={`${navigationId}-${activeTab}`}
        className="min-w-0"
      >
        {loading ? (
          <div className="flex min-h-44 items-center justify-center rounded-xl bg-slate-50/70 py-10">
            <BouncingDots />
          </div>
        ) : error ? (
          <div className="rounded-xl border border-red-100 bg-red-50 px-4 py-8 text-center text-sm text-red-600">
            Không thể tải bảng xếp hạng. Vui lòng thử lại sau.
          </div>
        ) : books.length > 0 ? (
          <div className="relative min-w-0 px-0.5 sm:px-1">
            <Swiper
              key={activeTab}
              modules={[Navigation]}
              navigation={{
                nextEl: `.${navigationId}-ranking-next`,
                prevEl: `.${navigationId}-ranking-prev`,
              }}
              className="!px-0.5 !pb-2"
              spaceBetween={14}
              slidesPerView={2}
              breakpoints={{
                480: { slidesPerView: 2, spaceBetween: 14 },
                640: { slidesPerView: 3, spaceBetween: 16 },
                900: { slidesPerView: 4, spaceBetween: 18 },
                1200: { slidesPerView: 5, spaceBetween: 20 },
              }}
            >
              {books.map((book, index) => (
                <SwiperSlide
                  key={book.id ?? `${book.slug}-${index}`}
                  className="h-auto"
                >
                  <Link
                    href={`/books/${book.type}/${book.slug}`}
                    className="block h-full rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
                    aria-label={`Xem tài liệu: ${book?.title || "Chưa có tiêu đề"}`}
                  >
                    <BookCard book={book} rank={index + 1} />
                  </Link>
                </SwiperSlide>
              ))}
            </Swiper>

            <button
              type="button"
              aria-label="Tài liệu trước"
              className={`${navigationId}-ranking-prev absolute left-[-13px] top-[38%] z-20 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-md transition hover:border-blue-200 hover:bg-blue-700 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:pointer-events-none disabled:opacity-40 lg:flex`}
            >
              <ChevronLeft fontSize="small" />
            </button>

            <button
              type="button"
              aria-label="Tài liệu tiếp theo"
              className={`${navigationId}-ranking-next absolute right-[-13px] top-[38%] z-20 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-md transition hover:border-blue-200 hover:bg-blue-700 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:pointer-events-none disabled:opacity-40 lg:flex`}
            >
              <ChevronRight fontSize="small" />
            </button>
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-10 text-center">
            <p className="text-sm font-medium text-slate-600">
              Chưa có dữ liệu xếp hạng cho mục này.
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Hãy quay lại sau khi thư viện cập nhật thêm tài liệu.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
