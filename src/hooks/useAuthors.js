"use client";
import { useState, useEffect } from "react";
import axiosClient from "@/api/axiosClient";

export function useAuthors(page = 1, pageSize = 20) {
  const [authors, setAuthors] = useState([]);
  const [pageInfo, setPageInfo] = useState({
    page: 1,
    totalPages: 1,
    totalAuthors: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancel = false;
    setLoading(true);

    axiosClient
      .get(`/api/authors?page=${page}&pageSize=${pageSize}`)
      .then((res) => {
        if (cancel) return;

        const api = res.data || {};

        setAuthors(api.data || []);
        setPageInfo({
          page: api.page ?? 1,
          totalPages: api.totalPages ?? 1,
          totalAuthors: api.totalAuthors ?? 0,
        });

        setError(false);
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
  }, [page, pageSize]);

  return { authors, pageInfo, loading, error };
}
