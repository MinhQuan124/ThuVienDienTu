"use client";

import { useEffect, useState } from "react";
import { Close } from "@mui/icons-material";
import { toast } from "react-hot-toast";
import { useBookReports } from "@/hooks/useBookReports";

export default function ReportBookIssueModal({
  open,
  onClose,
  bookId,
  pageNumber,
  userId,
}) {
  const [type, setType] = useState("typo");
  const [message, setMessage] = useState("");

  const { createReport, loading } = useBookReports();

  useEffect(() => {
    if (open) {
      setMessage("");
      setType("typo");
    }
  }, [open]);

  if (!open) return null;

  const handleSubmit = async () => {
    try {
      await createReport({
        bookId,
        pageNumber,
        content: message,
      });

      toast.success("Đã gửi báo lỗi!");
      onClose();
    } catch (err) {
      toast.error(err.message);
    }
  };
  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-[200]">
      <div className="w-full max-w-lg bg-zinc-900 rounded-xl p-6 shadow-2xl relative">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 cursor-pointer hover:text-red-400"
        >
          <Close />
        </button>

        <h2 className="text-lg font-semibold mb-4 text-red-400">
          Báo lỗi sách
        </h2>

        <div className="mb-4 text-sm text-gray-400">
          Trang hiện tại: {pageNumber ?? "Không xác định"}
        </div>

        <select
          value={type}
          onChange={(e) => setType(e.target.value)}
          className="w-full mb-4 bg-zinc-800 p-2 rounded"
        >
          <option value="typo">Sai chính tả</option>
          <option value="missing_content">Thiếu nội dung</option>
          <option value="format">Lỗi định dạng</option>
          <option value="other">Khác</option>
        </select>

        <textarea
          rows={4}
          placeholder="Mô tả lỗi..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="w-full bg-zinc-800 p-3 rounded resize-none"
        />

        <button
          onClick={handleSubmit}
          disabled={loading}
          className="mt-4 w-full bg-red-500 hover:bg-red-600 py-2 cursor-pointer rounded font-semibold disabled:opacity-50"
        >
          {loading ? "Đang gửi..." : "Gửi báo lỗi"}
        </button>
      </div>
    </div>
  );
}
