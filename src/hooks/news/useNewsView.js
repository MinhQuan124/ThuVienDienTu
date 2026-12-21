"use client";

import { useEffect, useRef } from "react";
import axiosClient from "@/api/axiosClient";

export default function useNewsView(slug) {
  const recordedSlugRef = useRef(null);

  useEffect(() => {
    const normalizedSlug = slug?.trim();

    if (!normalizedSlug || recordedSlugRef.current === normalizedSlug) {
      return;
    }

    // Đánh dấu trước khi gửi request để tránh gọi lặp
    // trong các lần effect chạy lại trên cùng component.
    recordedSlugRef.current = normalizedSlug;

    axiosClient
      .post(`/api/news/${encodeURIComponent(normalizedSlug)}/view`)
      .catch(() => {
        // Không làm gián đoạn việc đọc tin nếu ghi nhận thất bại.
      });
  }, [slug]);
}
