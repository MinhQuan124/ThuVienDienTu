"use client";

import { useEffect, useState } from "react";
import axiosClient from "@/api/axiosClient";

export default function useCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    axiosClient
      .get("/api/categoryapi")
      .then((res) => {
        console.log(" API /api/categoryapi trả về:", res);
        console.log(" Dữ liệu:", res.data);
        setCategories(res.data || []);
      })
      .catch((err) => {
        console.error(" Lỗi khi gọi API /api/categoryapi:", err);
        if (err.response) {
          console.error(" Response:", err.response);
        } else {
          console.error(" Không có response từ server.");
        }
      })
      .finally(() => {
        setLoading(false);
        console.log(" Kết thúc gọi API /api/categoryapi");
      });
  }, []);

  return { categories, loading };
}
