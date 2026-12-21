"use client";

import { useCallback, useState } from "react";
import axiosClient from "@/api/axiosClient";
import { toast } from "react-hot-toast";

const REPORT_ENDPOINTS = {
  book_page: "/api/reports",
  comment: "/api/reports",
  review: "/api/reports",
  forum_post: "/api/forum-reports",
};

const VALID_REASONS = {
  book_page: [
    "typo",
    "ocr_error",
    "missing_content",
    "wrong_page",
    "copyright",
    "other",
  ],
  comment: ["spam", "abuse", "advertising", "misinformation", "other"],
  review: ["spam", "abuse", "fake_review", "other"],
  forum_post: ["spam", "abuse", "advertising", "misinformation", "other"],
};

function getErrorMessage(error) {
  const data = error?.response?.data;

  if (typeof data?.message === "string" && data.message.trim()) {
    return data.message.trim();
  }

  if (typeof data?.error === "string" && data.error.trim()) {
    return data.error.trim();
  }

  if (error?.response?.status === 400) {
    return "Thông tin báo cáo không hợp lệ.";
  }

  if (error?.response?.status === 401) {
    return "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.";
  }

  if (error?.response?.status === 403) {
    return "Bạn không có quyền gửi báo cáo này.";
  }

  if (error?.response?.status === 404) {
    return "Không tìm thấy nội dung cần báo cáo. Vui lòng tải lại trang và thử lại.";
  }

  if (error?.response?.status >= 500) {
    return "Máy chủ đang gặp sự cố. Vui lòng thử lại sau.";
  }

  if (!error?.response) {
    return "Không thể kết nối đến máy chủ. Vui lòng kiểm tra kết nối mạng.";
  }

  return "Không thể gửi báo cáo. Vui lòng thử lại.";
}

export function useReport() {
  const [loading, setLoading] = useState(false);

  const sendReport = useCallback(
    async ({
      targetType,
      targetId,
      pageNumber = null,
      reason,
      description = "",
    } = {}) => {
      const normalizedType =
        typeof targetType === "string" ? targetType.trim() : "";

      const normalizedId =
        targetId !== null && targetId !== undefined
          ? String(targetId).trim()
          : "";

      const normalizedReason = typeof reason === "string" ? reason.trim() : "";

      const normalizedDescription =
        typeof description === "string" ? description.trim() : "";

      if (!normalizedType || !normalizedId) {
        toast.error("Thiếu thông tin nội dung cần báo cáo.");
        return null;
      }

      const endpoint = REPORT_ENDPOINTS[normalizedType];
      if (!endpoint) {
        toast.error("Loại nội dung báo cáo không hợp lệ.");
        return null;
      }

      if (!normalizedReason) {
        toast.error("Vui lòng chọn lý do báo cáo.");
        return null;
      }

      if (!VALID_REASONS[normalizedType]?.includes(normalizedReason)) {
        toast.error("Lý do báo cáo không hợp lệ.");
        return null;
      }

      if (
        normalizedType === "book_page" &&
        pageNumber !== null &&
        pageNumber !== undefined &&
        (!Number.isInteger(Number(pageNumber)) || Number(pageNumber) < 1)
      ) {
        toast.error("Số trang báo cáo không hợp lệ.");
        return null;
      }

      if (normalizedDescription.length > 1000) {
        toast.error("Mô tả báo cáo không được vượt quá 1000 ký tự.");
        return null;
      }

      const payload = {
        targetType: normalizedType,
        targetId: normalizedId,
        reason: normalizedReason,
        description: normalizedDescription || null,
      };

      if (normalizedType === "book_page" && pageNumber != null) {
        payload.pageNumber = Number(pageNumber);
      }

      setLoading(true);

      try {
        const response = await axiosClient.post(endpoint, payload);

        toast.success("Báo cáo đã được gửi thành công.");

        return response?.data ?? true;
      } catch (error) {
        const message = getErrorMessage(error);

        console.error("Gửi báo cáo thất bại:", {
          status: error?.response?.status,
          endpoint,
          targetType: normalizedType,
          targetId: normalizedId,
          response: error?.response?.data,
        });

        toast.error(message);

        return null;
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  return {
    sendReport,
    loading,
  };
}
