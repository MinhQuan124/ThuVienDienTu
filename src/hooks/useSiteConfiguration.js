"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import axiosClient from "@/api/axiosClient";

const ALLOWED_KEYS = ["Homepage", "Footer", "Theme"];

const DEFAULT_ERROR = "Không thể tải cấu hình website.";

function normalizeConfigurationKey(key) {
  if (typeof key !== "string") {
    return null;
  }

  const normalized = key.trim().toLowerCase();

  return ALLOWED_KEYS.find((item) => item.toLowerCase() === normalized) ?? null;
}

function getErrorMessage(error) {
  const responseData = error?.response?.data;

  if (typeof responseData?.detail === "string" && responseData.detail.trim()) {
    return responseData.detail;
  }

  if (
    typeof responseData?.message === "string" &&
    responseData.message.trim()
  ) {
    return responseData.message;
  }

  if (error?.response?.status === 404) {
    return "Chưa có cấu hình cho nhóm này.";
  }

  if (error?.response?.status >= 500) {
    return "Máy chủ đang gặp sự cố khi tải cấu hình website.";
  }

  if (error?.code === "ERR_CANCELED") {
    return null;
  }

  return DEFAULT_ERROR;
}

export default function useSiteConfiguration(key) {
  const normalizedKey = normalizeConfigurationKey(key);

  const requestIdRef = useRef(0);

  const [state, setState] = useState({
    key: normalizedKey,
    data: null,
    loading: Boolean(normalizedKey),
    error: normalizedKey ? null : "Nhóm cấu hình không hợp lệ.",
  });

  const fetchConfiguration = useCallback(async () => {
    // Mỗi lần gọi tạo một request mới.
    const requestId = ++requestIdRef.current;

    if (!normalizedKey) {
      setState({
        key: null,
        data: null,
        loading: false,
        error: "Nhóm cấu hình không hợp lệ.",
      });

      return;
    }

    setState({
      key: normalizedKey,
      data: null,
      loading: true,
      error: null,
    });

    try {
      const response = await axiosClient.get(
        `/api/site-configuration/${encodeURIComponent(normalizedKey)}`,
      );

      // Bỏ qua kết quả của request đã cũ.
      if (requestId !== requestIdRef.current) {
        return;
      }

      const result = response?.data;

      if (
        result === null ||
        typeof result !== "object" ||
        Array.isArray(result)
      ) {
        throw new Error("Dữ liệu cấu hình website không hợp lệ.");
      }

      setState({
        key: normalizedKey,
        data: result,
        loading: false,
        error: null,
      });
    } catch (err) {
      if (requestId !== requestIdRef.current) {
        return;
      }

      setState({
        key: normalizedKey,
        data: null,
        loading: false,
        error:
          err?.message === "Dữ liệu cấu hình website không hợp lệ."
            ? err.message
            : getErrorMessage(err) || DEFAULT_ERROR,
      });
    }
  }, [normalizedKey]);

  useEffect(() => {
    fetchConfiguration();

    return () => {
      // Vô hiệu hóa response khi đổi key hoặc unmount.
      requestIdRef.current += 1;
    };
  }, [fetchConfiguration]);

  // Tránh trả về dữ liệu của key trước trong lúc key mới đang tải.
  const stateMatchesKey = state.key === normalizedKey;

  return {
    data: stateMatchesKey ? state.data : null,
    loading: stateMatchesKey ? state.loading : Boolean(normalizedKey),
    error: stateMatchesKey
      ? state.error
      : normalizedKey
        ? null
        : "Nhóm cấu hình không hợp lệ.",
    refetch: fetchConfiguration,
  };
}
