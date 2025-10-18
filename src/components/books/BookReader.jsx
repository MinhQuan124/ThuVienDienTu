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

// Hàm chia trang dựa theo kích thước thật — tránh cắt chữ
function paginateByMeasure(text, measureElem, pageWidth, pageHeight) {
  if (!measureElem) return [];
  const words = text.split(/\s+/);
  const pages = [];
  let current = "";

  measureElem.style.width = `${pageWidth}px`;
  measureElem.style.whiteSpace = "pre-wrap";
  measureElem.style.overflow = "visible";

  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const test = (current ? current + " " : "") + word;
    measureElem.innerText = test;

    if (measureElem.scrollHeight <= pageHeight) {
      current = test;
    } else {
      if (!current) {
        pages.push(test);
        current = "";
      } else {
        pages.push(current);
        current = word;
        measureElem.innerText = current;
        if (measureElem.scrollHeight > pageHeight) {
          pages.push(current);
          current = "";
        }
      }
    }
  }

  if (current && current.trim()) pages.push(current.trim());
  measureElem.innerText = "";
  return pages;
}

export default function BookReader({ book }) {
  const router = useRouter();
  const bookRef = useRef(null);
  const measureRef = useRef(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [allPages, setAllPages] = useState([]);
  const [loadingPages, setLoadingPages] = useState(true);
  const [popup, setPopup] = useState(null);
  const [showFinishButton, setShowFinishButton] = useState(true);

  // Khóa scroll khi đang đọc
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "auto";
    };
  }, []);

  // Chia nội dung sách thành nhiều trang
  useEffect(() => {
    if (!book.pages || book.pages.length === 0) return;
    const measureElem = measureRef.current;
    if (!measureElem) return;

    const PAGE_WIDTH = 600;
    const PAGE_HEIGHT = 850;
    const PADDING = 32 * 2;
    const FOOTER = 40;
    const CONTENT_HEIGHT = PAGE_HEIGHT - PADDING - FOOTER - 20;
    const CONTENT_WIDTH = PAGE_WIDTH - 32 * 2;

    const sorted = [...book.pages].sort(
      (a, b) => (a.pageNumber ?? 0) - (b.pageNumber ?? 0)
    );

    const flattened = [];
    sorted.forEach((page, idx) => {
      const chunks = paginateByMeasure(
        page.content ?? "",
        measureElem,
        CONTENT_WIDTH,
        CONTENT_HEIGHT
      );
      chunks.forEach((chunk, subIdx) => {
        flattened.push({
          id: `${idx}-${subIdx}`,
          label: `${page.pageNumber ?? idx + 1}.${subIdx + 1}`,
          content: chunk,
        });
      });
    });

    setAllPages(flattened);
    setTotalPages(flattened.length);
    setTimeout(() => setLoadingPages(false), 500);
  }, [book.pages]);

  // Hiển popup 2s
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

  const handleFlip = (e) => {
    setCurrentPage(e.data);
  };

  const handleFinishReading = async () => {
    try {
      await axiosClient.post(`/books/${book.id}/finish`);
      toast.success(" Bạn đã hoàn thành đọc sách!");
      setPopup("Đã hoàn thành đọc sách!");

      //  Chuyển sang trang chi tiết sách sau 1.5 giây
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
      {/* Element đo kích thước text */}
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

      {/* Thanh tiêu đề */}
      <div className="flex items-center justify-between px-4 py-3 bg-black/70 backdrop-blur sticky top-0 z-50">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-white hover:text-gray-300 transition"
        >
          <ArrowBack />
          <span className="font-medium cursor-pointer">Quay lại</span>
        </button>

        <h1 className="text-lg font-semibold truncate">{book.title}</h1>

        <div className="flex items-center gap-4">
          <button className="hover:text-blue-400 transition">
            <NoteAlt />
          </button>
          <button className="hover:text-red-400 transition">
            <FavoriteBorder />
          </button>
          <button className="hover:text-yellow-400 transition">
            <MenuBook />
          </button>
        </div>
      </div>

      {/* Hiển thị loading khi đang chia trang */}
      {loadingPages ? (
        <div className="flex-1 flex items-center justify-center text-gray-300 text-lg">
          <motion.div className="border-4 border-t-transparent border-gray-400 rounded-full w-12 h-12 animate-spin mr-3"></motion.div>
          Đang tải trang sách...
        </div>
      ) : (
        <motion.div
          className="flex-1 flex justify-center items-center bg-gray-900 relative pb-5"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          {/* Nút trái */}
          <button
            onClick={prevPage}
            className="absolute left-[5%] top-1/2 -translate-y-1/2 bg-black/60 hover:bg-black/80 text-white rounded-full p-3 z-50"
          >
            <ChevronLeft fontSize="large" />
          </button>

          {/* Flipbook */}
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
                  className="h-[850px] flex flex-col justify-between bg-[#fdf6e3] text-gray-900 font-noto-serif leading-relaxed"
                >
                  <div className="flex-1 p-8 text-[16px] whitespace-pre-line overflow-hidden">
                    {p.content}
                  </div>
                  <div className="text-right text-sm text-gray-600 px-8 pb-6">
                    Trang {idx + 1}
                  </div>
                </div>
              ))}
            </HTMLFlipBook>
          )}
          {/* Nut finish */}
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="fixed top-15 right-8 z-[100]"
          >
            <button
              onClick={handleFinishReading}
              className="px-6 py-3 bg-green-600 hover:bg-green-700
               text-white font-semibold text-sm rounded-xl
               shadow-lg shadow-green-500/30
               transition-all duration-300 hover:scale-[1.05] active:scale-95 cursor-pointer"
            >
              Hoàn thành đọc
            </button>
          </motion.div>

          {/* Nút phải */}
          <button
            onClick={nextPage}
            className="absolute right-[5%] top-1/2 -translate-y-1/2 bg-black/60 hover:bg-black/80 text-white rounded-full p-3 z-50"
          >
            <ChevronRight fontSize="large" />
          </button>

          {/* Hiển thị số trang (2 trang song song) */}
          {totalPages > 0 && (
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

      {/* Popup thông báo */}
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
    </div>
  );
}
