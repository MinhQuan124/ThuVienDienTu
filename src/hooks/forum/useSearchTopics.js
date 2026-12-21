"use client";

import { useState, useEffect } from "react";
import axiosClient from "@/api/axiosClient";

export function useSearchTopics(query, page = 1, pageSize = 20) {
  const [topics, setTopics] = useState([]);
  const [pageInfo, setPageInfo] = useState({
    page: 1,
    total: 0,
    pageSize,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [debouncedQuery, setDebouncedQuery] = useState("");

  // 🔥 Debounce query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query?.trim() || "");
    }, 400);

    return () => clearTimeout(timer);
  }, [query]);

  // 🔥 Reset page khi query thay đổi
  useEffect(() => {
    setPageInfo((prev) => ({
      ...prev,
      page: 1,
    }));
  }, [debouncedQuery]);

  useEffect(() => {
    const q = debouncedQuery;

    if (!q) {
      setTopics([]);
      setPageInfo({ page: 1, total: 0, pageSize });
      return;
    }

    const controller = new AbortController();

    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        const res = await axiosClient.get("/api/forum/topics/search", {
          params: {
            q,
            page,
            pageSize,
          },
          signal: controller.signal,
        });

        const api = res.data || {};

        setTopics(api.data || []);
        setPageInfo({
          page: api.page ?? 1,
          total: api.total ?? 0,
          pageSize: api.pageSize ?? pageSize,
        });
      } catch (err) {
        if (err.name !== "CanceledError") {
          setError(err);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchData();

    return () => controller.abort();
  }, [debouncedQuery, page, pageSize]);

  return {
    topics,
    pageInfo,
    loading,
    error,
  };
}
