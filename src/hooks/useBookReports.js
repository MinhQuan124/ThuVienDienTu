import { useState } from "react";
import axiosClient from "@/api/axiosClient";

export function useBookReports() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const createReport = async ({ bookId, pageNumber, content }) => {
    try {
      setLoading(true);
      setError(null);

      const res = await axiosClient.post("/api/book-reports", {
        bookId,
        pageNumber,
        content,
      });

      return res.data;
    } catch (err) {
      const message = err?.response?.data?.message || "Có lỗi xảy ra";
      setError(message);
      throw new Error(message);
    } finally {
      setLoading(false);
    }
  };

  const getMyReports = async () => {
    try {
      setLoading(true);

      const res = await axiosClient.get("/api/book-reports/my");

      return res.data;
    } catch (err) {
      const message = err?.response?.data?.message || "Không thể lấy báo lỗi";
      setError(message);
      throw new Error(message);
    } finally {
      setLoading(false);
    }
  };

  return {
    createReport,
    getMyReports,
    loading,
    error,
  };
}
