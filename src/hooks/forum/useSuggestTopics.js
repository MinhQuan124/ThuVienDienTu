"use client";

import { useEffect, useState } from "react";
import axiosClient from "@/api/axiosClient";

export function useSuggestTopics(query) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);

  const [debouncedQuery, setDebouncedQuery] = useState("");

  // 🔥 Debounce 300ms
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query?.trim() || "");
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    const q = debouncedQuery;

    // Không gọi API nếu query rỗng hoặc quá ngắn
    if (!q || q.length < 2) {
      setItems([]);
      return;
    }

    const controller = new AbortController();

    const fetchSuggest = async () => {
      try {
        setLoading(true);

        const res = await axiosClient.get("/api/forum/topics/suggest", {
          params: { q },
          signal: controller.signal,
        });

        setItems(res.data || []);
      } catch (err) {
        if (err.name !== "CanceledError") {
          console.error("Suggest error:", err);
        }
        setItems([]);
      } finally {
        setLoading(false);
      }
    };

    fetchSuggest();

    return () => controller.abort();
  }, [debouncedQuery]);

  return { items, loading };
}
