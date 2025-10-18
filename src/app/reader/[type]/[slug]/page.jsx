"use client";
import { useParams } from "next/navigation";
import BookReader from "@/components/books/BookReader";
import { useEffect, useState } from "react";
import axiosClient from "@/api/axiosClient";
import { toast } from "react-hot-toast";

export default function ReaderPage() {
  const { type, slug } = useParams();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    async function fetchBookAndPages() {
      try {
        const bookRes = await axiosClient.get(`/books/${type}/${slug}`);
        const pagesRes = await axiosClient.get(`/books/${type}/${slug}/pages`);
        setBook({ ...bookRes.data, pages: pagesRes.data });
      } catch (err) {
        console.error("Lỗi khi gọi API sách:", err);
        setError(true);
        toast.error("Không thể tải sách!");
      } finally {
        setLoading(false);
      }
    }

    fetchBookAndPages();
  }, [type, slug]);

  // 🔹 Trả sách khi thoát
  useEffect(() => {
    const handleUnload = async () => {
      if (book) {
        try {
          await axiosClient.post(`/books/${book.id}/return`);
          console.log("Đã trả sách khi thoát!");
        } catch (err) {
          console.error("Lỗi khi trả sách:", err);
        }
      }
    };

    window.addEventListener("beforeunload", handleUnload);
    return () => window.removeEventListener("beforeunload", handleUnload);
  }, [book]);

  if (loading)
    return (
      <div className="fixed inset-0 flex flex-col items-center justify-center bg-black text-white z-50">
        <div className="w-14 h-14 border-4 border-gray-300 border-t-blue-500 rounded-full animate-spin mb-6"></div>
        <p className="text-lg font-medium animate-pulse">Đang tải sách...</p>
      </div>
    );

  if (error || !book)
    return (
      <div className="text-center py-10 text-red-500">
        Không tìm thấy sách hoặc nội dung.
      </div>
    );

  return <BookReader book={book} />;
}
