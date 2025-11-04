"use client";
import dynamic from "next/dynamic";
import {
  ArrowBack,
  NoteAlt,
  FavoriteBorder,
  MenuBook,
  ChevronLeft,
  ChevronRight,
} from "@mui/icons-material";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import axiosClient from "@/api/axiosClient";
import { toast } from "react-hot-toast";

const HTMLFlipBook = dynamic(() => import("react-pageflip"), { ssr: false });

export default function BookReader({ book }) {
  const router = useRouter();
  const bookRef = useRef(null);
  const measureRef = useRef(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [allPages, setAllPages] = useState([]);
  const [loadingPages, setLoadingPages] = useState(true);
  const [popup, setPopup] = useState(null);
  const [isMobile, setIsMobile] = useState(false);
  const [confirmModal, setConfirmModal] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      const isPortrait = height > width;

      // - Mobile thật: dưới 640px → đọc cuộn dọc
      // - Tablet nhỏ (iPad mini): nếu xoay dọc → đọc dọc
      // - Tablet lớn (iPad Pro): nếu dọc → flipbook 1 trang (portrait)
      // - Tablet hoặc PC ngang → flipbook 2 trang
      if (width < 640) {
        // Điện thoại
        setIsMobile(true);
      } else if (width < 1034 && isPortrait) {
        // iPad mini, tablet nhỏ (xoay dọc)
        setIsMobile(true);
      } else if (width <= 1366 && isPortrait) {
        // iPad Pro xoay dọc → không cuộn dọc, mà flipbook 1 trang
        setIsMobile(false);
        if (bookRef.current) {
          bookRef.current
            .pageFlip()
            .update({ width: 850, height: 1100, showCover: true });
        }
      } else {
        // Tablet ngang, PC
        setIsMobile(false);
        if (bookRef.current) {
          bookRef.current
            .pageFlip()
            .update({ width: 600, height: 850, showCover: true });
        }
      }
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    window.addEventListener("orientationchange", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("orientationchange", handleResize);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "auto";
    };
  }, []);

  useEffect(() => {
    if (!book.pages || book.pages.length === 0) return;
    const sorted = [...book.pages].sort(
      (a, b) => (a.pageNumber ?? 0) - (b.pageNumber ?? 0)
    );
    setAllPages(
      sorted.map((p, i) => ({
        id: p.id || i,
        content: p.content ?? "",
      }))
    );
    setTotalPages(sorted.length);
    setTimeout(() => setLoadingPages(false), 400);
  }, [book.pages]);

  const showPopup = (message) => {
    setPopup(message);
    setTimeout(() => setPopup(null), 2000);
  };

  const nextPage = () => {
    const inst = bookRef.current?.pageFlip();
    if (currentPage >= totalPages - 1) {
      showPopup("Hết sách rồi!");
    } else {
      inst?.flipNext();
    }
  };

  const prevPage = () => {
    const inst = bookRef.current?.pageFlip();
    if (currentPage <= 0) {
      showPopup("Đây là trang đầu tiên!");
    } else {
      inst?.flipPrev();
    }
  };

  const handleFlip = (e) => setCurrentPage(e.data);

  const handleFinishReading = async () => {
    try {
      await axiosClient.post(`/api/books/${book.id}/finish`);
      toast.success("🎉 Bạn đã hoàn thành đọc sách!");
      setPopup("Đã hoàn thành đọc sách!");
      setTimeout(() => {
        router.push(`/books/${book.type}/${book.slug}`);
      }, 1500);
    } catch (err) {
      console.error("Lỗi hoàn thành đọc:", err);
      toast.error("Không thể hoàn thành sách!");
      setPopup("Lỗi khi hoàn thành!");
    }
  };

  return (
    <div className="w-full h-screen flex flex-col bg-black text-white relative">
      <div
        ref={measureRef}
        style={{
          position: "absolute",
          visibility: "hidden",
          left: "-9999px",
          top: "0",
          width: "536px",
          fontSize: "16px",
          lineHeight: "1.6",
          fontFamily: "'Noto Serif', serif",
          padding: "32px",
          whiteSpace: "pre-wrap",
        }}
      />

      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-black/70 backdrop-blur sticky top-0 z-50">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-white hover:text-gray-300 transition"
        >
          <ArrowBack />
          {!isMobile && (
            <span className="font-medium cursor-pointer">Quay lại</span>
          )}
        </button>

        <h1
          className={`text-lg font-semibold truncate ${
            isMobile ? "px-3 text-base text-center" : ""
          }`}
        >
          {book.title}
        </h1>

        <div className="flex items-center gap-4">
          <NoteAlt className="hover:text-blue-400 transition cursor-pointer" />
          <FavoriteBorder className="hover:text-red-400 transition cursor-pointer" />
          <MenuBook className="hover:text-yellow-400 transition cursor-pointer" />
        </div>
      </div>

      {loadingPages ? (
        <div className="flex-1 flex items-center justify-center text-gray-300 text-lg">
          <motion.div className="border-4 border-t-transparent border-gray-400 rounded-full w-10 h-10 animate-spin mr-3"></motion.div>
          Đang tải sách...
        </div>
      ) : (
        <motion.div
          className="flex-1 flex justify-center items-center bg-gray-900 relative pb-5 overflow-hidden"
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        >
          {/* --- MOBILE MODE: đọc dọc --- */}
          {isMobile ? (
            <div className="flex flex-col w-full max-w-3xl mx-auto bg-[#fdf6e3] text-gray-900 overflow-y-auto px-4 py-6 h-full rounded-none">
              <div className="flex justify-center items-center mb-6">
                {book.imageUrl ? (
                  <img
                    src={book.imageUrl}
                    alt={book.title}
                    className="w-full rounded-lg shadow-md object-contain"
                  />
                ) : (
                  <div className="text-center py-8 text-gray-600">
                    Không có ảnh bìa
                  </div>
                )}
              </div>

              {allPages.map((p, idx) => (
                <div
                  key={p.id}
                  className="relative flex flex-col bg-[#fdf6e3] text-gray-900 font-noto-serif leading-relaxed h-full shadow-md border border-[#e6dec2] mb-8"
                >
                  {/* Vùng cuộn nội dung */}
                  <div
                    className="flex-1 overflow-y-auto px-8 pt-8 pb-16 text-[16px] book-content scrollbar-thin scrollbar-thumb-gray-400 scrollbar-track-gray-200"
                    dangerouslySetInnerHTML={{ __html: p.content }}
                  />

                  {/* Giữ số trang luôn hiển thị ở dưới */}
                  <div className="absolute bottom-2 left-1/2 -translate-x-1/2 bg-black/80 text-white text-sm rounded-full px-3 py-1">
                    Trang {idx + 1} / {book.pages.length}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <>
              <button
                onClick={prevPage}
                className="absolute left-[5%] top-1/2 -translate-y-1/2 bg-black/60 hover:bg-black/80 text-white rounded-full p-3 z-50"
              >
                <ChevronLeft fontSize="large" />
              </button>

              {allPages.length > 0 && (
                <HTMLFlipBook
                  width={600}
                  height={850}
                  size="fixed"
                  showCover={true}
                  usePortrait={false}
                  ref={bookRef}
                  className="shadow-2xl"
                  onFlip={handleFlip}
                >
                  {/* Bìa */}
                  <div className="bg-white flex items-center justify-center h-[850px]">
                    {book.imageUrl ? (
                      <img
                        src={book.imageUrl}
                        alt={book.title}
                        className="object-contain max-h-full max-w-full"
                      />
                    ) : (
                      <div className="text-black text-center p-4">
                        Không có ảnh bìa
                      </div>
                    )}
                  </div>

                  {/* Trang nội dung */}
                  {allPages.map((p, idx) => (
                    <div
                      key={p.id}
                      className="relative flex flex-col bg-[#fdf6e3] text-gray-900 font-noto-serif leading-relaxed h-full"
                    >
                      {/* Vùng cuộn nội dung */}
                      <div
                        className="flex-1 overflow-y-auto px-8 pt-8 pb-16 text-[16px] book-content scrollbar-thin scrollbar-thumb-gray-400 scrollbar-track-gray-200"
                        dangerouslySetInnerHTML={{ __html: p.content }}
                      />

                      {/* Giữ số trang luôn hiển thị ở dưới */}
                      <div className="absolute bottom-2 left-1/2 -translate-x-1/2 bg-black/80 text-white text-sm rounded-full px-3 py-1">
                        Trang {idx + 1}
                      </div>
                    </div>
                  ))}
                </HTMLFlipBook>
              )}

              <button
                onClick={nextPage}
                className="absolute right-[5%] top-1/2 -translate-y-1/2 bg-black/60 hover:bg-black/80 text-white rounded-full p-3 z-50"
              >
                <ChevronRight fontSize="large" />
              </button>
            </>
          )}

          {/* Nút hoàn thành */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className={`fixed z-[100] ${
              isMobile
                ? "bottom-4 left-1/2 -translate-x-1/2 w-[90%] flex justify-center"
                : "top-16 right-8"
            }`}
          >
            <button
              onClick={() => setConfirmModal(true)}
              className={`w-full sm:w-auto px-6 py-3 bg-green-600 hover:bg-green-700 text-white font-semibold text-sm rounded-xl shadow-lg shadow-green-500/30 transition-all duration-300 hover:scale-[1.05] active:scale-95 cursor-pointer ${
                isMobile ? "text-base py-3 w-full mb-3" : ""
              }`}
            >
              Hoàn thành đọc
            </button>
          </motion.div>

          {/* Hiển thị số trang (PC) */}
          {!isMobile && totalPages > 0 && (
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-40">
              <div className="px-4 py-1.5 bg-black/60 backdrop-blur-md text-gray-200 rounded-full text-sm font-medium tracking-wide shadow-md border border-white/10">
                {(() => {
                  const current = Math.max(1, currentPage);
                  const isEven = current % 2 === 0;
                  const leftPage = isEven ? current - 1 : current;
                  const rightPage = Math.min(totalPages, leftPage + 1);
                  return leftPage === rightPage
                    ? `Trang ${leftPage} / ${totalPages}`
                    : `Trang ${leftPage}–${rightPage} / ${totalPages}`;
                })()}
              </div>
            </div>
          )}
        </motion.div>
      )}

      {/* Popup */}
      <AnimatePresence>
        {popup && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 flex items-center justify-center z-[9999] bg-black/50 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.8 }}
              className="bg-white text-black px-8 py-4 rounded-2xl shadow-lg text-lg font-medium"
            >
              {popup}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* --- STYLE --- */}
      <style jsx>{`
        .book-content {
          overflow: auto;
          word-wrap: break-word;
          white-space: normal;
          max-height: 100%;
          max-width: 100%;
          scrollbar-width: thin;
          scrollbar-color: #bfa97a #f5f0df; /* Firefox */
        }

        /* Scrollbar kiểu thanh vàng đồng mềm */
        .book-content::-webkit-scrollbar {
          width: 10px;
          height: 10px;
        }

        .book-content::-webkit-scrollbar-track {
          background: #f5f0df;
          border-radius: 8px;
        }

        .book-content::-webkit-scrollbar-thumb {
          background: linear-gradient(180deg, #cbb87c, #a8965a);
          border-radius: 8px;
          border: 2px solid #f5f0df;
          transition: all 0.3s ease;
        }

        .book-content::-webkit-scrollbar-thumb:hover {
          background: linear-gradient(180deg, #e2c97c, #bfa05a);
        }

        /* Giữ nguyên style bảng và ảnh */
        .book-content table {
          border-collapse: collapse;
          border: 1px solid #d4c8a8;
          width: max-content;
          min-width: 100%;
        }

        .book-content th,
        .book-content td {
          border: 1px solid #d4c8a8;
          padding: 8px 10px;
          text-align: left;
          word-break: break-word;
        }

        .book-content th {
          background: #f2ead5;
          font-weight: 600;
        }

        .book-content img {
          max-width: none;
          height: auto;
          display: block;
          margin: 0 auto;
          border-radius: 6px;
        }
        .book-content::-webkit-scrollbar {
          width: 10px;
          height: 10px;
          opacity: 0.5;
          transition: opacity 0.3s ease;
        }

        .book-content:hover::-webkit-scrollbar {
          opacity: 1;
        }
      `}</style>

      {/* Modal xác nhận hoàn thành đọc */}
      <AnimatePresence>
        {confirmModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[9999]"
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="bg-white rounded-2xl shadow-2xl w-[90%] max-w-sm text-center p-6 text-gray-800"
            >
              <h2 className="text-lg font-semibold mb-3">
                Xác nhận hoàn thành đọc sách
              </h2>
              <p className="text-sm text-gray-600 mb-6">
                Bạn có chắc chắn muốn đánh dấu sách này là <b>đã hoàn thành</b>{" "}
                không?
              </p>
              <div className="flex justify-center gap-4">
                <button
                  onClick={() => setConfirmModal(false)}
                  className="px-5 py-2 rounded-lg border border-gray-300 hover:bg-gray-100 transition"
                >
                  Hủy
                </button>
                <button
                  onClick={() => {
                    setConfirmModal(false);
                    handleFinishReading();
                  }}
                  className="px-5 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg shadow-md transition"
                >
                  Xác nhận
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
