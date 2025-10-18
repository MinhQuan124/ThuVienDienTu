"use client";
import { useEffect, useState } from "react";
import { getAllBooks } from "@/api/booksApi";

export const useBooks = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchBooks() {
      try {
        const res = await getAllBooks();
        setData(res);
      } catch (err) {
        console.error("Lỗi tải sách:", err);
        setError(err);
      } finally {
        setLoading(false);
      }
    }
    fetchBooks();
  }, []);

  return { data, loading, error };
};
