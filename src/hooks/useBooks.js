"use client";
import { useEffect, useState } from "react";
import { getBooks } from "@/api/booksApi";

export const useBooks = (limit = 10, options = {}) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true; // tránh update state khi component đã unmount

    async function fetchBooks() {
      setLoading(true);
      try {
        const res = await getBooks({ limit, ...options });
        if (isMounted) setData(res);
      } catch (err) {
        console.error("Lỗi tải sách:", err);
        if (isMounted) setError(err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    fetchBooks();

    // cleanup khi unmount
    return () => {
      isMounted = false;
    };
  }, [limit, JSON.stringify(options)]);

  return { data, loading, error };
};
