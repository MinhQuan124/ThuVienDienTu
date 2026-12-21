
import { useEffect, useState, useCallback, useRef } from "react";
import axiosClient from "@/api/axiosClient";
import { convertKeysToCamelCase } from "@/utils/convertKeysToCamelCase";

const initialState = {
  book: null,
  loading: true,
  error: false,
};

// Chuẩn hóa Boolean, tránh trường hợp Boolean("false") === true.
const parseBoolean = (value, defaultValue = false) => {
  if (typeof value === "boolean") return value;

  if (typeof value === "number") {
    return value === 1;
  }

  if (typeof value === "string") {
    const normalized = value.trim().toLowerCase();

    if (["true", "1", "yes"].includes(normalized)) return true;
    if (["false", "0", "no", ""].includes(normalized)) return false;
  }

  return defaultValue;
};

// Chuẩn hóa số nguyên dương.
const parsePositiveInteger = (value) => {
  if (
    value === null ||
    value === undefined ||
    value === ""
  ) {
    return null;
  }

  const parsed = Number(value);

  return Number.isInteger(parsed) && parsed > 0
    ? parsed
    : null;
};

export function useBookDetail(type, slug) {
  const [book, setBook] = useState(initialState.book);
  const [loading, setLoading] = useState(initialState.loading);
  const [error, setError] = useState(initialState.error);

  // Ngăn request cũ ghi đè kết quả của request mới.
  const requestIdRef = useRef(0);

  const fetchBookDetail = useCallback(
    async (signal) => {
      const requestId = ++requestIdRef.current;

      if (!type || !slug) {
        setBook(null);
        setLoading(false);
        setError(false);
        return null;
      }

      setLoading(true);
      setError(false);

      try {
        const res = await axiosClient.get(
          `/api/books/${encodeURIComponent(type)}/${encodeURIComponent(slug)}`,
          {
            signal,
            headers: {
              "Cache-Control": "no-cache",
              Pragma: "no-cache",
            },
          }
        );

        // Request cũ không được phép cập nhật state.
        if (signal?.aborted || requestId !== requestIdRef.current) {
          return null;
        }

        const rawData = res?.data;

        if (
          !rawData ||
          typeof rawData !== "object" ||
          rawData.success === false
        ) {
          throw new Error("API không trả về dữ liệu sách hợp lệ.");
        }

        // Hỗ trợ API trả trực tiếp object hoặc bọc trong data.
        const responseData =
          rawData.data &&
          typeof rawData.data === "object" &&
          !Array.isArray(rawData.data)
            ? rawData.data
            : rawData;

        if (
          !responseData ||
          typeof responseData !== "object" ||
          Array.isArray(responseData) ||
          responseData.success === false
        ) {
          throw new Error("Dữ liệu chi tiết sách không hợp lệ.");
        }

        const formatted = convertKeysToCamelCase(responseData);

        // ==========================================
        // 1. NORMALIZE PAGE LIMIT CONFIGURATION
        // ==========================================
        const isPageLimitEnabled = parseBoolean(
          formatted.isPageLimitEnabled
        );

        const parsedMaxReadablePages = parsePositiveInteger(
          formatted.maxReadablePages
        );

        const maxReadablePages = isPageLimitEnabled
          ? parsedMaxReadablePages
          : null;

        // ==========================================
        // 2. NORMALIZE CONCURRENT READING CONFIGURATION
        // ==========================================
        const isConcurrentReadLimitEnabled = parseBoolean(
          formatted.isConcurrentReadLimitEnabled
        );

        const parsedMaxConcurrentReaders = parsePositiveInteger(
          formatted.maxConcurrentReaders
        );

        const parsedReadingDurationDays = parsePositiveInteger(
          formatted.readingDurationDays
        );

        const maxConcurrentReaders = isConcurrentReadLimitEnabled
          ? parsedMaxConcurrentReaders
          : null;

        const readingDurationDays = isConcurrentReadLimitEnabled
          ? parsedReadingDurationDays
          : null;

        // ==========================================
        // 3. NORMALIZE BOOK DATA
        // ==========================================
        const normalizedBook = {
          ...formatted,

          // Nội dung mô tả
          description: formatted.description ?? "",
          descriptionShort: formatted.descriptionShort ?? "",
          summary: formatted.summary ?? "",

          // Thông tin thư mục
          bibliographic:
            formatted.bibliographic &&
            typeof formatted.bibliographic === "object" &&
            !Array.isArray(formatted.bibliographic)
              ? formatted.bibliographic
              : {},

          marc21: Array.isArray(formatted.marc21)
            ? formatted.marc21
            : [],

          // Tác giả, nhà xuất bản và phân loại
          authors: Array.isArray(formatted.authors)
            ? formatted.authors
            : [],

          publishers: Array.isArray(formatted.publishers)
            ? formatted.publishers
            : [],

          categories: Array.isArray(formatted.categories)
            ? formatted.categories
            : [],

          subjects: Array.isArray(formatted.subjects)
            ? formatted.subjects
            : [],

          keywords: Array.isArray(formatted.keywords)
            ? formatted.keywords
            : [],

          // Định dạng nội dung
          hasTextContent: parseBoolean(formatted.hasTextContent),
          hasPdfContent: parseBoolean(formatted.hasPdfContent),

          // --------------------------------------
          // GIỚI HẠN SỐ TRANG ĐỌC
          // --------------------------------------
          isPageLimitEnabled,
          maxReadablePages,

          // --------------------------------------
          // GIỚI HẠN LƯỢT ĐỌC ĐỒNG THỜI
          // --------------------------------------
          isConcurrentReadLimitEnabled,
          maxConcurrentReaders,
          readingDurationDays,
        };

        // Kiểm tra lại request trước khi cập nhật state.
        if (signal?.aborted || requestId !== requestIdRef.current) {
          return null;
        }

        setBook(normalizedBook);

        return normalizedBook;
      } catch (err) {
        const isCanceled =
          err?.code === "ERR_CANCELED" ||
          err?.name === "CanceledError" ||
          err?.name === "AbortError" ||
          signal?.aborted;

        if (isCanceled || requestId !== requestIdRef.current) {
          return null;
        }

        console.error("Lỗi khi gọi API chi tiết sách:", err);

        setBook(null);
        setError(true);

        return null;
      } finally {
        // Chỉ request mới nhất được cập nhật loading.
        if (requestId === requestIdRef.current && !signal?.aborted) {
          setLoading(false);
        }
      }
    },
    [type, slug]
  );

  useEffect(() => {
    const controller = new AbortController();

    fetchBookDetail(controller.signal);

    return () => {
      controller.abort();
    };
  }, [fetchBookDetail]);

  // Cho phép tải lại dữ liệu chi tiết sách.
  const refetch = useCallback(() => {
    return fetchBookDetail();
  }, [fetchBookDetail]);

  return {
    book,
    loading,
    error,
    refetch,
  };
}
