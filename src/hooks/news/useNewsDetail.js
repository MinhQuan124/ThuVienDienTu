"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import axiosClient from "@/api/axiosClient";

export default function useNewsDetail(slug) {
  const requestIdRef = useRef(0);

  const [news, setNews] = useState(null);
  const [loading, setLoading] = useState(Boolean(slug));
  const [error, setError] = useState(null);

  const fetchNewsDetail = useCallback(async () => {
    const requestId = ++requestIdRef.current;

    if (!slug?.trim()) {
      setNews(null);
      setError(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await axiosClient.get(
        `/api/news/${encodeURIComponent(slug.trim())}`,
      );

      if (requestId !== requestIdRef.current) return;

      setNews(response.data ?? null);
    } catch (err) {
      if (requestId !== requestIdRef.current) return;

      setNews(null);

      if (err?.response?.status === 404) {
        setError("Không tìm thấy tin tức.");
      } else {
        setError(
          err?.response?.data?.detail ||
            err?.response?.data?.message ||
            "Không thể tải chi tiết tin tức.",
        );
      }
    } finally {
      if (requestId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, [slug]);

  useEffect(() => {
    fetchNewsDetail();

    return () => {
      requestIdRef.current += 1;
    };
  }, [fetchNewsDetail]);

  return {
    news,
    loading,
    error,
    refetch: fetchNewsDetail,
  };
}
