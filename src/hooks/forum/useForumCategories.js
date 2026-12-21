"use client";
import { useEffect, useState, useCallback } from "react";
import axiosClient from "@/api/axiosClient";

export function useForumCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchCategories = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const res = await axiosClient.get("/api/forum/categories");
      setCategories(res.data || []);
    } catch (err) {
      setError(
        err?.response?.data?.message || "Không thể tải danh mục diễn đàn"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  return {
    categories,
    loading,
    error,
    refetch: fetchCategories,
  };
}