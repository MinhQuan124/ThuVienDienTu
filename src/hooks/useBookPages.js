"use client";
import { useEffect, useState } from "react";
import axiosClient from "@/api/axiosClient";

export function useBookPages(type, slug) {
  const [pages, setPages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!type || !slug) return; // tránh gọi API khi slug chưa có

    async function fetchPages() {
      try {
        const res = await axiosClient.get(`/books/${type}/${slug}/pages`);
        setPages(res.data);
      } catch (err) {
        console.error("Lỗi khi gọi API trang sách:", err);
        setError(true);
      } finally {
        setLoading(false);
      }
    }

    fetchPages();
  }, [type, slug]);

  return { pages, loading, error };
}
