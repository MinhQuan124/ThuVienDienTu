"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useReport } from "@/hooks/useReport";
import { toast } from "react-hot-toast";

const reasonsByType = {
  book_page: [
    { value: "typo", label: "Sai chính tả" },
    { value: "ocr_error", label: "Lỗi OCR" },
    { value: "missing_content", label: "Thiếu nội dung" },
    { value: "wrong_page", label: "Sai trang" },
    { value: "copyright", label: "Vi phạm bản quyền" },
    { value: "other", label: "Khác" },
  ],

  forum_post: [
    { value: "spam", label: "Spam" },
    { value: "abuse", label: "Ngôn từ xúc phạm" },
    { value: "advertising", label: "Quảng cáo" },
    { value: "misinformation", label: "Thông tin sai" },
    { value: "other", label: "Khác" },
  ],

  review: [
    { value: "spam", label: "Spam" },
    { value: "abuse", label: "Ngôn từ xúc phạm" },
    { value: "fake_review", label: "Đánh giá giả" },
    { value: "other", label: "Khác" },
  ],

  comment: [
    { value: "spam", label: "Spam" },
    { value: "abuse", label: "Ngôn từ xúc phạm" },
    { value: "advertising", label: "Quảng cáo" },
    { value: "misinformation", label: "Thông tin sai" },
    { value: "other", label: "Khác" },
  ],
};

export default function ReportModal({
  open,
  onClose,
  targetType,
  targetId,
  pageNumber,
  pages = [],
}) {
  const { sendReport, loading } = useReport();

  const [reason, setReason] = useState("");
  const [description, setDescription] = useState("");
  const [selectedPage, setSelectedPage] = useState(null);

  const reasons = reasonsByType[targetType] || [];
  const isBookPage = targetType === "book_page";

  useEffect(() => {
    if (!open) return;

    setReason("");
    setDescription("");
    setSelectedPage(pageNumber ?? null);
  }, [open, pageNumber]);

  if (!open || typeof document === "undefined") {
    return null;
  }

  const handleSubmit = async (event) => {
    event?.preventDefault();

    if (loading) return;

    if (!targetType || !targetId) {
      toast.error("Thiếu thông tin nội dung cần báo cáo.");
      return;
    }

    if (!reason) {
      toast.error("Vui lòng chọn lý do báo cáo.");
      return;
    }

    if (
      isBookPage &&
      pages.length > 0 &&
      (selectedPage === null || selectedPage === "")
    ) {
      toast.error("Vui lòng chọn trang cần báo cáo.");
      return;
    }

    try {
      const result = await sendReport({
        targetType,
        targetId,
        pageNumber: isBookPage ? selectedPage : null,
        reason,
        description: description.trim(),
      });

      // Giữ modal mở nếu API không gửi báo cáo thành công.
      if (!result) return;

      setReason("");
      setDescription("");
      setSelectedPage(null);

      onClose?.();
    } catch (error) {
      console.error("Lỗi gửi báo cáo:", error);
      toast.error("Không thể gửi báo cáo. Vui lòng thử lại.");
    }
  };

  const handleClose = () => {
    if (loading) return;

    setReason("");
    setDescription("");
    setSelectedPage(null);

    onClose?.();
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="report-modal-title"
      onClick={(event) => event.stopPropagation()}
    >
      <div
        className="w-full max-w-[420px] rounded-2xl bg-white p-6 shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Header */}
        <div className="mb-5 flex items-center justify-between gap-3">
          <div>
            <h2
              id="report-modal-title"
              className="text-lg font-semibold text-gray-900"
            >
              Báo cáo nội dung
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Vui lòng cung cấp thông tin về vấn đề bạn gặp phải.
            </p>
          </div>

          <button
            type="button"
            onClick={handleClose}
            disabled={loading}
            aria-label="Đóng"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-2xl text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            ×
          </button>
        </div>

        {/* Chọn trang cần báo cáo */}
        {isBookPage && pages.length > 0 && (
          <div className="mb-4">
            <label
              htmlFor="report-page"
              className="mb-1.5 block text-sm font-medium text-gray-700"
            >
              Trang cần báo cáo
            </label>

            <select
              id="report-page"
              value={selectedPage ?? ""}
              onChange={(event) => {
                const value = event.target.value;
                setSelectedPage(value === "" ? null : Number(value));
              }}
              disabled={loading}
              className="w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-gray-100"
            >
              <option value="">Chọn trang</option>

              {pages.map((page) => (
                <option key={page.pageNumber} value={page.pageNumber}>
                  Trang {page.pageNumber}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Lý do báo cáo */}
        <div className="mb-4">
          <label
            htmlFor="report-reason"
            className="mb-1.5 block text-sm font-medium text-gray-700"
          >
            Lý do báo cáo <span className="text-red-500">*</span>
          </label>

          <select
            id="report-reason"
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            disabled={loading}
            required
            className="w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-gray-100"
          >
            <option value="">Chọn lý do</option>

            {reasons.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </div>

        {/* Mô tả chi tiết */}
        <div>
          <label
            htmlFor="report-description"
            className="mb-1.5 block text-sm font-medium text-gray-700"
          >
            Mô tả thêm
            <span className="ml-1 font-normal text-gray-400">
              (Không bắt buộc)
            </span>
          </label>

          <textarea
            id="report-description"
            rows={4}
            maxLength={1000}
            placeholder="Mô tả vấn đề bạn gặp phải..."
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            disabled={loading}
            className="w-full resize-none rounded-lg border border-gray-300 p-3 text-sm outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-gray-100"
          />

          <div className="mt-1 text-right text-xs text-gray-400">
            {description.length}/1000 ký tự
          </div>
        </div>

        {/* Nút thao tác */}
        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={handleClose}
            disabled={loading}
            className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Hủy
          </button>

          <button
            type="button"
            onClick={handleSubmit}
            disabled={loading}
            className="inline-flex min-w-[130px] items-center justify-center rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-300 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Đang gửi..." : "Gửi báo cáo"}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
