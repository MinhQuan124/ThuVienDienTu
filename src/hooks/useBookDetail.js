import { useEffect, useState } from "react";
import axiosClient from "@/api/axiosClient";
import { convertKeysToCamelCase } from "@/utils/convertKeysToCamelCase";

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
        const res = await axiosClient.get(`/api/books/${type}/${slug}`);
        const formatted = convertKeysToCamelCase(res.data);
        setBook(formatted);
        console.log("Dữ liệu sau khi convert:", formatted);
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
