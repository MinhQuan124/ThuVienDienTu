"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import axiosClient from "@/api/axiosClient";

export default function useNewsCategories() {
  const requestIdRef = useRef(0);

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchCategories = useCallback(async () => {
    const requestId = ++requestIdRef.current;

    setLoading(true);
    setError(null);

    try {
      const response = await axiosClient.get("/api/news/categories");

      if (requestId !== requestIdRef.current) return;

      setCategories(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      if (requestId !== requestIdRef.current) return;

      setCategories([]);
      setError(
        err?.response?.data?.detail ||
          err?.response?.data?.message ||
          "Không thể tải danh mục tin tức.",
      );
    } finally {
      if (requestId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    fetchCategories();

    return () => {
      requestIdRef.current += 1;
    };
  }, [fetchCategories]);

  return {
    categories,
    loading,
    error,
    refetch: fetchCategories,
  };
}
