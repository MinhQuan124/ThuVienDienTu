"use client";

import { useId, useState } from "react";
import {
  MenuBook,
  Description,
  PictureAsPdf,
  Visibility,
  ChevronLeft,
  ChevronRight,
  ArrowForward,
} from "@mui/icons-material";

import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation } from "swiper/modules";

import "swiper/css";
import "swiper/css/navigation";

/* =========================================================
   THẺ TÀI LIỆU
========================================================= */
function RelatedBookCard({ book, onSelect }) {
  const [imageError, setImageError] = useState(false);

  const title =
    typeof book?.title === "string" && book.title.trim()
      ? book.title.trim()
      : "Chưa có tên tài liệu";

  const author = Array.isArray(book?.authors)
    ? book.authors
        .map((item) => (typeof item === "string" ? item : item?.name || ""))
        .filter(Boolean)
        .join(", ")
    : book?.author || "";

  const category = Array.isArray(book?.categories)
    ? book.categories
        .map((item) => (typeof item === "string" ? item : item?.name || ""))
        .filter(Boolean)
        .join(", ")
    : book?.category || "";

  const views = Math.max(0, Number(book?.views) || 0);
  const hasPdf = book?.hasPdfContent === true;
  const imageUrl = book?.imageUrl || "";

  const canNavigate = Boolean(
    book?.type && book?.slug && typeof onSelect === "function",
  );

  return (
    <article className="h-full min-w-0">
      <button
        type="button"
        onClick={() => canNavigate && onSelect(book)}
        disabled={!canNavigate}
        aria-label={`Xem tài liệu: ${title}`}
        className="group flex h-full w-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white text-left shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-default motion-reduce:transform-none motion-reduce:transition-none"
      >
        {/* Ảnh bìa */}
        <div className="relative aspect-[4/5] w-full shrink-0 overflow-hidden bg-slate-100">
          {imageUrl && !imageError ? (
            <img
              src={imageUrl}
              alt={`Bìa ${title}`}
              loading="lazy"
              decoding="async"
              onError={() => setImageError(true)}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.035] motion-reduce:transform-none motion-reduce:transition-none"
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-2 text-slate-400">
              <Description sx={{ fontSize: 34 }} />
              <span className="text-[11px]">Chưa có ảnh bìa</span>
            </div>
          )}

          {hasPdf && (
            <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-md bg-rose-600 px-2 py-1 text-[10px] font-bold text-white shadow-sm">
              <PictureAsPdf sx={{ fontSize: 13 }} />
              PDF
            </span>
          )}

          <span className="absolute bottom-2 right-2 flex h-7 w-7 translate-y-1 items-center justify-center rounded-full bg-white/95 text-blue-600 opacity-0 shadow transition duration-200 group-hover:translate-y-0 group-hover:opacity-100">
            <ArrowForward sx={{ fontSize: 16 }} />
          </span>
        </div>

        {/* Thông tin */}
        <div className="flex min-h-[116px] flex-1 flex-col p-2.5 sm:p-3">
          <h3
            title={title}
            className="line-clamp-2 min-h-10 text-xs font-semibold leading-5 text-slate-800 transition-colors group-hover:text-blue-700 sm:text-sm"
          >
            {title}
          </h3>

          {author && (
            <p
              title={author}
              className="mt-1.5 line-clamp-1 text-[11px] leading-4 text-slate-500"
            >
              {author}
            </p>
          )}

          {category && (
            <p
              title={category}
              className="mt-1 line-clamp-1 text-[11px] leading-4 text-slate-400"
            >
              {category}
            </p>
          )}

          <div className="mt-auto flex items-center gap-1.5 border-t border-slate-100 pt-2.5 text-[11px] text-slate-400">
            <Visibility sx={{ fontSize: 14 }} />
            <span className="tabular-nums">
              {views.toLocaleString("vi-VN")} lượt xem
            </span>
          </div>
        </div>
      </button>
    </article>
  );
}

/* =========================================================
   SKELETON
========================================================= */
function RelatedBookSkeleton() {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="aspect-[4/5] animate-pulse bg-slate-200" />

      <div className="flex min-h-[116px] flex-col gap-2.5 p-3">
        <div className="space-y-2">
          <div className="h-3.5 animate-pulse rounded bg-slate-200" />
          <div className="h-3.5 w-3/4 animate-pulse rounded bg-slate-200" />
        </div>
        <div className="h-3 w-2/3 animate-pulse rounded bg-slate-100" />
        <div className="mt-auto h-3 w-1/2 animate-pulse rounded bg-slate-100" />
      </div>
    </div>
  );
}

/* =========================================================
   SECTION TÀI LIỆU LIÊN QUAN
========================================================= */
export default function RelatedBooksSection({
  books = [],
  loading = false,
  error = false,
  onSelect,
}) {
  const navigationId = useId().replace(/:/g, "");
  const safeBooks = Array.isArray(books) ? books : [];

  if (!loading && !error && safeBooks.length === 0) {
    return null;
  }

  const prevClass = `related-prev-${navigationId}`;
  const nextClass = `related-next-${navigationId}`;

  return (
    <section
      aria-labelledby={`${navigationId}-title`}
      className="mt-9 w-full min-w-0 max-w-full overflow-hidden border-t border-slate-200 pt-7 sm:mt-11 sm:pt-8"
    >
      {/* Tiêu đề */}
      <div className="mb-5 flex min-w-0 items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <MenuBook sx={{ fontSize: 20 }} />
          </div>

          <div className="min-w-0">
            <h2
              id={`${navigationId}-title`}
              className="text-base font-bold tracking-tight text-slate-900 sm:text-lg"
            >
              Tài liệu liên quan
            </h2>

            <p className="mt-0.5 line-clamp-2 text-xs leading-5 text-slate-500 sm:text-sm">
              Có thể bạn cũng quan tâm đến những tài liệu cùng chủ đề và lĩnh
              vực.
            </p>
          </div>
        </div>
      </div>

      {/* Đang tải */}
      {loading && (
        <div
          aria-busy="true"
          aria-label="Đang tải tài liệu liên quan"
          className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5"
        >
          {Array.from({ length: 5 }).map((_, index) => (
            <RelatedBookSkeleton key={index} />
          ))}
        </div>
      )}

      {/* Lỗi */}
      {!loading && error && (
        <div
          role="status"
          className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-6 text-center"
        >
          <Description sx={{ fontSize: 30 }} className="text-slate-400" />
          <p className="mt-2 text-sm text-slate-600">
            Chưa thể tải tài liệu liên quan.
          </p>
          <p className="mt-1 text-xs text-slate-400">Vui lòng thử lại sau.</p>
        </div>
      )}

      {/* Carousel */}
      {!loading && !error && safeBooks.length > 0 && (
        <div className="group/related relative w-full min-w-0 max-w-full">
          <Swiper
            modules={[Navigation]}
            navigation={{
              prevEl: `.${prevClass}`,
              nextEl: `.${nextClass}`,
            }}
            slidesPerView={2}
            spaceBetween={12}
            watchOverflow
            observer
            observeParents
            className="!w-full !overflow-hidden !pb-2"
            breakpoints={{
              480: {
                slidesPerView: 2.2,
                spaceBetween: 12,
              },
              640: {
                slidesPerView: 3,
                spaceBetween: 14,
              },
              768: {
                slidesPerView: 3.5,
                spaceBetween: 14,
              },
              1024: {
                slidesPerView: 4,
                spaceBetween: 16,
              },
              1280: {
                slidesPerView: 5,
                spaceBetween: 16,
              },
              1536: {
                slidesPerView: 5.5,
                spaceBetween: 18,
              },
            }}
          >
            {safeBooks.map((book, index) => (
              <SwiperSlide
                key={book?.id || `${book?.slug || "book"}-${index}`}
                className="!h-auto"
              >
                <RelatedBookCard book={book} onSelect={onSelect} />
              </SwiperSlide>
            ))}
          </Swiper>

          {/* Nút điều hướng */}
          {safeBooks.length > 2 && (
            <>
              <button
                type="button"
                aria-label="Xem tài liệu trước"
                className={`${prevClass} absolute left-1 top-[38%] z-10 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white/95 text-slate-700 opacity-0 shadow-md transition hover:border-blue-300 hover:bg-blue-600 hover:text-white group-hover/related:opacity-100 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:pointer-events-none disabled:opacity-30`}
              >
                <ChevronLeft sx={{ fontSize: 20 }} />
              </button>

              <button
                type="button"
                aria-label="Xem tài liệu tiếp theo"
                className={`${nextClass} absolute right-1 top-[38%] z-10 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white/95 text-slate-700 opacity-0 shadow-md transition hover:border-blue-300 hover:bg-blue-600 hover:text-white group-hover/related:opacity-100 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:pointer-events-none disabled:opacity-30`}
              >
                <ChevronRight sx={{ fontSize: 20 }} />
              </button>
            </>
          )}
        </div>
      )}
    </section>
  );
}
