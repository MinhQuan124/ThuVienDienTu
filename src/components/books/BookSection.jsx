"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "@mui/icons-material";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import BookCard from "./BookCard";
import Link from "next/link";
import { getBooks } from "@/api/booksApi"; //  dùng API trực tiếp

const swiperConfig = {
  modules: [Navigation],
  spaceBetween: 20,
  slidesPerView: 5,
  loop: false,
  centeredSlides: false,
  className: "!overflow-hidden",
  breakpoints: {
    0: { slidesPerView: 1.2, spaceBetween: 10 },
    480: { slidesPerView: 2, spaceBetween: 12 },
    768: { slidesPerView: 3, spaceBetween: 16 },
    1024: { slidesPerView: 4, spaceBetween: 18 },
    1280: { slidesPerView: 5, spaceBetween: 20 },
  },
};

export default function BookSection() {
  const [books, setBooks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchBooks() {
      try {
        const res = await getBooks({ limit: 10 });
        setBooks(res || []);
      } catch (err) {
        console.error("Lỗi tải sách:", err);
        setError(err);
      } finally {
        setIsLoading(false);
      }
    }
    fetchBooks();
  }, []);

  if (isLoading) return <p className="text-center">Đang tải sách...</p>;
  if (error) return <p className="text-center text-red-500">Lỗi tải dữ liệu</p>;

  const sortedBooks = [...(books || [])].sort((a, b) => {
    const dateA = new Date(a.updatedAt || a.createdAt || 0);
    const dateB = new Date(b.updatedAt || b.createdAt || 0);
    return dateB - dateA;
  });

  const sections = [
    {
      category: "Mới nhất",
      books: sortedBooks,
    },
  ];

  console.log(books);

  return (
    <div className="bg-white text-black">
      <div className="container mx-auto px-4 md:px-8 !max-w-full">
        {sections.map((section, i) => (
          <div key={i} className="mb-12 relative">
            {/* --- Tiêu đề --- */}
            <div className="flex items-center gap-3 group cursor-pointer w-fit mb-4">
              <h2 className="text-xl sm:text-2xl font-bold">
                {section.category}
              </h2>

              {/* ✅ Luôn hiển thị, hover sáng hơn */}
              <span className="flex items-center text-blue-500 text-base sm:text-lg font-medium transition duration-300 opacity-100 group-hover:brightness-125">
                Xem thêm <ChevronRight className="ml-1 w-4 h-4" />
              </span>
            </div>

            {/* --- Swiper --- */}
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

            {/* --- Nút điều hướng --- */}
            <button
              className={`swiper-prev-${i} absolute top-1/2 left-0 -translate-y-1/2 bg-gray-200 hover:bg-gray-300 p-3 rounded-full shadow z-10 hidden sm:flex`}
            >
              <ChevronLeft />
            </button>
            <button
              className={`swiper-next-${i} absolute top-1/2 right-0 -translate-y-1/2 bg-gray-200 hover:bg-gray-300 p-3 rounded-full shadow z-10 hidden sm:flex`}
            >
              <ChevronRight />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
