"use client";
import { useEffect, useState } from "react";
import axiosClient from "@/api/axiosClient";

export default function useCategoryBooks(categoryId, page = 1, pageSize = 10) {
  const [books, setBooks] = useState([]);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!categoryId || categoryId.trim() === "") return;

    setLoading(true);
    setError(null);

    axiosClient
      .get(`/api/categoryapi/${categoryId}/books`, {
        params: { page, pageSize },
      })
      .then((res) => {
        const data = res.data;
        setBooks(data.books || []);
        setPagination({
          total: data.totalBooks,
          page: data.page,
          totalPages: data.totalPages,
        });
      })
      .catch((err) => {
        console.error("Lỗi khi tải sách theo thể loại:", err);
        setError("Không thể tải danh sách sách.");
      })
      .finally(() => setLoading(false));
  }, [categoryId, page, pageSize]);

  return { books, pagination, loading, error };
}
