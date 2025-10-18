"use client";
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "@mui/icons-material";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import Link from "next/link";
import BookCard from "./BookCard";
import { getAllBooks } from "@/api/booksApi";

export default function BookRankingTabs() {
  const [booksByTab, setBooksByTab] = useState({
    "Đọc nhiều": [],
    "Nghe nhiều": [],
    "Sách được yêu thích nhất": [],
  });
  const [activeTab, setActiveTab] = useState("Đọc nhiều");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadBooks() {
      try {
        const allBooks = await getAllBooks();

        // Lọc từng loại
        const ebooks = allBooks
          .filter((b) => b.type === "ebook")
          .sort((a, b) => (b.views || 0) - (a.views || 0));

        const audioBooks = allBooks
          .filter((b) => b.type === "audiobook")
          .sort((a, b) => (b.views || 0) - (a.views || 0));

        const favoriteBooks = allBooks
          .filter((b) => b.vip === true)
          .sort((a, b) => (b.views || 0) - (a.views || 0));

        setBooksByTab({
          "Đọc nhiều": ebooks,
          "Nghe nhiều": audioBooks,
          "Sách được yêu thích nhất": favoriteBooks,
        });
      } catch (err) {
        console.error("Lỗi tải sách:", err);
      } finally {
        setLoading(false);
      }
    }

    loadBooks();
  }, []);

  const books = booksByTab[activeTab] || [];

  return (
    <div className="bg-white text-black py-10 relative">
      <div className="container mx-auto relative">
        {/* --- Tiêu đề --- */}
        <div className="flex items-center gap-3 group cursor-pointer w-fit mb-4">
          <h2 className="text-3xl font-bold leading-none"> Bảng xếp hạng</h2>
          <span className="flex items-center text-blue-500 text-xl font-medium opacity-0 group-hover:opacity-100 transition duration-300">
            Xem thêm <ChevronRight className="ml-1 w-4 h-4" />
          </span>
        </div>

        {/* --- Tabs --- */}
        <div className="flex gap-6 mb-6 border-b border-gray-300">
          {Object.keys(booksByTab).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`pb-2 text-lg font-medium transition ${
                activeTab === tab
                  ? "text-blue-600 border-b-2 border-blue-600"
                  : "text-gray-500 hover:text-blue-400"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* --- Nội dung --- */}
        {loading ? (
          <div className="text-center text-gray-500 py-10">
            Đang tải sách...
          </div>
        ) : books.length > 0 ? (
          <div className="relative">
            <Swiper
              modules={[Navigation]}
              navigation={{
                nextEl: ".swiper-next",
                prevEl: ".swiper-prev",
              }}
              spaceBetween={20}
              slidesPerView={5}
              loop={false}
              className="!overflow-hidden"
            >
              {books.map((book, index) => (
                <SwiperSlide key={book.id}>
                  <Link href={`/books/${book.type}/${book.slug}`}>
                    <BookCard book={book} index={index} />
                  </Link>
                </SwiperSlide>
              ))}
            </Swiper>

            {/* --- Nút điều hướng --- */}
            <button className="swiper-prev absolute top-1/2 left-0 -translate-y-1/2 bg-gray-200 hover:bg-gray-300 p-3 rounded-full shadow z-10">
              <ChevronLeft />
            </button>
            <button className="swiper-next absolute top-1/2 right-0 -translate-y-1/2 bg-gray-200 hover:bg-gray-300 p-3 rounded-full shadow z-10">
              <ChevronRight />
            </button>
          </div>
        ) : (
          <div className="text-center text-gray-500 py-10">Cập nhật sau.</div>
        )}
      </div>
    </div>
  );
}
