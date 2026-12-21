"use client";

import { useEffect, useState } from "react";
import { getBooks } from "@/api/booksApi";

export const useBooks = (limit = 10, options = {}) => {
  const [data, setData] = useState({
    books: [],
    totalItems: 0,
    totalPages: 1,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;

    const fetchBooks = async () => {
      if (isMounted) {
        setLoading(true);
        setError(null);
      }

      try {
        const res = await getBooks({
          page: options.page,
          limit,
          type: options.type,
          vip: options.vip,
          sortBy: options.sortBy,
          q: options.q,
          category: options.category,
        });

        const booksArray =
          res?.data?.books || res?.books || (Array.isArray(res) ? res : []);

        const totalItems = Number(
          res?.data?.totalItems ?? res?.totalItems ?? booksArray.length,
        );

        const totalPages = Math.max(1, Math.ceil(totalItems / limit));

        if (isMounted) {
          setData({
            books: Array.isArray(booksArray) ? booksArray : [],
            totalItems,
            totalPages,
          });
        }
      } catch (err) {
        console.error("Lỗi tải sách:", err);

        if (isMounted) {
          setError(err);
          setData({
            books: [],
            totalItems: 0,
            totalPages: 1,
          });
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchBooks();

    return () => {
      isMounted = false;
    };
  }, [
    limit,
    JSON.stringify({
      page: options.page,
      type: options.type,
      vip: options.vip,
      sortBy: options.sortBy,
      q: options.q,
      category: options.category,
    }),
  ]);

  return {
    data,
    loading,
    error,
  };
};
