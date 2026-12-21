"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import axiosClient from "@/api/axiosClient";
import { useDebounce } from "@/hooks/useDebounce";

const DEFAULT_PAGE = 1;
const DEFAULT_PAGE_SIZE = 12;
const MAX_PAGE_SIZE = 100;

export default function useNews({
  page = DEFAULT_PAGE,
  pageSize = DEFAULT_PAGE_SIZE,
  categorySlug = "",
  keyword = "",
  featured = null,
} = {}) {
  const debouncedKeyword = useDebounce(keyword, 400);
  const requestIdRef = useRef(0);

  const [news, setNews] = useState([]);
  const [pagination, setPagination] = useState({
    page: DEFAULT_PAGE,
    pageSize: DEFAULT_PAGE_SIZE,
    totalItems: 0,
    totalPages: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchNews = useCallback(async () => {
    const requestId = ++requestIdRef.current;

    if (
      !Number.isInteger(page) ||
      page < 1 ||
      !Number.isInteger(pageSize) ||
      pageSize < 1 ||
      pageSize > MAX_PAGE_SIZE
    ) {
      setNews([]);
      setError("Tham số phân trang không hợp lệ.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const params = { page, pageSize };

      if (categorySlug?.trim()) {
        params.categorySlug = categorySlug.trim();
      }

      if (debouncedKeyword?.trim()) {
        params.keyword = debouncedKeyword.trim();
      }

      if (featured !== null && featured !== undefined) {
        params.featured = featured;
      }

      const response = await axiosClient.get("/api/news", {
        params,
      });

      // Bỏ qua response cũ nếu một request mới đã bắt đầu.
      if (requestId !== requestIdRef.current) return;

      const data = response.data;
      const items = Array.isArray(data?.items) ? data.items : [];
      const resolvedPageSize = data?.pageSize ?? pageSize;
      const totalItems = data?.totalItems ?? items.length;

      setNews(items);
      setPagination({
        page: data?.page ?? page,
        pageSize: resolvedPageSize,
        totalItems,
        totalPages:
          data?.totalPages ??
          Math.ceil(totalItems / Math.max(1, resolvedPageSize)),
      });
    } catch (err) {
      if (requestId !== requestIdRef.current) return;

      setNews([]);
      setPagination({
        page,
        pageSize,
        totalItems: 0,
        totalPages: 0,
      });

      setError(
        err?.response?.data?.detail ||
          err?.response?.data?.message ||
          "Không thể tải danh sách tin tức.",
      );
    } finally {
      if (requestId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, [page, pageSize, categorySlug, debouncedKeyword, featured]);

  useEffect(() => {
    fetchNews();

    return () => {
      // Vô hiệu hóa kết quả của request trước khi effect chạy lại.
      requestIdRef.current += 1;
    };
  }, [fetchNews]);

  return {
    news,
    pagination,
    loading,
    error,
    refetch: fetchNews,
  };
}
