"use client";

import { useEffect, useState } from "react";
import axiosClient from "@/api/axiosClient";

export default function useCategories(enabled = true) {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!enabled) return;

    const controller = new AbortController();

    const fetchCategories = async () => {
      try {
        setLoading(true);

        const res = await axiosClient.get("/api/categoryapi", {
          signal: controller.signal,
        });

        const data = res.data;

        setCategories(Array.isArray(data) ? data : []);
      } catch (err) {
        if (err.name !== "CanceledError" && err.name !== "AbortError") {
          console.error("Lỗi khi gọi API /api/categoryapi:", err);
          setCategories([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchCategories();

    return () => {
      controller.abort();
    };
  }, [enabled]);

  return {
    categories,
    loading,
  };
}
