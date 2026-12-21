import { useState, useEffect } from "react";
import axiosClient from "@/api/axiosClient";

export const useContinueReading = () => {
  const [books, setBooks] = useState([]);

  const [loading, setLoading] = useState(true);

  const fetchContinue = async () => {
    try {
      const res = await axiosClient.get("/api/books/continue");

      const list = Array.isArray(res.data)
        ? res.data
        : Array.isArray(res.data?.data)
          ? res.data.data
          : [];

      setBooks(list);
    } catch (err) {
      console.error("Lỗi lấy sách:", err);

      setBooks([]);
    } finally {
      setLoading(false);
    }
  };

  /*
    remove item KHÔNG gọi API nữa
    vì ContinueCard đã gọi đúng API rồi
  */

  const removeItem = (bookId) => {
    setBooks((prev) => prev.filter((item) => item.bookId !== bookId));
  };

  useEffect(() => {
    fetchContinue();
  }, []);

  return {
    books,

    loading,

    removeItem,

    refresh: fetchContinue,
  };
};
