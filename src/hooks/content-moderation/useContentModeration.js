"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import axiosClient from "@/api/axiosClient";

const MODERATION_API = "/api/content-moderation/check";
const MAX_CONTENT_LENGTH = 5000;

const DEFAULT_ERROR_MESSAGE = "Không thể kiểm tra nội dung. Vui lòng thử lại.";

const DEFAULT_INVALID_MESSAGE =
  "Nội dung có từ ngữ không phù hợp. Vui lòng chỉnh sửa lại.";

function getErrorMessage(error) {
  const responseData = error?.response?.data;

  return (
    responseData?.detail ||
    responseData?.message ||
    responseData?.title ||
    DEFAULT_ERROR_MESSAGE
  );
}

function createResult(isValid, message = null) {
  return {
    isValid,
    message,
  };
}

export default function useContentModeration() {
  const requestIdRef = useRef(0);
  const abortControllerRef = useRef(null);
  const mountedRef = useRef(false);

  const [isChecking, setIsChecking] = useState(false);
  const [error, setError] = useState(null);
  const [lastResult, setLastResult] = useState(null);

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;

      // Vô hiệu hóa kết quả của request đang chạy.
      requestIdRef.current += 1;

      // Hủy request khi component unmount.
      abortControllerRef.current?.abort();
      abortControllerRef.current = null;
    };
  }, []);

  const checkContent = useCallback(async (content) => {
    const requestId = ++requestIdRef.current;

    // Hủy request trước nếu người dùng kiểm tra nội dung mới.
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;

    setError(null);
    setLastResult(null);

    if (typeof content !== "string") {
      const result = createResult(false, "Nội dung cần kiểm tra không hợp lệ.");

      setError(result.message);
      setLastResult(result);

      return result;
    }

    const normalizedContent = content.trim();

    // Nội dung rỗng không cần kiểm tra từ ngữ.
    // Việc bắt buộc nhập nội dung được xử lý ở form nghiệp vụ.
    if (!normalizedContent) {
      const result = createResult(true);

      setLastResult(result);

      return result;
    }

    if (normalizedContent.length > MAX_CONTENT_LENGTH) {
      const result = createResult(
        false,
        `Nội dung không được vượt quá ${MAX_CONTENT_LENGTH} ký tự.`,
      );

      setError(result.message);
      setLastResult(result);

      return result;
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;

    setIsChecking(true);

    try {
      const response = await axiosClient.post(
        MODERATION_API,
        {
          content: normalizedContent,
        },
        {
          signal: controller.signal,
        },
      );

      // Bỏ qua response cũ nếu đã có request mới.
      if (requestId !== requestIdRef.current || !mountedRef.current) {
        return createResult(false, "Yêu cầu kiểm tra đã được thay thế.");
      }

      const data = response?.data;

      // Không mặc định nội dung hợp lệ nếu response không đúng cấu trúc.
      if (typeof data?.isValid !== "boolean") {
        const result = createResult(false, DEFAULT_ERROR_MESSAGE);

        setError(result.message);
        setLastResult(result);

        return result;
      }

      const result = createResult(
        data.isValid,
        data.isValid ? null : data.message || DEFAULT_INVALID_MESSAGE,
      );

      setError(result.isValid ? null : result.message);
      setLastResult(result);

      return result;
    } catch (err) {
      const isCanceled =
        err?.code === "ERR_CANCELED" ||
        err?.name === "CanceledError" ||
        err?.name === "AbortError";

      // Request cũ hoặc request bị hủy không ảnh hưởng UI.
      if (
        isCanceled ||
        requestId !== requestIdRef.current ||
        !mountedRef.current
      ) {
        return createResult(false, "Yêu cầu kiểm tra đã được hủy.");
      }

      const result = createResult(false, getErrorMessage(err));

      setError(result.message);
      setLastResult(result);

      return result;
    } finally {
      if (requestId === requestIdRef.current && mountedRef.current) {
        setIsChecking(false);
        abortControllerRef.current = null;
      }
    }
  }, []);

  const reset = useCallback(() => {
    // Hủy request đang chạy và vô hiệu hóa response cũ.
    requestIdRef.current += 1;

    abortControllerRef.current?.abort();
    abortControllerRef.current = null;

    if (mountedRef.current) {
      setIsChecking(false);
      setError(null);
      setLastResult(null);
    }
  }, []);

  return {
    checkContent,
    reset,
    isChecking,
    error,
    lastResult,
  };
}
