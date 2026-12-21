import { useCallback, useEffect, useState } from "react";
import axiosClient from "@/api/axiosClient";
import { convertKeysToCamelCase } from "@/utils/convertKeysToCamelCase";

export function useSimilarBooks(bookId, limit = 8) {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  const fetchSimilarBooks = useCallback(
    async (signal) => {
      if (!bookId) {
        setBooks([]);
        setLoading(false);
        setError(false);
        return;
      }

      setLoading(true);
      setError(false);

      try {
        const res = await axiosClient.get(
          `/api/books/${encodeURIComponent(bookId)}/similar`,
          {
            params: { limit },
            signal,
            headers: {
              "Cache-Control": "no-cache",
            },
          },
        );

        const rawData = res?.data;

        // Hỗ trợ API trả trực tiếp object hoặc bọc trong data.
        const responseData =
          rawData?.data && typeof rawData.data === "object"
            ? rawData.data
            : rawData;

        if (
          !responseData ||
          typeof responseData !== "object" ||
          responseData.success === false
        ) {
          throw new Error(
            responseData?.message ||
              "API không trả về danh sách sách tương đồng hợp lệ.",
          );
        }

        const result = Array.isArray(responseData.books)
          ? responseData.books
          : [];

        const formattedBooks = convertKeysToCamelCase(result);

        setBooks(
          formattedBooks.map((item) => ({
            ...item,
            authors: Array.isArray(item.authors) ? item.authors : [],
            categories: Array.isArray(item.categories) ? item.categories : [],
            subjects: Array.isArray(item.subjects) ? item.subjects : [],
            hasPdfContent: Boolean(item.hasPdfContent),
          })),
        );
      } catch (err) {
        if (
          err?.code === "ERR_CANCELED" ||
          err?.name === "CanceledError" ||
          err?.name === "AbortError"
        ) {
          return;
        }

        console.error("Lỗi khi tải sách tương đồng:", err);

        setBooks([]);
        setError(true);
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
        }
      }
    },
    [bookId, limit],
  );

  useEffect(() => {
    const controller = new AbortController();

    fetchSimilarBooks(controller.signal);

    return () => {
      controller.abort();
    };
  }, [fetchSimilarBooks]);

  const refetch = useCallback(() => {
    return fetchSimilarBooks();
  }, [fetchSimilarBooks]);

  return {
    books,
    loading,
    error,
    refetch,
  };
}
