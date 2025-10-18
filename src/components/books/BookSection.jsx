"use client";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "@mui/icons-material";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import BookCard from "./BookCard";
import Link from "next/link";
import { useBooks } from "@/hooks/useBooks"; // custom hook gọi API

const swiperConfig = {
  modules: [Navigation],
  spaceBetween: 20,
  slidesPerView: 5,
  loop: false,
  centeredSlides: false,
  className: "!overflow-hidden",
};

export default function BookSection() {
  const { data: books, isLoading, error } = useBooks();

  if (isLoading) return <p className="text-center">Đang tải sách...</p>;
  if (error) return <p className="text-center text-red-500">Lỗi tải dữ liệu</p>;

  //  Sắp xếp sách mới nhất trước
  const sortedBooks = [...(books || [])].sort((a, b) => {
    const dateA = new Date(a.updatedAt || a.createdAt || 0);
    const dateB = new Date(b.updatedAt || b.createdAt || 0);
    return dateB - dateA; // mới nhất lên đầu
  });

  const sections = [
    {
      category: "Mới nhất",
      books: sortedBooks,
    },
  ];

  return (
    <div className="bg-white text-black py-10">
      <div className="container mx-auto">
        {sections.map((section, i) => (
          <div key={i} className="mb-12 relative">
            {/* Tiêu đề */}
            <div className="flex items-center gap-3 group cursor-pointer w-fit mb-4">
              <h2 className="text-2xl font-bold">{section.category}</h2>
              <span className="flex items-center text-blue-500 text-lg font-medium opacity-0 group-hover:opacity-100 transition duration-300">
                Xem thêm <ChevronRight className="ml-1 w-4 h-4" />
              </span>
            </div>

            {/* Swiper */}
            <Swiper
              {...swiperConfig}
              navigation={{
                nextEl: `.swiper-next-${i}`,
                prevEl: `.swiper-prev-${i}`,
              }}
            >
              {section.books?.map((book, index) => (
                <SwiperSlide key={book.id}>
                  <Link href={`/books/${book.type}/${book.slug}`}>
                    <BookCard book={book} index={index} />
                  </Link>
                </SwiperSlide>
              ))}
            </Swiper>

            {/* Nút điều hướng */}
            <button
              className={`swiper-prev-${i} absolute top-1/2 left-0 -translate-y-1/2 bg-gray-200 hover:bg-gray-300 p-3 rounded-full shadow z-10`}
            >
              <ChevronLeft />
            </button>
            <button
              className={`swiper-next-${i} absolute top-1/2 right-0 -translate-y-1/2 bg-gray-200 hover:bg-gray-300 p-3 rounded-full shadow z-10`}
            >
              <ChevronRight />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
