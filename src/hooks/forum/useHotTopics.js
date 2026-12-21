"use client";

import { useState, useEffect } from "react";
import axiosClient from "@/api/axiosClient";

export function useHotTopics(limit = 10) {
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancel = false;
    setLoading(true);

    axiosClient
      .get("/api/forum/topics/hot", { params: { limit } })
      .then((res) => {
        if (!cancel) setTopics(res.data || []);
      })
      .catch(() => {
        if (!cancel) setError(true);
      })
      .finally(() => {
        if (!cancel) setLoading(false);
      });

    return () => {
      cancel = true;
    };
  }, [limit]);

  return { topics, loading, error };
}
