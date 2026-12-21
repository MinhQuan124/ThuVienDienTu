"use client";

import { useId } from "react";
import Link from "next/link";

import { ChevronLeft, ChevronRight, ArrowForward } from "@mui/icons-material";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation } from "swiper/modules";

import { useBooks } from "@/hooks/useBooks";
import BookCard from "./BookCard";
import BouncingDots from "../BouncingDots";

import "swiper/css";
import "swiper/css/navigation";

export default function BookSection() {
  const sectionId = useId().replace(/:/g, "");
  const prevClass = `book-prev-${sectionId}`;
  const nextClass = `book-next-${sectionId}`;

  const { data, loading, error } = useBooks(10, {
    sortBy: "newest",
  });

  const books = data?.books || [];

  if (loading) {
    return (
      <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm md:p-8">
        <div className="mb-6 space-y-3">
          <div className="h-3 w-28 animate-pulse rounded bg-slate-100" />
          <div className="h-7 w-64 max-w-full animate-pulse rounded-lg bg-slate-100" />
        </div>
        <div className="flex min-h-32 items-center justify-center">
          <BouncingDots />
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm md:p-8">
        <p className="py-10 text-center text-sm text-red-500">
          Không thể tải tài liệu. Vui lòng thử lại sau.
        </p>
      </section>
    );
  }

  return (
    <section className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6 lg:p-8">
      {/* Section heading */}
      <div className="mb-6 flex flex-col gap-4 sm:mb-7 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <div className="mb-2 flex items-center gap-2">
            <span className="h-5 w-1 rounded-full bg-blue-700" />
            <span className="text-xs font-bold uppercase tracking-[0.16em] text-blue-700 sm:text-sm">
              Thư viện điện tử Phú Thọ
            </span>
          </div>
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Tài liệu mới cập nhật
          </h2>
          <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">
            Khám phá những đầu sách và tài liệu mới nhất trong thư viện.
          </p>
        </div>

        <Link
          href="/moi-nhat"
          className="group inline-flex w-fit shrink-0 items-center gap-2 rounded-lg border border-blue-100 bg-blue-50 px-4 py-2.5 text-sm font-semibold text-blue-700 transition hover:border-blue-700 hover:bg-blue-700 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
        >
          Xem tất cả
          <ArrowForward className="!text-[18px] transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>

      {books.length > 0 ? (
        <div className="group/carousel relative">
          <Swiper
            modules={[Navigation]}
            navigation={{
              nextEl: `.${nextClass}`,
              prevEl: `.${prevClass}`,
            }}
            watchOverflow
            slidesPerView={2}
            spaceBetween={12}
            breakpoints={{
              480: { slidesPerView: 2, spaceBetween: 14 },
              640: { slidesPerView: 3, spaceBetween: 16 },
              768: { slidesPerView: 4, spaceBetween: 18 },
              1280: { slidesPerView: 5, spaceBetween: 20 },
            }}
            className="!px-1 !py-2"
          >
            {books.map((book) => (
              <SwiperSlide key={book.id} className="!h-auto">
                <Link
                  href={`/books/${book.type}/${book.slug}`}
                  className="block h-full rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
                >
                  <BookCard book={book} />
                </Link>
              </SwiperSlide>
            ))}
          </Swiper>

          <button
            type="button"
            aria-label="Xem tài liệu trước"
            className={`${prevClass} absolute left-0 top-1/2 z-20 hidden h-10 w-10 -translate-x-1/3 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-md transition hover:border-blue-700 hover:bg-blue-700 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:pointer-events-none disabled:opacity-40 lg:flex`}
          >
            <ChevronLeft />
          </button>

          <button
            type="button"
            aria-label="Xem tài liệu tiếp theo"
            className={`${nextClass} absolute right-0 top-1/2 z-20 hidden h-10 w-10 translate-x-1/3 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-md transition hover:border-blue-700 hover:bg-blue-700 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:pointer-events-none disabled:opacity-40 lg:flex`}
          >
            <ChevronRight />
          </button>
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-12 text-center">
          <p className="text-sm font-medium text-slate-600">
            Chưa có tài liệu mới để hiển thị.
          </p>
        </div>
      )}
    </section>
  );
}
