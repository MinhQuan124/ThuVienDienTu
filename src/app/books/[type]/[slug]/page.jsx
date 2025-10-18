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

  //  Đưa fetchReadingStatus ra ngoài để tái sử dụng
  const fetchReadingStatus = async () => {
    if (!book) return;
    setLoadingStatus(true);
    try {
      const res = await axiosClient.get(`/books/${book.id}/status`);
      setIsReading(res.data.isReading);
      setLastPage(res.data.lastPage || 1);
    } catch {
      setIsReading(false);
    } finally {
      setLoadingStatus(false);
    }
  };

  // Gọi khi book thay đổi
  useEffect(() => {
    fetchReadingStatus();
  }, [book]);

  if (loading) return <p className="text-center py-30">Đang tải sách...</p>;
  if (error || !book)
    return (
      <p className="text-center py-30 text-red-500">Không tìm thấy sách</p>
    );

  //  Bắt đầu đọc
  const handleStartReading = async () => {
    try {
      const res = await axiosClient.post(`/books/${book.id}/read`);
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

  //  Tiếp tục đọc
  const handleContinue = () => {
    router.push(`/reader/${book.type}/${book.slug}?page=${lastPage}`);
  };

  //  Trả sách
  const handleReturnBook = async () => {
    try {
      const res = await axiosClient.post(`/books/${book.id}/return`);
      if (res.status === 200) {
        toast.success("Đã trả sách thành công!");

        await fetchReadingStatus();

        // Cập nhật lại số lượng sách trong UI
        setBook((prev) => ({
          ...prev,
          quantity: prev.quantity + 1,
        }));

        // Cập nhật lại trạng thái
        setIsReading(false);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Không thể trả sách!");
    }
  };

  return (
    <div className="container mx-auto my-10">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Ảnh sách */}
        <div className="flex justify-center relative">
          <img
            src={book.imageUrl}
            alt={book.title}
            width={300}
            height={400}
            className="rounded-lg shadow-md object-cover h-[500px] w-[350px]"
          />
          <div
            className={`absolute top-0 right-17.5 text-xs font-bold px-2 py-1 rounded-tr-lg rounded-bl-lg ${
              book.vip ? "bg-blue-500 text-white" : "bg-gray-500 text-black"
            }`}
          >
            {book.vip ? "THÀNH VIÊN" : "MIỄN PHÍ"}
          </div>
        </div>

        {/* Thông tin sách */}
        <div className="md:col-span-2 mr-10">
          <h1 className="text-3xl font-bold uppercase">{book.title}</h1>

          <BookMeta
            author={book.author}
            category={book.category}
            publisher={book.publisher}
            releaseDate={book.releaseDate}
            packageType={book.vip ? "Thành viên" : "Miễn phí"}
            quantity={book.quantity}
          />

          <div className="border-1 border-gray-300 my-6"></div>

          {/* ====== Nút hành động ====== */}
          <div className="flex flex-wrap items-center gap-4 mb-6">
            {loadingStatus ? (
              <button className="px-6 py-3 font-bold rounded-lg bg-gray-300 text-gray-600 cursor-not-allowed">
                Đang kiểm tra trạng thái...
              </button>
            ) : isReading ? (
              <>
                {/* Tiếp tục đọc */}
                <button
                  onClick={handleContinue}
                  className="px-6 py-3 bg-green-500 font-bold text-white rounded-lg hover:bg-green-600 flex items-center cursor-pointer"
                >
                  <BookIcon />
                  <span className="ml-2">Tiếp tục đọc</span>
                </button>

                {/* Trả sách */}
                <button
                  onClick={handleReturnBook}
                  className="px-6 py-3 bg-slate-500 font-bold text-white rounded-lg hover:bg-slate-600 flex items-center cursor-pointer"
                >
                  <span className="ml-2">Trả sách</span>
                </button>
              </>
            ) : book.quantity <= 0 ? (
              <button
                disabled
                className="px-6 py-3 font-bold rounded-lg flex items-center bg-gray-400 text-white cursor-not-allowed"
              >
                <BookIcon />
                <span className="ml-2">Hết sách</span>
              </button>
            ) : (
              <button
                onClick={handleStartReading}
                className="px-6 py-3 font-bold rounded-lg flex items-center bg-blue-500 text-white hover:bg-blue-600 cursor-pointer"
              >
                <BookIcon />
                <span className="ml-2">Đọc ngay</span>
              </button>
            )}

            {/* Đọc PDF */}
            <button className="flex px-6 py-3 bg-red-500 font-bold text-white rounded-lg hover:bg-red-600 cursor-pointer">
              <DocumentIcon />
              <span className="ml-2">Đọc PDF</span>
            </button>

            {/* Thuê sách */}
            <button className="flex flex-row items-center px-6 py-1 bg-green-500 font-bold text-white rounded-lg hover:bg-green-600 cursor-pointer">
              <CoinIcon css={"size-6"} />
              <div className="flex flex-col ml-2 text-left">
                <span>Thuê sách</span>
                <span className="text-xs">1000 xu/ngày</span>
              </div>
            </button>

            {/* Yêu thích */}
            <button className="flex flex-col items-center cursor-pointer hover:text-red-500 hover:bg-slate-100 px-2 py-1 rounded-xl">
              <HeartIcon css={"size-6"} />
              <span className="text-sm">Yêu thích</span>
            </button>

            {/* Chia sẻ */}
            <button className="flex flex-col items-center cursor-pointer hover:text-blue-500 hover:bg-slate-100 px-2 py-1 rounded-xl">
              <ShareIcon />
              <span className="text-sm">Chia sẻ</span>
            </button>

            {/* Bình luận */}
            <button className="flex flex-col items-center cursor-pointer hover:text-green-400 hover:bg-slate-100 px-2 py-1 rounded-xl">
              <CommentIcon />
              <span className="text-sm">Bình luận</span>
            </button>
          </div>

          {/* Giới thiệu */}
          <div className="my-6">
            <h1 className="font-bold text-xl mb-2">Giới thiệu</h1>
            <p className={`${isExpanded ? "" : "line-clamp-4"}`}>
              {book.description}
            </p>
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="mt-2 text-blue-500 hover:underline cursor-pointer"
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
