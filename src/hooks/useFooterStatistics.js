
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import axiosClient from "@/api/axiosClient";

const STORAGE_KEY = "thuvien_footer_visitor_id";
const HEARTBEAT_INTERVAL = 60 * 1000;

function createVisitorId() {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }

  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(
    /[xy]/g,
    (char) => {
      const random = Math.floor(Math.random() * 16);
      const value =
        char === "x" ? random : (random & 0x3) | 0x8;

      return value.toString(16);
    },
  );
}

function getVisitorId() {
  try {
    let visitorId = localStorage.getItem(STORAGE_KEY);

    if (!visitorId) {
      visitorId = createVisitorId();
      localStorage.setItem(STORAGE_KEY, visitorId);
    }

    return visitorId;
  } catch {
    // Fallback khi trình duyệt không cho phép localStorage.
    return createVisitorId();
  }
}

function normalizeStatistics(data) {
  return {
    totalVisits: Number(data?.totalVisits ?? 0),
    onlineVisitors: Number(data?.onlineVisitors ?? 0),
    activeMembers: Number(data?.activeMembers ?? 0),
  };
}

export default function useFooterStatistics() {
  const [statistics, setStatistics] = useState(null);
  const [loading, setLoading] = useState(true);

  const visitorIdRef = useRef(null);
  const inFlightRef = useRef(false);
  const mountedRef = useRef(false);

  const sendHeartbeat = useCallback(async () => {
    if (inFlightRef.current) return;

    if (
      typeof document !== "undefined" &&
      document.visibilityState === "hidden"
    ) {
      return;
    }

    inFlightRef.current = true;

    try {
      if (!visitorIdRef.current) {
        visitorIdRef.current = getVisitorId();
      }

      const response = await axiosClient.post(
        "/api/statistics/footer/heartbeat",
        {
          visitorId: visitorIdRef.current,
        },
      );

      if (response?.data?.success && mountedRef.current) {
        setStatistics(
          normalizeStatistics(response.data),
        );
      }
    } catch (error) {
      // Không tự tạo số liệu giả khi API lỗi.
      console.error(
        "Không thể cập nhật thống kê Footer:",
        error,
      );
    } finally {
      inFlightRef.current = false;

      if (mountedRef.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    visitorIdRef.current = getVisitorId();

    sendHeartbeat();

    const intervalId = window.setInterval(
      sendHeartbeat,
      HEARTBEAT_INTERVAL,
    );

    const handleFocus = () => {
      sendHeartbeat();
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        sendHeartbeat();
      }
    };

    window.addEventListener("focus", handleFocus);

    document.addEventListener(
      "visibilitychange",
      handleVisibilityChange,
    );

    return () => {
      mountedRef.current = false;

      window.clearInterval(intervalId);

      window.removeEventListener(
        "focus",
        handleFocus,
      );

      document.removeEventListener(
        "visibilitychange",
        handleVisibilityChange,
      );
    };
  }, [sendHeartbeat]);

  return {
    statistics,
    loading,
  };
}
