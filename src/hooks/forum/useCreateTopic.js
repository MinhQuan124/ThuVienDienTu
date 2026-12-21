"use client";

import { useState } from "react";
import axiosClient from "@/api/axiosClient";

export function useCreateTopic() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const createTopic = async (data) => {
    if (loading) return; // 🔥 chống spam click

    setLoading(true);
    setError(null);

    try {
      const res = await axiosClient.post("/api/forum/topics", data);
      return res.data;
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.response?.data ||
        err.message ||
        "Đăng chủ đề thất bại";

      setError(message);
      throw new Error(message);
    } finally {
      setLoading(false);
    }
  };

  return { createTopic, loading, error };
}
