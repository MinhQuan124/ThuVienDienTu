"use client";

import { useState, useEffect, useCallback } from "react";
import axiosClient from "@/api/axiosClient";

export function useForumTopics(categoryId, page = 1, pageSize = 20) {
  const [topics, setTopics] = useState([]);
  const [pageInfo, setPageInfo] = useState({
    page: 1,
    total: 0,
    pageSize: pageSize,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchTopics = useCallback(
    async (signal) => {
      setLoading(true);
      setError(null);

      try {
        const res = await axiosClient.get("/api/forum/topics", {
          params: { categoryId, page, pageSize },
          signal,
        });

        const api = res.data || {};

        setTopics(api.data || []);
        setPageInfo({
          page: api.page ?? 1,
          total: api.total ?? 0,
          pageSize: api.pageSize ?? pageSize,
        });
      } catch (err) {
        if (err.name === "CanceledError") return;

        setError(
          err?.response?.data?.message || err.message || "Không thể tải chủ đề",
        );
      } finally {
        setLoading(false);
      }
    },
    [categoryId, page, pageSize],
  );

  useEffect(() => {
    const controller = new AbortController();
    fetchTopics(controller.signal);

    return () => controller.abort(); //  cancel request thật
  }, [fetchTopics]);

  const reload = () => {
    const controller = new AbortController();
    fetchTopics(controller.signal);
  };

  return { topics, pageInfo, loading, error, reload };
}
