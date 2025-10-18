"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Visibility } from "@mui/icons-material";
import { getBooksByType } from "@/api/booksApi";

export default function EbookPage() {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState("newest");

  useEffect(() => {
    async function loadBooks() {
      const ebooks = await getBooksByType("ebook");
      setBooks(ebooks);
      setLoading(false);
    }
    loadBooks();
  }, []);

  const sortedBooks = [...books].sort((a, b) => {
    if (sortBy === "views") return (b.views || 0) - (a.views || 0);
    return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
  });

  if (loading)
    return (
      <div className="h-screen flex items-center justify-center text-gray-500">
        Đang tải danh sách Ebook...
      </div>
    );

  return (
    <div className="bg-gray-50 min-h-screen py-8 px-10 text-gray-900">
      <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold"> Thư viện Ebook</h1>
          <div className="flex items-center gap-2">
            <label className="text-gray-600 text-base">Sắp xếp theo:</label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="border border-gray-300 rounded-md px-3 py-1.5 text-base focus:outline-none focus:ring-2 focus:ring-blue-400 bg-white"
            >
              <option value="newest">Mới nhất</option>
              <option value="views">Xem nhiều</option>
            </select>
          </div>
        </div>

        {/* Danh sách Ebook */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5  gap-4">
          {sortedBooks.map((book) => (
            <Link
              key={book.id}
              href={`/books/${book.type}/${book.slug}`}
              className="group block text-center"
            >
              <div className="relative bg-white rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                <img
                  src={book.imageUrl || "/default-book.jpg"}
                  alt={book.title || "Ảnh sách"}
                  className="w-full h-[400px] object-cover"
                />
                <div
                  className={`absolute top-2 right-2 text-white text-xs font-bold px-2 py-1 rounded-md ${
                    book.vip ? "bg-blue-500" : "bg-gray-500"
                  }`}
                >
                  {book.vip ? "THÀNH VIÊN" : "MIỄN PHÍ"}
                </div>
              </div>

              <h3 className="mt-3 text-sm font-semibold text-gray-800 group-hover:text-blue-600 line-clamp-2">
                {book.title}
              </h3>
              <div className="flex justify-center items-center gap-1 text-gray-500 text-sm mt-1">
                <Visibility fontSize="small" /> {book.views || 0}
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
