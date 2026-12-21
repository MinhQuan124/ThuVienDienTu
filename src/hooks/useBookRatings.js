import { useEffect, useState, useCallback, useRef } from "react";
import axiosClient from "@/api/axiosClient";
import { convertKeysToCamelCase } from "@/utils/convertKeysToCamelCase";

export function useBookRatings(bookId, page = 1, pageSize = 10) {
  const [reviews, setReviews] = useState([]);
  const [summary, setSummary] = useState(null);

  const [pagination, setPagination] = useState({
    total: 0,
    page,
    pageSize,
  });

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const [initialized, setInitialized] = useState(false); // ✅ FIX: phân biệt first load

  const abortRef = useRef(null);

  // ==========================
  // HELPER: FIX TIMEZONE
  // ==========================
  const normalizeDates = (reviews) => {
    return reviews.map((r) => ({
      ...r,
      createdAt: new Date(r.createdAt + "Z"), // ✅ FIX timezone chuẩn UTC
    }));
  };

  // ==========================
  // FETCH
  // ==========================
  const fetchRatings = useCallback(
    async (isRefresh = false) => {
      if (!bookId) return;

      // cancel request cũ
      if (abortRef.current) {
        abortRef.current.abort();
      }

      const controller = new AbortController();
      abortRef.current = controller;

      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError(null);

      try {
        const [reviewsRes, summaryRes] = await Promise.all([
          axiosClient.get(`/api/books/${bookId}/ratings`, {
            params: { page, pageSize },
            signal: controller.signal,
          }),
          axiosClient.get(`/api/books/${bookId}/ratings/summary`, {
            signal: controller.signal,
          }),
        ]);

        const reviewsData = convertKeysToCamelCase(reviewsRes.data);
        const summaryData = convertKeysToCamelCase(summaryRes.data);

        setReviews(normalizeDates(reviewsData.reviews || []));
        setSummary(summaryData);

        setPagination({
          total: reviewsData.total || 0,
          page: reviewsData.page || page,
          pageSize: reviewsData.pageSize || pageSize,
        });

        setInitialized(true); // ✅ quan trọng
      } catch (err) {
        if (err.name === "CanceledError") return;

        console.error("Lỗi khi load ratings:", err);
        setError(err?.response?.data?.message || "Lỗi tải đánh giá");
      } finally {
        // ✅ tránh memory leak
        if (!controller.signal.aborted) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    },
    [bookId, page, pageSize],
  );

  useEffect(() => {
    fetchRatings();

    return () => {
      if (abortRef.current) {
        abortRef.current.abort();
      }
    };
  }, [fetchRatings]);

  // ==========================
  // RATE / UPDATE
  // ==========================
  const rateBook = async (rating, review) => {
    try {
      setSubmitting(true);

      await axiosClient.post(`/api/books/${bookId}/ratings`, {
        rating,
        review,
      });

      // refresh nhẹ (không skeleton lại)
      await fetchRatings(true);
    } catch (err) {
      console.error("Lỗi khi đánh giá sách:", err);
      throw err;
    } finally {
      setSubmitting(false);
    }
  };

  // ==========================
  // DELETE
  // ==========================
  const deleteRating = async () => {
    try {
      setSubmitting(true);

      await axiosClient.delete(`/api/books/${bookId}/ratings`);

      await fetchRatings(true);
    } catch (err) {
      console.error("Lỗi khi xóa rating:", err);
      throw err;
    } finally {
      setSubmitting(false);
    }
  };

  return {
    reviews,
    summary,
    pagination,

    loading,
    refreshing,
    submitting,
    error,
    initialized,

    rateBook,
    deleteRating,

    refetch: () => fetchRatings(true),
  };
}
