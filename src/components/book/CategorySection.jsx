"use client";

import { useId } from "react";
import Link from "next/link";

import { ChevronLeft, ChevronRight } from "@mui/icons-material";

import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation } from "swiper/modules";

import useCategoryBooks from "@/hooks/useCategoryBooks";

import BookCard from "./BookCard";
import BouncingDots from "../BouncingDots";

import "swiper/css";
import "swiper/css/navigation";

export default function CategorySection({ categoryId, categoryName }) {
  const { books, loading, error } = useCategoryBooks(categoryId, 1, 10);
  const navigationId = useId().replace(/:/g, "");

  if (loading) {
    return (
      <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex min-h-24 items-center justify-center">
          <BouncingDots />
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="rounded-3xl border border-red-100 bg-white p-6 shadow-sm sm:p-8">
        <p className="py-8 text-center text-sm text-red-600">
          Không thể tải tài liệu thuộc danh mục {categoryName}. Vui lòng thử lại
          sau.
        </p>
      </section>
    );
  }

  if (!books?.length) return null;

  return (
    <section className="relative rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6 md:p-8">
      <div className="mb-6 flex flex-col gap-4 sm:mb-8 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <span className="text-xs font-bold uppercase tracking-[0.16em] text-blue-700">
            Danh mục tài liệu
          </span>
          <h2 className="mt-2 break-words text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {categoryName}
          </h2>
        </div>

        <Link
          href={`/category/${categoryId}`}
          className="inline-flex w-fit shrink-0 items-center gap-1 rounded-full border border-blue-100 bg-blue-50 px-4 py-2.5 text-sm font-semibold text-blue-700 transition hover:border-blue-200 hover:bg-blue-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
        >
          Xem tất cả
          <ChevronRight fontSize="small" />
        </Link>
      </div>

      <div className="relative px-1 sm:px-2">
        <Swiper
          modules={[Navigation]}
          navigation={{
            nextEl: `.${navigationId}-category-next`,
            prevEl: `.${navigationId}-category-prev`,
          }}
          className="!px-1 !pb-2"
          slidesPerView={5}
          spaceBetween={22}
          breakpoints={{
            320: { slidesPerView: 2, spaceBetween: 12 },
            640: { slidesPerView: 3, spaceBetween: 16 },
            768: { slidesPerView: 4, spaceBetween: 18 },
            1280: { slidesPerView: 5, spaceBetween: 22 },
          }}
        >
          {books.map((book, index) => (
            <SwiperSlide key={book.id ?? `${book.slug}-${index}`}>
              <Link
                href={`/books/${book.type}/${book.slug}`}
                className="block rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
                aria-label={`Xem tài liệu: ${book?.title || "Chưa có tiêu đề"}`}
              >
                <BookCard book={book} />
              </Link>
            </SwiperSlide>
          ))}
        </Swiper>

        <button
          type="button"
          aria-label={`Tài liệu trước trong danh mục ${categoryName}`}
          className={`${navigationId}-category-prev absolute left-[-10px] top-1/2 z-20 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-md transition hover:border-blue-200 hover:bg-blue-700 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 lg:flex`}
        >
          <ChevronLeft />
        </button>

        <button
          type="button"
          aria-label={`Tài liệu tiếp theo trong danh mục ${categoryName}`}
          className={`${navigationId}-category-next absolute right-[-10px] top-1/2 z-20 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-md transition hover:border-blue-200 hover:bg-blue-700 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 lg:flex`}
        >
          <ChevronRight />
        </button>
      </div>
    </section>
  );
}
