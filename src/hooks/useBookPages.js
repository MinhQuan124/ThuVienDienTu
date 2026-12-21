"use client";
import { useEffect, useState } from "react";
import axiosClient from "@/api/axiosClient";

export function useBookPages(type, slug) {
  const [pages, setPages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!type || !slug) return;

    const controller = new AbortController();
    const signal = controller.signal;

    async function fetchPages() {
      try {
        setLoading(true);
        setError(false);

        const res = await axiosClient.get(`/api/books/${type}/${slug}/pages`, {
          signal,
        });
        setPages(res.data);
      } catch (err) {
        if (err.name !== "AbortError") {
          console.error("Lỗi khi gọi API trang sách:", err);
          setError(true);
        }
      } finally {
        setLoading(false);
      }
    }

    fetchPages();

    return () => controller.abort(); // hủy request khi unmount
  }, [type, slug]);

  return { pages, loading, error };
}
