"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import axiosClient from "@/api/axiosClient";
import { toast } from "react-hot-toast";

import BookMeta from "@/components/books/BookMeta";
import {
  BookIcon,
  CoinIcon,
  CommentIcon,
  DocumentIcon,
  HeartIcon,
  ShareIcon,
} from "@/icons";
import CommentSection from "@/components/books/CommentSection";
import { useBookDetail } from "@/hooks/useBookDetail";

export default function BookDetailPage() {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isReading, setIsReading] = useState(false);
  const [lastPage, setLastPage] = useState(1);
  const [loadingStatus, setLoadingStatus] = useState(true);

  const params = useParams();
  const { type, slug } = params;
  const { book: fetchedBook, loading, error } = useBookDetail(type, slug);
  const [book, setBook] = useState(null);
  const router = useRouter();

  useEffect(() => {
    if (fetchedBook) setBook(fetchedBook);
  }, [fetchedBook]);

  const fetchReadingStatus = async () => {
    if (!book) return;
    setLoadingStatus(true);
    try {
      const res = await axiosClient.get(`/api/books/${book.id}/status`);
      setIsReading(res.data.isReading);
      setLastPage(res.data.lastPage || 1);
    } catch {
      setIsReading(false);
    } finally {
      setLoadingStatus(false);
    }
  };

  useEffect(() => {
    fetchReadingStatus();
  }, [book]);

  if (loading) return <p className="text-center py-30">Đang tải sách...</p>;
  if (error || !book)
    return (
      <p className="text-center py-30 text-red-500">Không tìm thấy sách</p>
    );

  const handleStartReading = async () => {
    try {
      const res = await axiosClient.post(`/api/books/${book.id}/read`);
      if (res.status === 200) {
        toast.success("Bắt đầu đọc sách!");
        setBook((prev) => ({
          ...prev,
          quantity: prev.quantity - 1,
        }));
        setIsReading(true);
        router.push(`/reader/${book.type}/${book.slug}`);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Không thể bắt đầu đọc!");
    }
  };

  const handleContinue = () => {
    router.push(`/reader/${book.type}/${book.slug}?page=${lastPage}`);
  };

  const handleReturnBook = async () => {
    try {
      const res = await axiosClient.post(`/api/books/${book.id}/return`);
      if (res.status === 200) {
        toast.success("Đã trả sách thành công!");

        await fetchReadingStatus();

        setBook((prev) => ({
          ...prev,
          quantity: prev.quantity + 1,
        }));

        setIsReading(false);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Không thể trả sách!");
    }
  };

  return (
    <div className="container mx-auto my-10 px-4 md:px-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {/* Ảnh sách */}
        <div className="flex justify-center sm:justify-end">
          <div className="relative inline-block">
            <img
              src={book.imageUrl}
              alt={book.title}
              className="rounded-lg shadow-md object-cover h-[450px] w-[300px] sm:h-[480px] sm:w-[320px] md:h-[500px] md:w-[350px]"
            />
            <div
              className={`absolute top-0 right-0 text-xs font-bold px-2 py-1 rounded-tr-lg rounded-bl-lg ${
                book.vip ? "bg-blue-500 text-white" : "bg-gray-500 text-black"
              }`}
            >
              {book.vip ? "THÀNH VIÊN" : "MIỄN PHÍ"}
            </div>
          </div>
        </div>

        {/* Thông tin sách */}
        <div className="md:col-span-2 md:mr-10 text-center md:text-left">
          <h1 className="text-2xl md:text-3xl font-bold uppercase mb-4">
            {book.title}
          </h1>

          <BookMeta
            author={book.author}
            category={book.category}
            publisher={book.publisher}
            releaseDate={book.releaseDate}
            packageType={book.vip ? "Thành viên" : "Miễn phí"}
            quantity={book.quantity}
          />

          <div className="border-t border-gray-300 my-6"></div>

          {/* ====== Nút hành động ====== */}
          <div className="flex flex-col sm:flex-row sm:flex-wrap items-center gap-4 mb-6 justify-center md:justify-start">
            {loadingStatus ? (
              <button className="w-full sm:w-auto px-6 py-3 font-bold rounded-lg bg-gray-300 text-gray-600 cursor-not-allowed">
                Đang kiểm tra trạng thái...
              </button>
            ) : isReading ? (
              <>
                {/* Tiếp tục đọc */}
                <button
                  onClick={handleContinue}
                  className="w-full sm:w-auto px-6 py-3 bg-green-500 font-bold text-white rounded-lg hover:bg-green-600 flex items-center justify-center cursor-pointer"
                >
                  <BookIcon />
                  <span className="ml-2">Tiếp tục đọc</span>
                </button>

                {/* Trả sách */}
                <button
                  onClick={handleReturnBook}
                  className="w-full sm:w-auto px-6 py-3 bg-slate-500 font-bold text-white rounded-lg hover:bg-slate-600 flex items-center justify-center cursor-pointer"
                >
                  <span className="ml-2">Trả sách</span>
                </button>
              </>
            ) : book.quantity <= 0 ? (
              <button
                disabled
                className="w-full sm:w-auto px-6 py-3 font-bold rounded-lg flex items-center justify-center bg-gray-400 text-white cursor-not-allowed"
              >
                <BookIcon />
                <span className="ml-2">Hết sách</span>
              </button>
            ) : (
              <button
                onClick={handleStartReading}
                className="w-full sm:w-auto px-6 py-3 font-bold rounded-lg flex items-center justify-center bg-blue-500 text-white hover:bg-blue-600 cursor-pointer"
              >
                <BookIcon />
                <span className="ml-2">Đọc ngay</span>
              </button>
            )}

            {/* Đọc PDF */}
            <button className="w-full sm:w-auto flex justify-center px-6 py-3 bg-red-500 font-bold text-white rounded-lg hover:bg-red-600 cursor-pointer">
              <DocumentIcon />
              <span className="ml-2">Đọc PDF</span>
            </button>

            {/* Thuê sách */}
            <button className="w-full sm:w-auto flex flex-row items-center justify-center px-6 py-2 bg-green-500 font-bold text-white rounded-lg hover:bg-green-600 cursor-pointer">
              <CoinIcon css={"size-6"} />
              <div className="flex flex-col ml-2 text-left">
                <span>Thuê sách</span>
                <span className="text-xs">1000 xu/ngày</span>
              </div>
            </button>

            {/* Các nút icon nhỏ */}
            <div className="flex flex-wrap justify-center md:justify-start gap-3 mt-2">
              <button className="flex flex-col items-center cursor-pointer hover:text-red-500 hover:bg-slate-100 px-2 py-1 rounded-xl">
                <HeartIcon css={"size-6"} />
                <span className="text-sm">Yêu thích</span>
              </button>

              <button className="flex flex-col items-center cursor-pointer hover:text-blue-500 hover:bg-slate-100 px-2 py-1 rounded-xl">
                <ShareIcon />
                <span className="text-sm">Chia sẻ</span>
              </button>

              <button className="flex flex-col items-center cursor-pointer hover:text-green-400 hover:bg-slate-100 px-2 py-1 rounded-xl">
                <CommentIcon />
                <span className="text-sm">Bình luận</span>
              </button>
            </div>
          </div>

          {/* Giới thiệu */}
          <div className="my-6 text-justify">
            <h1 className="font-bold text-xl mb-2 text-center md:text-left">
              Giới thiệu
            </h1>
            <p
              className={`${
                isExpanded ? "" : "line-clamp-4"
              } text-base leading-relaxed`}
            >
              {book.description}
            </p>
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="mt-2 text-blue-500 hover:underline cursor-pointer text-sm"
            >
              {isExpanded ? "Thu gọn" : "Xem thêm"}
            </button>
          </div>

          <CommentSection />
        </div>
      </div>
    </div>
  );
}
