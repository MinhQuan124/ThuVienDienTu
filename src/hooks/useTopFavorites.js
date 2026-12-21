"use client";
import { useEffect, useState } from "react";
import axiosClient from "@/api/axiosClient";

export const useTopFavorites = (pageSize = 20, page = 1) => {
  const [data, setData] = useState({
    books: [],
    totalItems: 0,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;

    const fetchData = async () => {
      setLoading(true);
      try {
        const res = await axiosClient.get(
          `/api/books/top?page=${page}&pageSize=${pageSize}`
        );

        const books = res?.data?.books || [];
        const totalItems = res?.data?.totalItems || books.length;
        const totalPages =
          res?.data?.totalPages ||
          Math.max(1, Math.ceil(totalItems / pageSize));

        if (mounted) {
          setData({
            books,
            totalItems,
            totalPages,
          });
        }
      } catch (err) {
        if (mounted) setError(err);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchData();

    return () => (mounted = false);
  }, [page, pageSize]);

  return { data, loading, error };
};
