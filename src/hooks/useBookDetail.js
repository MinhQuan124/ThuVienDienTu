import { useEffect, useState } from "react";
import axiosClient from "@/api/axiosClient"; // 👈 đường dẫn tùy bạn đặt

export function useBookDetail(type, slug) {
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!slug || !type) return;

    async function fetchBookDetail() {
      setLoading(true);
      setError(false);
      try {
        const res = await axiosClient.get(`/books/${type}/${slug}`);
        setBook(res.data);
      } catch (err) {
        console.error("Lỗi khi gọi API chi tiết sách:", err);
        setError(true);
      } finally {
        setLoading(false);
      }
    }

    fetchBookDetail();
  }, [type, slug]);

  return { book, loading, error };
}
