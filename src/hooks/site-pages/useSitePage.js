"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import axiosClient from "@/api/axiosClient";

/**
 * Lấy một trang nội dung công khai theo slug.
 *
 * Endpoint backend: GET /api/pages/{slug}
 * axiosClient tự thêm tiền tố /api, vì vậy dùng /pages/{slug}.
 */
export default function useSitePage(slug) {
  const requestIdRef = useRef(0);

  const [page, setPage] = useState(null);
  const [loading, setLoading] = useState(Boolean(slug));
  const [error, setError] = useState(null);
  const [notFound, setNotFound] = useState(false);

  const fetchPage = useCallback(async () => {
    const requestId = ++requestIdRef.current;

    const normalizedSlug =
      typeof slug === "string" ? slug.trim().replace(/^\/+|\/+$/g, "") : "";

    if (!normalizedSlug) {
      setPage(null);
      setError(null);
      setNotFound(true);
      setLoading(false);
      return null;
    }

    setLoading(true);
    setError(null);
    setNotFound(false);

    try {
      const response = await axiosClient.get(
        `/pages/${encodeURIComponent(normalizedSlug)}`,
      );

      // Bỏ qua kết quả cũ khi slug thay đổi hoặc request mới bắt đầu.
      if (requestId !== requestIdRef.current) {
        return null;
      }

      const data = response?.data;

      if (
        !data ||
        typeof data.title !== "string" ||
        typeof data.slug !== "string" ||
        typeof data.content !== "string"
      ) {
        setPage(null);
        setError("Dữ liệu trang trả về từ máy chủ không hợp lệ.");
        return null;
      }

      // Xác nhận API trả về đúng trang được yêu cầu.
      if (data.slug.trim().toLowerCase() !== normalizedSlug.toLowerCase()) {
        setPage(null);
        setNotFound(true);
        return null;
      }

      setPage(data);
      return data;
    } catch (err) {
      if (requestId !== requestIdRef.current) {
        return null;
      }

      const status = err?.response?.status;

      if (status === 404) {
        setPage(null);
        setNotFound(true);
        setError(null);
      } else {
        setPage(null);
        setError(
          err?.response?.data?.detail ||
            err?.response?.data?.message ||
            err?.message ||
            "Không thể tải nội dung trang.",
        );
        setNotFound(false);
      }

      return null;
    } finally {
      if (requestId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, [slug]);

  useEffect(() => {
    fetchPage();

    return () => {
      // Vô hiệu hóa request cũ khi đổi slug hoặc rời trang.
      requestIdRef.current += 1;
    };
  }, [fetchPage]);

  return {
    page,
    loading,
    error,
    notFound,
    refetch: fetchPage,
  };
}
