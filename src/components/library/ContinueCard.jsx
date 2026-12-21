
"use client";

import { memo, useState } from "react";
import { useRouter } from "next/navigation";
import axiosClient from "@/api/axiosClient";
import { toast } from "react-hot-toast";
import ConfirmModal from "@/components/ConfirmModal";
import { useReadingExpire } from "@/hooks/useReadingExpire";
import dayjs from "dayjs";

function ContinueCard({ item, onRemove }) {
  const router = useRouter();

  const [showModal, setShowModal] = useState(false);
  const [returning, setReturning] = useState(false);

  // =====================================
  // PHÂN LOẠI TÀI LIỆU
  // =====================================

  const isBorrowed =
    item.isBorrowed === true ||
    item.isBorrowed === 1 ||
    item.isBorrowed === "true";

  const isRented =
    item.isRented === true ||
    item.isRented === 1 ||
    item.isRented === "true";

  const isOnlineReading = !isBorrowed && !isRented;

  const isConcurrentReadLimitEnabled =
    item.isConcurrentReadLimitEnabled === true ||
    item.isConcurrentReadLimitEnabled === 1 ||
    item.isConcurrentReadLimitEnabled === "true" ||
    item.isConcurrentReadLimitEnabled === "1";

  // Chỉ đọc trực tuyến bật giới hạn mới có thời hạn
  const hasOnlineReadingExpiry =
    isOnlineReading &&
    isConcurrentReadLimitEnabled &&
    !!item.expireDate;

  // Mượn/thuê sử dụng thời hạn riêng
  const hasExpiry =
    (isBorrowed || isRented)
      ? !!item.expireDate
      : hasOnlineReadingExpiry;

  const successMessage = isOnlineReading
    ? "Đã kết thúc lượt đọc"
    : "Đã trả sách";

  // =====================================
  // TỰ ĐỘNG XỬ LÝ KHI HẾT HẠN
  // =====================================

  const timeLeft = useReadingExpire(item, async (id) => {
    try {
      if (isBorrowed) {
        if (!item.borrowId) {
          throw new Error("Không tìm thấy mã lượt mượn sách.");
        }

        await axiosClient.post(
          `/api/borrow/return/${item.borrowId}`
        );
      } else if (isRented) {
        await axiosClient.post(
          `/api/RentalApi/return/${id}`
        );
      } else {
        // Kết thúc phiên đọc và giải phóng slot
        await axiosClient.post(
          `/api/books/${id}/finish`
        );
      }

      onRemove(item.bookId || id);

      toast.success(
        isOnlineReading
          ? "Phiên đọc đã tự động kết thúc"
          : "Sách đã tự động trả"
      );
    } catch (err) {
      console.error(
        "Lỗi tự động trả sách/kết thúc lượt đọc:",
        err
      );

      toast.error(
        err.response?.data?.message ||
        "Không thể tự động xử lý tài liệu. Vui lòng thử lại."
      );
    }
  });

  // =====================================
  // MỞ TÀI LIỆU
  // =====================================

  const handleOpen = () => {
    if (!item?.type || !item?.slug) {
      toast.error("Không tìm thấy thông tin tài liệu.");
      return;
    }

    const format = (
      item.readingFormat || "text"
    )
      .trim()
      .toLowerCase();

    const lastPage = Math.max(
      1,
      Number(item.lastPage) || 1
    );

    if (format === "pdf") {
      router.push(
        `/pdf-reader/${item.type}/${item.slug}?last=${lastPage}`
      );
      return;
    }

    router.push(
      `/reader/${item.type}/${item.slug}?resume=1`
    );
  };

  // =====================================
  // TRẢ SÁCH / KẾT THÚC LƯỢT ĐỌC
  // =====================================

  const returnBook = async () => {
    if (returning) return false;

    try {
      setReturning(true);

      if (isBorrowed) {
        if (!item.borrowId) {
          throw new Error("Không tìm thấy mã lượt mượn sách.");
        }

        await axiosClient.post(
          `/api/borrow/return/${item.borrowId}`
        );
      } else if (isRented) {
        await axiosClient.post(
          `/api/RentalApi/return/${item.bookId}`
        );
      } else {
        // Kết thúc phiên đọc và giải phóng slot đọc
        await axiosClient.post(
          `/api/books/${item.bookId}/finish`
        );
      }

      toast.success(successMessage);

      onRemove(item.bookId);

      return true;
    } catch (err) {
      console.error(
        "Lỗi trả sách/kết thúc lượt đọc:",
        err
      );

      toast.error(
        err.response?.data?.message ||
        err.message ||
        `Không thể ${
          isOnlineReading
            ? "kết thúc lượt đọc"
            : "trả sách"
        }`
      );

      return false;
    } finally {
      setReturning(false);
    }
  };

  // =====================================
  // RENDER
  // =====================================

  return (
    <div className="w-full min-w-0">
      <div
        onClick={handleOpen}
        className="relative cursor-pointer overflow-hidden rounded-2xl bg-white shadow transition hover:shadow-lg"
      >
        <div className="relative aspect-[2/3]">
          <img
            src={item.imageUrl}
            alt={item.title}
            loading="lazy"
            className="h-full w-full object-cover"
          />

          {/* Sách mượn */}
          {isBorrowed && (
            <div className="absolute left-2 top-2 rounded bg-blue-600 px-2 py-1 text-xs text-white">
              Mượn
            </div>
          )}

          {/* Sách thuê */}
          {isRented && (
            <div className="absolute left-2 top-2 rounded bg-yellow-500 px-2 py-1 text-xs text-white">
              Thuê
            </div>
          )}

          {/* Đọc trực tuyến */}
          {isOnlineReading && (
            <div className="absolute left-2 top-2 rounded bg-emerald-600 px-2 py-1 text-xs text-white">
              Đang đọc
            </div>
          )}

          {/* Thời gian còn lại */}
          {hasExpiry && timeLeft && (
            <div className="absolute bottom-0 left-0 right-0 bg-black/80 px-3 py-2 text-xs text-white">
              ⏱{" "}
              {isOnlineReading
                ? "Tự động kết thúc sau: "
                : "Tự động trả sau: "}
              {timeLeft}
            </div>
          )}

          {/* Nút thao tác */}
          <button
            type="button"
            disabled={returning}
            onClick={(e) => {
              e.stopPropagation();
              setShowModal(true);
            }}
            className="absolute right-2 top-2 rounded bg-white px-2 py-1 text-xs shadow transition hover:bg-red-500 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            {returning
              ? "Đang xử lý..."
              : isOnlineReading
                ? "Kết thúc"
                : "Trả"}
          </button>
        </div>
      </div>

      {/* THÔNG TIN TÀI LIỆU */}
      <div
        onClick={handleOpen}
        className="mt-3 cursor-pointer text-center"
      >
        <div className="line-clamp-2 font-semibold">
          {item.title}
        </div>

        <div className="text-xs text-gray-500">
          Trang {item.lastPage || 1}
        </div>

        {item.readingFormat?.toLowerCase() === "pdf" && (
          <div className="mt-1 text-xs font-medium text-blue-600">
            Đang đọc PDF
          </div>
        )}

        {hasExpiry && item.expireDate && (
          <div className="mt-1 text-xs text-orange-600">
            Hết hạn:{" "}
            {dayjs.utc(item.expireDate).local().format("DD/MM/YYYY")}
          </div>
        )}
      </div>

      {/* MODAL XÁC NHẬN */}
      <ConfirmModal
        show={showModal}
        title={
          isOnlineReading
            ? "Xác nhận kết thúc lượt đọc"
            : "Xác nhận trả sách"
        }
        message={
          isOnlineReading
            ? `Bạn có chắc muốn kết thúc lượt đọc "${item.title}"? Slot đọc sẽ được giải phóng để người khác có thể đọc sách.`
            : `Bạn có chắc muốn trả "${item.title}"?`
        }
        onCancel={() => {
          if (!returning) {
            setShowModal(false);
          }
        }}
        onConfirm={async () => {
          const success = await returnBook();

          if (success) {
            setShowModal(false);
          }
        }}
      />
    </div>
  );
}

export default memo(ContinueCard);
